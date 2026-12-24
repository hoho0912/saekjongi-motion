#!/usr/bin/env python3
"""from_photo.py — 거리 사진 1장에서 장면 파일의 초안을 만든다.

사진 파일에 적힌 위치, 본 방향, 렌즈 정보를 읽고, 그 둘레의 건물 윤곽과 높이, 길을 오픈스트리트맵(오버패스 API)에서 받아
사진이 본 방향이 북쪽(-z)이 되게 돌려 적는다. 사진과 같은 화면(camera.photo)으로 찍는 장면 파일이 나온다.

쓰는 법
  python scripts/from_photo.py 사진.jpg -o my_scene.js [--horizon 0.75] [--range 300]
  python scripts/from_photo.py --lat 37.5702 --lon 126.9773 --heading 98 -o my_scene.js     사진에 위치가 없을 때

이 스크립트가 하지 않는 것: 사진의 그림은 읽지 않는다. 벽과 창의 색, 지붕, 나무와 사람은 Claude가 사진을 보고 장면 파일에 적는다.
밖으로 보내는 것: 찍은 곳의 좌표를 오버패스 서버에 보낸다. 사진 파일은 보내지 않는다.
지도 자료를 쓴 영상에는 © OpenStreetMap contributors 를 표시한다.
"""
import argparse, json, math, sys, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SERVERS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]


def num(v):
    try:
        return float(str(v).lower().replace("m", "").strip())
    except (TypeError, ValueError):
        return None


def read_photo(path):
    from PIL import Image
    im = Image.open(path)
    ex = im.getexif()
    gps, sub = ex.get_ifd(0x8825), ex.get_ifd(0x8769)
    w, h = im.size
    if ex.get(274) in (5, 6, 7, 8):  # 옆으로 돌려 저장한 사진
        w, h = h, w
    out = {"w": w, "h": h}
    dms = lambda v: float(v[0]) + float(v[1]) / 60 + float(v[2]) / 3600
    if 2 in gps and 4 in gps:
        out["lat"] = dms(gps[2]) * (-1 if gps.get(1) == "S" else 1)
        out["lon"] = dms(gps[4]) * (-1 if gps.get(3) == "W" else 1)
    if 17 in gps:
        out["heading"], out["ref"] = float(gps[17]), gps.get(16, "T")
    f35 = sub.get(41989)
    if f35:
        out["f35"] = float(f35)
    elif sub.get(37386):
        out["f35"], out["f35_guess"] = float(sub[37386]), True  # 센서 크기를 모르면 35mm 필름 크기로 본다
    return out


def overpass(lat, lon, rng):
    dy, dx = rng / 111320, rng / 111320 / math.cos(math.radians(lat))
    bb = f"{lat - dy:.6f},{lon - dx:.6f},{lat + dy:.6f},{lon + dx:.6f}"
    q = f'[out:json][timeout:40];(way["building"]({bb});relation["building"]["type"="multipolygon"]({bb});way["highway"]({bb}););out tags geom;'
    err = None
    for s in SERVERS:
        try:
            rq = urllib.request.Request(s, urllib.parse.urlencode({"data": q}).encode(), {"User-Agent": "saekjongi-motion"})
            return json.load(urllib.request.urlopen(rq, timeout=50))["elements"]
        except Exception as e:  # 다음 서버로
            err = e
    sys.exit(f"지도 자료를 받지 못했습니다: {err}")


def area(P):
    return sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P))) / 2


def inside(P, x, y):
    c = False
    for i in range(len(P)):
        (ax, ay), (bx, by) = P[i], P[i - 1]
        if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
            c = not c
    return c


def ray(P, dx, dy):
    """원점에서 (dx, dy) 쪽으로 그은 선이 다각형에 처음 닿는 거리(m)."""
    best = None
    for i in range(len(P)):
        (ax, ay), (bx, by) = P[i - 1], P[i]
        ex, ey = bx - ax, by - ay
        den = dx * ey - dy * ex
        if abs(den) < 1e-9:
            continue
        t, u = (ax * ey - ay * ex) / den, (ax * dy - ay * dx) / den
        if t > 0.5 and 0 <= u <= 1 and (best is None or t < best):
            best = t
    return best


def main():
    ap = argparse.ArgumentParser(description="거리 사진에서 장면 파일의 초안을 만든다")
    ap.add_argument("photo", nargs="?")
    ap.add_argument("-o", "--out", required=True)
    ap.add_argument("--lat", type=float), ap.add_argument("--lon", type=float)
    ap.add_argument("--heading", type=float, help="본 방향(도, 0 북쪽, 시계 방향)")
    ap.add_argument("--no-snap", action="store_true", help="본 방향을 가까운 길의 방향에 맞추지 않는다")
    ap.add_argument("--right", type=float, default=0, help="찍은 곳을 오른쪽으로 옮기는 거리(m). 사진의 위치는 몇 m씩 어긋난다")
    ap.add_argument("--forward", type=float, default=0, help="찍은 곳을 앞으로 옮기는 거리(m)")
    ap.add_argument("--horizon", type=float, help="사진에서 지평선의 높이(위 0, 아래 1). 길이 멀리 사라지는 점의 높이를 적는다")
    ap.add_argument("--straight", action="store_true", help="건물의 세로선이 서로 나란한 사진(원근을 바로잡은 사진). 카메라를 눕히지 않고 화면만 위로 옮긴다")
    ap.add_argument("--f35", type=float, help="35mm 환산 초점거리")
    ap.add_argument("--range", type=float, default=300, help="앞쪽으로 담는 거리(m)")
    ap.add_argument("--seconds", type=float, default=12)
    ap.add_argument("--title", default="사진에서 만든 거리")
    a = ap.parse_args()
    ph = read_photo(a.photo) if a.photo else {"w": 16, "h": 9}
    lat, lon = a.lat if a.lat is not None else ph.get("lat"), a.lon if a.lon is not None else ph.get("lon")
    if lat is None or lon is None:
        sys.exit("사진에 위치가 없습니다. 어디에서 찍었는지 확인해 --lat, --lon으로 적습니다")
    hd = a.heading if a.heading is not None else ph.get("heading")
    if hd is None:
        sys.exit("사진에 본 방향이 없습니다. 지도에서 확인해 --heading으로 적습니다(도, 0 북쪽, 90 동쪽)")
    els, kx = overpass(lat, lon, a.range), 111320 * math.cos(math.radians(lat))
    en = lambda p: ((p["lon"] - lon) * kx, (p["lat"] - lat) * 111320)  # 동쪽, 북쪽(m)
    note = []
    wd = json.loads((ROOT / "values.json").read_text())["컷_자료"]["길_종류별_폭_m"]
    # 본 방향 맞추기: 나침반 값은 10도 안팎으로 틀리므로, 25m 안을 지나는 길 가운데 방향이 20도 안에 드는 것을 넓고 긴 것부터 골라 맞춘다
    if not a.no_snap and a.heading is None:
        best = None
        for e in els:
            if "highway" not in e["tags"] or e["tags"]["highway"] in ("footway", "steps", "path", "cycleway"):
                continue
            P = [en(p) for p in e["geometry"]]
            for (x0, y0), (x1, y1) in zip(P, P[1:]):
                L2 = (x1 - x0) ** 2 + (y1 - y0) ** 2
                if L2 < 100:
                    continue
                t = max(0, min(1, -(x0 * (x1 - x0) + y0 * (y1 - y0)) / L2))
                if math.hypot(x0 + t * (x1 - x0), y0 + t * (y1 - y0)) > 25:
                    continue
                for b in (math.degrees(math.atan2(x1 - x0, y1 - y0)), math.degrees(math.atan2(x0 - x1, y0 - y1))):
                    df = (b - hd + 180) % 360 - 180
                    score = min(100, math.sqrt(L2)) * wd.get(e["tags"]["highway"], 3)
                    if abs(df) < 20 and (best is None or score > best[0]):
                        best = (score, df)
        if best is not None:
            note.append(f"사진에 적힌 방향 {hd:.0f}도를 길의 방향 {(hd + best[1]) % 360:.1f}도에 맞춤")
            hd = (hd + best[1]) % 360
    h = math.radians(hd)
    loc = lambda p: (lambda e, n: (round(e * math.cos(h) - n * math.sin(h) - a.right, 1), round(-(e * math.sin(h) + n * math.cos(h)) + a.forward, 1)))(*en(p))
    # 화각: 사진의 가로 화각을 16:9 화면의 가로에 맞춘다
    f35 = a.f35 or ph.get("f35")
    if not f35:
        f35 = 26
        note.append("렌즈 정보가 없어 휴대전화의 기본 카메라(26mm)로 봄")
    elif ph.get("f35_guess") and not a.f35:
        note.append("35mm 환산 초점거리가 없어 렌즈의 초점거리를 그대로 씀(작은 센서의 카메라면 --f35로 적는다)")
    longw = 36 if ph["w"] >= ph["h"] else 24
    hw = longw / 2 / f35
    fov = 2 * math.degrees(math.atan(hw * 9 / 16))
    fpx = ph["w"] / 2 / hw
    tilt = math.degrees(math.atan((a.horizon - 0.5) * ph["h"] / fpx)) if a.horizon is not None else 5
    rise = 0
    if a.straight and a.horizon is not None:
        tilt, rise = 0, (a.horizon - 0.5) * ph["h"] / (ph["w"] * 9 / 16)
    if a.horizon is None:
        note.append("지평선의 높이를 받지 못해 카메라를 위로 5도 든 것으로 봄(--horizon)")
    side = max(60, a.range * hw * 0.9)
    B, floor = [], 3.3
    for e in els:
        t = e["tags"]
        if "building" not in t or t["building"] in ("roof", "no") or t.get("location") == "underground":
            continue
        rings = [e["geometry"]] if e["type"] == "way" else [m["geometry"] for m in e.get("members", []) if m.get("role") == "outer" and m.get("geometry")]
        for i, g in enumerate(rings):
            P = [loc(p) for p in g]
            if len(P) < 4 or P[0] != P[-1]:
                continue
            P = [q for q, r in zip(P, P[1:]) if q != r]
            ar = abs(area(P))
            xs, zs = [q[0] for q in P], [q[1] for q in P]
            if len(P) < 3 or ar < 25 or min(zs) < -a.range * 1.25 or max(zs) > 40 or max(xs) < -side or min(xs) > side or inside(P, 0, 0):
                continue
            lv, ht = num(t.get("building:levels")), num(t.get("height"))
            how = "" if ht else f"높이는 층수 {lv:g}에 {floor}m를 곱한 값" if lv else "높이 자료가 없어 2층으로 추정"
            B.append({"id": f"{e['id']}" + (f"_{i}" if i else ""), "name": t.get("name", ""), "plan": P, "h": round(ht or (lv or 2) * floor, 1), "area": round(ar), "note": how})
    # 사진에서 보이는 건물만 세운다: 화면 너비의 방향마다 앞에서부터, 앞 건물보다 높이 솟은 것까지 고른다
    seen, half = set(), math.degrees(math.atan(hw)) + 4
    k = -half
    while k <= half:
        dx, dz = math.sin(math.radians(k)), -math.cos(math.radians(k))
        top = 0
        for d, b in sorted(((ray(b["plan"], dx, dz), b) for b in B if ray(b["plan"], dx, dz)), key=lambda q: q[0]):
            el = (b["h"] - 1.6) / d
            if el > top * 1.03 + 0.012:
                seen.add(b["id"])
                top = el
        k += 0.25
    vis, hid = [b for b in B if b["id"] in seen], [b for b in B if b["id"] not in seen]
    if not vis:
        sys.exit("화면에 들어오는 건물이 없습니다. 위치와 방향을 확인합니다")
    roads = []
    for e in els:
        t = e["tags"]
        kind = t.get("highway", "")
        if kind not in wd or kind == "service" or t.get("tunnel") or t.get("bridge") or t.get("area") == "yes" or num(t.get("layer")) not in (None, 0.0):
            continue
        lanes = num(t.get("lanes"))
        w = num(t.get("width")) or (lanes * 3.2 if lanes else wd[kind])
        L = [loc(p) for p in e["geometry"]]
        if w >= 4 and any(-side < x < side and -a.range < z < 30 for x, z in L):
            roads.append({"kind": "road", "line": L, "width": round(w, 1)})
    zs = [q[1] for b in vis for q in b["plan"]]
    span = max(max(q[0] for b in vis for q in b["plan"]) - min(q[0] for b in vis for q in b["plan"]), max(zs) - min(zs))
    scale = round(max(0.9, min(2.4, 520 / span)), 2)
    j = lambda o: json.dumps(o, ensure_ascii=False)
    lines = [f"// {Path(a.out).name} — 사진에서 만든 장면 파일의 초안(scripts/from_photo.py)",
             f"// 사진: {Path(a.photo).name if a.photo else '없음'}. 사진이 본 방향({hd:.1f}도)이 북쪽(-z)이 되게 돌려 적었다. 찍은 곳이 (0, 0)이고 x는 오른쪽, z는 찍은 사람 쪽(m)",
             *[f"// {n}" for n in note],
             "// 건물 윤곽과 높이, 길: © OpenStreetMap contributors(ODbL). 영상에 이 출처를 표시한다",
             "// 할 일: 사진을 보고 건물마다 wall, glass, shop, roof를 적고, 나무와 차, 사람을 props에 놓는다. 화면이 사진과 어긋나면 --right, --forward, --horizon을 고쳐 다시 만든다",
             "import { cut } from '/engine/cut.js';",
             f"export default cut({{ title: {j(a.title)}, seconds: {a.seconds:g}, scale: {scale}, source: '오픈스트리트맵의 건물 윤곽과 높이·층수 태그',",
             "  buildings: ["]
    for b in sorted(vis, key=lambda b: min(math.hypot(*q) for q in b["plan"])):
        o = {k: v for k, v in b.items() if v != ""}
        lines.append(f"    {j(o)},")
    lines += ["  ],", "  ground: ["] + [f"    {j(r)}," for r in roads] + ["  ],", "  props: [],",
              f"  left_out: {j([{'id': b['id'], 'why': '사진에서 보이지 않음'} for b in hid])},",
              "  sky: { color: '#80cff0' },",
              f"  camera: {{ photo: {{ x: 0, z: 0, y: 1.6, look: 0, tilt: {tilt:.1f}, {f'rise: {rise:.2f}, ' if rise else ''}fov: {fov:.1f} }} }} }});", ""]
    Path(a.out).write_text("\n".join(lines))
    print(f"{a.out}: 건물 {len(vis)}채(보이지 않아 뺀 것 {len(hid)}채), 길 {len(roads)}개, 1m = {scale}mm")
    guess = [b for b in vis if b["note"]]
    print(f"  높이 태그가 있는 건물 {len(vis) - len(guess)}채, 층수로 셈한 건물 {sum('층수' in b['note'] for b in guess)}채, 추정한 건물 {sum('추정' in b['note'] for b in guess)}채")
    print(f"  본 방향 {hd:.1f}도, 세로 화각 {fov:.1f}도, 위로 든 각도 {tilt:.1f}도")
    for n in note:
        print("  " + n)


if __name__ == "__main__":
    main()
