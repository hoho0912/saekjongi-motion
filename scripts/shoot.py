#!/usr/bin/env python3
"""shoot.py — 장면 파일 1개를 프레임 1장씩 찍어 mp4, 모음 그림, 겹침 검사 결과를 만든다.

가져다 쓴 것: popup-stage-book 스킬의 scripts/shoot.py 에서
  - 헤드리스 Chrome을 여는 인자(launch)
  - 브라우저의 요청을 디스크 파일로 돌려주는 방식(그 파일이 three.js에 쓴 ctx.route)을 모든 파일에 넓혀 썼다.
    그 파일의 작은 서버는 가져오지 않았다. 서버는 띄우지 않는다.
  - 프레임 n마다 seek(n) → 캔버스 PNG를 받는 방식(GRAB, grab), 화소 해시(pix_hash)
  - ffmpeg 인자(encode)
  - 새 페이지에서 다시 찍어 화소를 대조하는 방식(--twice)
그 파일의 손·입자 관련 부분(thumb, motion)과 probe는 가져오지 않았다.

쓰는 법
  shoot.py <장면 파일 경로> [--still N ...] [--flags flat] [--twice K] [--sheet 8] [--keep]
    결과는 장면 파일이 있는 폴더의 out/ 에 생긴다. 엔진은 스킬 폴더의 assets/engine/ 에서 읽는다.
엔진이 센 칠한 색(info.colors)을 값 파일 「색종이_목록」의 25색과 대조해, 25색 밖의 색을 출력하고 check.json의 off_palette에 적는다(--still에서는 출력만 하고 check.json을 쓰지 않는다).
  막는 것: 장면 파일이나 엔진이 종이, 색종이, 카드, 바탕, 글자에 25색 밖의 값을 준 것.  못 막는 것: 엔진의 colors에 들지 않는 색(빛의 색, 장면 파일이 three.js로 직접 만든 재질).
엔진 경고(window.__pm.warnings)와 페이지 오류 알림(pageerror, console.error)을 check.json의 warnings에 저장하고, 출력의 마지막 줄에 경고 수를 적는다(--still에서는 출력만 한다).
  페이지 오류 알림은 출력만 하고 경고 수에 넣지 않으면 그려지지 않은 종이가 「경고 0개」로 지나간다(점에 NaN이 든 지붕 비탈).
결과
  out/<이름>.mp4, out/sheets/<이름>_sheet.jpg, out/check/<이름>_check.json, out/stills/<이름>_fNNNN.png
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import io
import json
import shutil
import subprocess
import sys
import time
import urllib.parse
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent  # 스킬 폴더


def off_palette(colors):
    """엔진이 센 칠한 색 가운데 값 파일 「색종이_목록」의 25색에 없는 색."""
    import re
    lst = json.dumps(json.loads((ROOT / "values.json").read_text())["색"]["색종이_목록"])
    ok = {m.lower() for m in re.findall(r"#[0-9a-fA-F]{6}", lst)}
    return sorted({str(c).lower() for c in (colors or [])} - ok)
CUT = {"dir": None}  # 장면 파일이 있는 폴더


def cut_gate(cut_path, info, out, tag):
    """장면이 컷 자료 층(assets/engine/cut.js)을 거쳤는지 보고, 엔진이 정한 것을 출력한다.
    막는 것: cut.js를 거치지 않은 새 장면 파일을 찍는 것(스킬 폴더 안의 본보기와, local.json의 「cut_없이_찍는_폴더」에 적힌 이미 만든 편 폴더는 찍는다.),
            못 막는 것: 자료의 값이 틀린 것, 화면이 어떻게 보이는지.
    어느 도구를 쓸지는 엔진(cut.js)이 건물의 조건으로 정하고, 이 함수는 엔진이 정한 것을 출력만 한다."""
    notes = info.get("notes") or {}
    if not notes.get("cut"):
        # 이미 만든 편 폴더 목록은 각자의 컴퓨터 경로여서 올리지 않는 local.json(.gitignore)에서 읽는다
        loc = ROOT / "local.json"
        lv = json.loads(loc.read_text()) if loc.is_file() else {}
        old = [Path(p).expanduser() for p in lv.get("cut_없이_찍는_폴더", [])]
        if ROOT in cut_path.parents or any(o in cut_path.parents or o == cut_path.parent for o in old):
            print("컷 자료 층: 거치지 않음(스킬의 본보기이거나 이미 만든 편 폴더)")
            return True
        print("찍지 않습니다: 이 장면 파일은 컷 자료 층(cut.js)을 거치지 않았습니다.")
        print("  새 컷의 장면 파일은 import { cut } from '/engine/cut.js' 로 그곳에 있는 것만 적습니다(SKILL.md 「장면 파일」).")
        print("  엔진에 없는 것이 필요하면 장면 파일에서 짜지 않고 엔진(assets/engine/)에 더합니다.")
        return False
    n, col = notes.get("나타나는_건물", notes.get("건물", 0)), notes.get("색종이가_붙는_시각을_정한_건물", 0)
    print(f"컷 자료 층 cut.js {notes['cut']}")
    print(f"  건물 {notes.get('건물')}채(나타나는 건물 {n}, 처음부터 서 있는 건물 {notes.get('처음부터_서_있는_건물')}), 행각과 담장 {notes.get('행각과_담장')}: 접은 상자 {notes.get('접은_상자')}, 앞모습 종이 {notes.get('앞모습_종이')}")
    print(f"  색종이가 붙는 시각을 엔진이 정한 건물 {col}/{n}(나타나는 건물 가운데), 붙는 조각 {notes.get('붙는_조각')}개, 색이 다 붙는 때 {notes.get('색이_다_붙는_초')}초(프레임 {notes.get('색이_다_붙는_프레임')}부터 다 붙은 모습)")
    sp = notes.get("색종이가_붙는_구간") or []
    if sp:  # 붙는 동안의 색종이는 겹침 검사에서 빠진다. 눈으로 볼 프레임을 알려 준다
        f0, f1 = int(sp[0] * 30) + 1, int(sp[1] * 30)
        print(f"  색종이가 붙는 구간 {sp[0]}～{sp[2]}초(벽은 {sp[1]}초까지). 눈으로 볼 프레임: --still {' '.join(str(n) for n in range(f0, min(f1, f0 + 60), 4))}")
    print(f"  붙이는 동작: {notes.get('붙이는_동작')}")
    print(f"  이름표 {notes.get('이름표')}, 바닥 색종이 {notes.get('바닥_칸')}장(그 가운데 조각으로 채우기로 놓이는 것 {notes.get('조각으로_채우는_바닥_색종이')}장)")
    fl = notes.get("바닥에_표시한_건물") or []
    if fl:
        print(f"  세우지 않고 바닥에 표시한 건물 {len(fl)}채 {fl[:8]}{' …' if len(fl) > 8 else ''}")
    if notes.get("간판"):
        print(f"  간판 {notes['간판']}개(이름을 네모 색종이로 가린 것 {notes.get('이름을_가린_간판') or 0}개)")
    lo, sm = notes.get("자료에서_빼고_그리지_않은_건물") or [], notes.get("자료_바닥_면적의_85퍼센트보다_작게_놓인_건물") or 0
    if lo or sm:  # 자료를 만드는 단계에서 빼거나 줄인 건물을 드러낸다(보고에 그대로 적는다)
        print(f"  자료에서 빼고 그리지 않은 건물 {len(lo)}채 {lo[:8]}{' …' if len(lo) > 8 else ''}, 자료의 바닥 면적보다 작게(85% 미만) 놓인 건물 {sm}채")
    pl = notes.get("평면_건물") or {}
    if pl.get("수"):
        print(f"  평면 건물 {pl['수']}채(돌린 건물 {pl.get('돌린_건물')}, 네모 부분이 둘 이상 {pl.get('네모_부분이_둘_이상인_건물')}, 네모 부분 {pl.get('네모_부분')}개), 이웃과 떼느라 옮긴 변 {pl.get('이웃과_떼느라_옮긴_변')}개(가장 많이 옮긴 거리 {pl.get('가장_많이_옮긴_거리_mm')}mm)")
        print(f"  만든 면적이 평면 면적의 90%보다 작은 건물 {pl.get('만든_면적이_평면_면적의_90퍼센트보다_작은_건물')}")
        print(f"  벽 {pl.get('벽')}장 가운데 색종이를 붙이지 않은 벽(이웃이 1.4mm 안) {pl.get('색종이를_붙이지_않은_벽')}장, 지붕을 얹는 건물 {pl.get('지붕을_얹는_건물')}채 가운데 비탈이 하나도 없는 건물 {pl.get('비탈이_하나도_없는_지붕_건물')}채, 비탈 대신 평평한 색종이로 덮은 지붕 부분 {pl.get('비탈_대신_평평한_색종이로_덮은_지붕_부분')}개")
        print(f"  자료 area의 85%보다 작은 평면 건물 {pl.get('자료_area의_85퍼센트보다_작은_건물')}")
    rd = notes.get("길") or {}
    w = notes.get("때")
    if w:
        print(f"  때: {w['정한_것']}" + (f" (시계 {w['시계']}에서 정함)" if w.get("시계") else "") + f". 떨어지는 종이 {w['떨어지는_종이']}장, 바닥에 흩은 종이 {w['바닥에_흩은_종이']}, 피는 꽃 {w['피는_꽃']}개(다 피는 때 {w['꽃이_다_피는_초']}초), 창에 불이 켜진 건물 {w['불이_켜진_건물']}채")
    if rd.get("그린_길") or rd.get("폭이_좁아_거른_길"):  # 꺾은선 길(line)
        each = rd.get("길마다") or []
        print(f"  꺾은선 길: 띠가 놓인 길 {sum(1 for e in each if e.get('띠'))}개(띠 0장 {sum(1 for e in each if not e.get('띠'))}개), 길마다 카드 안 길이 가운데 놓인 비율 {[e.get('카드_안_길이_가운데_놓인_비율') for e in each]}")
        print(f"  꺾은선 길: 그린 길 {rd.get('그린_길')}개, 폭이 {rd.get('기준_폭_m')}m보다 좁아 거른 길 {rd.get('폭이_좁아_거른_길')}개, 길을 따라 오린 띠 {rd.get('길_띠')}장")
    print(f"  색을 자료에서 받지 못한 건물(하양 색종이) {notes.get('색을_자료에서_받지_못한_건물')}채, 벽과 창이 같은 번호여서 창 번호를 바꾼 건물 {notes.get('벽과_창이_같은_번호여서_창_번호를_바꾼_건물')}채, 없어지는 건물 {notes.get('없어지는_건물')}")
    rows = ["| 건물 | 이름 | 만드는 법 | 까닭 | 지붕 | 붙이는 동작 |", "|---|---|---|---|---|---|"] + ["| " + " | ".join(str(c) for c in r) + " |" for r in notes.get("표", [])]
    (out / "check" / f"{tag}_cut.md").write_text(f"# {info.get('title', '')} — 엔진(cut.js {notes['cut']})이 정한 것\n\n자료: {notes.get('source', '')}\n\n" + "\n".join(rows) + "\n")
    print(f"  건물마다 정한 것: {out / 'check' / (tag + '_cut.md')}")
    return True
def _find_three():
    """three.js 폴더. 환경 변수 SAEKJONGI_THREE가 있으면 그 폴더, 없으면 스킬 폴더에서 위로 올라가며 node_modules/three를 찾는다."""
    import os
    env = os.environ.get("SAEKJONGI_THREE")
    if env:
        return Path(env).expanduser()
    for d in [ROOT, *ROOT.parents]:
        if (d / "node_modules" / "three" / "build").is_dir():
            return d / "node_modules" / "three"
    return ROOT / "node_modules" / "three"  # 없으면 README의 설치 차례(npm install)대로 스킬 폴더에 받는다


def _tool(name):
    """ffmpeg, ffprobe는 PATH에서 찾는다(환경 변수 SAEKJONGI_FFMPEG_DIR가 있으면 그 폴더)."""
    import os
    d = os.environ.get("SAEKJONGI_FFMPEG_DIR")
    return str(Path(d).expanduser() / name) if d else (shutil.which(name) or name)


THREE = _find_three()
FFMPEG = _tool("ffmpeg")
FFPROBE = _tool("ffprobe")
ORIGIN = "http://pm.local"  # 실제로 있는 주소가 아니다. 이 주소로 가는 요청을 모두 디스크 파일로 돌려준다.
TYPES = {".js": "text/javascript", ".html": "text/html; charset=utf-8", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg"}


def launch(pw):
    args = ["--force-color-profile=srgb", "--hide-scrollbars", "--mute-audio", "--use-angle=metal",
            "--disable-background-timer-throttling", "--disable-renderer-backgrounding",
            "--ignore-gpu-blocklist", "--enable-gpu-rasterization"]
    # README의 설치 차례로 받은 화면 없는 크로미움을 먼저 쓴다. 설치된 Chrome을 쓰면 맥에서는 찍을 때마다 독에 아이콘이 나타났다 사라진다
    try:
        return pw.chromium.launch(headless=True, args=args)
    except Exception:
        return pw.chromium.launch(channel="chrome", headless=True, args=args)


def shut(*things, wait=20):
    """페이지와 브라우저를 닫는다. 여러 편을 함께 찍을 때 다 찍은 뒤 닫기가 끝나지 않아 영상이 만들어지지 않는 일이 있었다.
    wait초 안에 닫히지 않으면 이 스크립트가 띄운 프로그램을 끄고 다음 일(영상 만들기)로 넘어간다."""
    import os
    import threading

    def kill():
        subprocess.run(["pkill", "-9", "-P", str(os.getpid())], capture_output=True)
    if os.name == "nt":  # 윈도우에는 pkill이 없어 기다리는 시간의 한도 없이 닫는다
        for x in things:
            x.close()
        return
    timer = threading.Timer(wait, kill)
    timer.daemon = True
    timer.start()
    try:
        for x in things:
            x.close()
    except Exception:
        print("브라우저가 닫히지 않아 끄고 이어 갑니다")
    timer.cancel()


def open_page(browser, url, size):
    ctx = browser.new_context(viewport={"width": size[0], "height": size[1]}, device_scale_factor=1)

    def route(r):
        path = urllib.parse.unquote(urllib.parse.urlsplit(r.request.url).path)
        if path.startswith("/three/"):
            f = THREE / path[len("/three/"):]
        elif path.startswith("/cut/"):
            f = CUT["dir"] / path[len("/cut/"):]
        else:
            f = ROOT / "assets" / path.lstrip("/")
        if f.is_file():
            r.fulfill(path=str(f), headers={"Content-Type": TYPES.get(f.suffix, "application/octet-stream"), "Cache-Control": "no-store"})
        else:
            r.fulfill(status=404, body="")
    ctx.route(ORIGIN + "/**", route)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(f"console.{m.type}: {m.text[:300]}") if m.type == "error" else None)
    page.set_default_timeout(90000)
    page.goto(url, wait_until="load")
    try:
        page.wait_for_function("() => window.__pm && (window.__pm.info || (window.__pm.errors && window.__pm.errors.length))", timeout=60000)
        if not page.evaluate("() => !!window.__pm.info"):  # 장면이 오류로 멈추면 60초를 기다리지 않고 바로 그 오류를 보인다(cut.js의 자료 검사)
            raise RuntimeError("장면이 오류로 멈췄습니다")
    except Exception as exc:
        inner = page.evaluate("() => (window.__pm && window.__pm.errors) || 'no __pm'")
        raise SystemExit(f"페이지가 열리지 않았습니다: {exc}\n{inner}\n{errs}")
    return ctx, page, errs


def all_warns(engine, errs):
    """엔진 경고 뒤에 페이지 오류 알림을 「페이지 오류: …」로 붙인다. 같은 글은 한 번만 센다."""
    return list(dict.fromkeys(list(engine) + [f"페이지 오류: {e}" for e in errs]))


GRAB = """async (n) => { await window.__pm.seek(n); return document.querySelector('canvas').toDataURL('image/png'); }"""


def grab(page, n) -> bytes:
    return base64.b64decode(page.evaluate(GRAB, n).split(",", 1)[1])


def pix_hash(png: bytes) -> str:
    a = np.asarray(Image.open(io.BytesIO(png)).convert("RGB"))
    return hashlib.sha256(a.tobytes()).hexdigest()[:20]


def encode(frames_dir: Path, fps: float, mp4: Path):
    cmd = [FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-framerate", f"{fps:g}",
           "-i", str(frames_dir / "f_%05d.png"),
           "-vf", "scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int,format=yuv420p",
           "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p",
           "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv",
           "-movflags", "+faststart", str(mp4)]
    subprocess.run(cmd, check=True, stdin=subprocess.DEVNULL)
    pr = subprocess.run([FFPROBE, "-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries",
                         "stream=width,height,r_frame_rate,nb_read_frames,duration", "-of", "json", str(mp4)],
                        capture_output=True, text=True)
    return json.loads(pr.stdout or "{}").get("streams", [{}])[0]


def sheet(pngs, fps: float, out: Path, cols=4, cell=(960, 540)):
    # cell은 찍은 화면과 같은 가로세로 비여야 한다(main이 --size에서 셈해 넘긴다)
    from PIL import ImageDraw
    rows = (len(pngs) + cols - 1) // cols
    im = Image.new("RGB", (cols * cell[0], rows * cell[1]), "#000")
    for k, (n, png) in enumerate(pngs):
        f = Image.open(io.BytesIO(png)).convert("RGB").resize(cell, Image.LANCZOS)
        d = ImageDraw.Draw(f)
        d.rectangle([0, 0, 150, 26], fill="#000")
        d.text((6, 6), f"f{n:03d}  {n / fps:.2f}s", fill="#fff")
        im.paste(f, ((k % cols) * cell[0], (k // cols) * cell[1]))
    im.save(out, quality=90)


# 남반구에 있는 시간대의 이름(앞부분). 남반구는 계절이 반대다. 맥과 리눅스의 이름과 윈도우의 이름을 함께 둔다
SOUTH = ("Australia/", "Antarctica/", "Pacific/Auckland", "Pacific/Chatham", "Pacific/Fiji", "Pacific/Noumea", "Pacific/Tongatapu", "America/Sao_Paulo", "America/Bahia", "America/Campo_Grande", "America/Cuiaba",
         "America/Argentina", "America/Buenos_Aires", "America/Cordoba", "America/Santiago", "America/Montevideo", "America/Asuncion", "America/La_Paz", "America/Lima", "Africa/Johannesburg", "Africa/Harare", "Africa/Maputo",
         "Africa/Windhoek", "Africa/Gaborone", "Africa/Lusaka", "Africa/Maseru", "Africa/Mbabane", "Indian/Antananarivo", "Indian/Mauritius", "Indian/Reunion",
         "AUS ", "E. Australia", "W. Australia", "Cen. Australia", "Tasmania", "New Zealand", "Fiji", "E. South America", "Argentina", "Pacific SA", "Montevideo", "Paraguay", "South Africa", "Namibia", "Mauritius")


def clock(date=""):
    """(날짜와 시각 글, 남반구인가). 이 컴퓨터의 시계와 시간대에서 읽는다. date를 주면 그 날짜와 시각을 쓴다. 인터넷에 묻지 않는다."""
    import os
    from datetime import datetime
    try:
        now = datetime.now()
        if date:  # 연도를 빼고 04-05T20:30처럼 적으면 올해로 본다
            now = datetime.fromisoformat(date if date.count("-") > 1 else f"{now.year}-{date}")
    except ValueError:
        sys.exit(f"--date {date}: 04-05T20:30처럼 적습니다")
    zone = os.environ.get("TZ", "").lstrip(":")
    if not zone:
        link = os.path.realpath("/etc/localtime")
        zone = link.split("zoneinfo/", 1)[1] if "zoneinfo/" in link else time.tzname[0]
    return now.strftime("%Y-%m-%dT%H:%M"), zone.startswith(SOUTH)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("scene")
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("--size", default="1920x1080")
    ap.add_argument("--still", type=int, nargs="*")
    ap.add_argument("--flags", default="")
    ap.add_argument("--twice", type=int, default=0, help="새 페이지에서 고르게 고른 K장을 거꾸로 다시 찍어 화소를 대조한다")
    ap.add_argument("--sheet", type=int, default=8)
    ap.add_argument("--keep", action="store_true", help="프레임 PNG를 지우지 않는다")
    ap.add_argument("--when", default="", help="계절, 때, 날씨를 장면 파일보다 먼저 정한다. now(이 컴퓨터의 날짜와 시각) 또는 'spring night rain'처럼 적는다. 결과 파일 이름 뒤에 정한 것이 붙는다")
    ap.add_argument("--date", default="", help="now를 정할 때 이 컴퓨터의 시계 대신 쓰는 날짜와 시각(예: 04-05T20:30)")
    ap.add_argument("--px", default="", help="js 식: 정지 화면에서 확인할 값 (예: __pm.px([0,0,0],[1,0,0],10))")
    a = ap.parse_args()
    if a.still is not None and not a.still:  # --still 뒤에 번호가 없으면 아무것도 찍지 않고 끝나던 것을 알린다
        sys.exit("--still 뒤에 찍을 프레임 번호를 적습니다(예: --still 0 150 269)")
    if a.sheet < 1 or a.twice < 0:
        sys.exit("--sheet는 1 이상, --twice는 0 이상입니다")

    cut = Path(a.scene).resolve()
    if not cut.is_file():
        sys.exit(f"{cut}가 없습니다")
    name = cut.stem
    CUT["dir"] = cut.parent
    out = cut.parent / "out"
    for d in ("sheets", "check", "stills"):
        (out / d).mkdir(parents=True, exist_ok=True)
    size = tuple(int(v) for v in a.size.split("x"))
    q = {"scene": f"/cut/{cut.name}", "size": a.size, "fps": f"{a.fps:g}"}
    if a.flags:
        q["flags"] = a.flags
    q["now"], south = clock(a.date)  # 시계는 여기서 1번만 읽는다. 찍는 동안 시각이 넘어가도 그림이 바뀌지 않는다
    if south:
        q["south"] = "1"
    if a.when:
        q["when"] = a.when
    url = f"{ORIGIN}/engine/stage.html?{urllib.parse.urlencode(q)}"
    tag = name + ("_" + a.flags.replace(",", "_") if a.flags else "") + ("_" + "_".join(a.when.replace(",", " ").split()) if a.when else "")
    from playwright.sync_api import sync_playwright

    with sync_playwright() as pw:
        browser = launch(pw)
        ctx, page, errs = open_page(browser, url, size)
        info = page.evaluate("() => window.__pm.info()")
        inner = page.evaluate("() => window.__pm.errors")
        if inner or errs:
            print("알린 문제:", inner, errs)
        frames = info["frames"]
        if not cut_gate(cut, info, out, tag):
            shut(ctx, browser)
            sys.exit(3)

        if a.still is not None:
            bad = [n for n in a.still if not 0 <= n < info["frames"]]
            if bad:  # 없는 프레임 번호는 찍지 않는다
                shut(ctx, browser)
                sys.exit(f"--still {bad}: 이 장면의 프레임은 0～{info['frames'] - 1}입니다")
            for n in a.still:
                png = grab(page, n)
                (out / "stills" / f"{tag}_f{n:04d}.png").write_bytes(png)
                hits = page.evaluate("() => window.__pm.check()")
                extra = page.evaluate(f"() => ({a.px})") if a.px else ""
                print(f"still {n}: 겹침 {hits} {extra}")
            print(json.dumps({k: info[k] for k in ("frames", "fontOk", "colors")}, ensure_ascii=False))
            off = off_palette(info.get("colors"))
            print(f"25색 밖의 색 {len(off)}개 {off}")
            warns = all_warns(page.evaluate("() => window.__pm.warnings || []"), errs)  # 엔진 경고와 페이지 오류 알림
            for w in warns:
                print("경고:", w)
            shut(ctx, browser)
            print(f"경고 {len(warns)}개")
            return

        fdir = out / "frames" / tag
        if fdir.exists():
            shutil.rmtree(fdir)
        fdir.mkdir(parents=True)
        t0 = time.time()
        hashes, checks, states = [], [], []
        picks = sorted({round(i * (frames - 1) / max(1, a.sheet - 1)) for i in range(a.sheet)})  # --sheet 1에서 0으로 나누던 것을 막는다
        kept = []
        for n in range(frames):
            png = grab(page, n)
            (fdir / f"f_{n:05d}.png").write_bytes(png)
            hashes.append(pix_hash(png))
            checks.append(page.evaluate("() => window.__pm.check()"))
            states.append(page.evaluate("() => window.__pm.state()"))
            if n in picks:
                kept.append((n, png))
        shoot_s = round(time.time() - t0, 1)
        warns = all_warns(page.evaluate("() => window.__pm.warnings || []"), errs)  # 모든 프레임을 찍은 뒤의 엔진 경고(__pm.warnings)와 페이지 오류 알림
        shut(ctx)

        twice = None
        if a.twice:
            ctx2, page2, _ = open_page(browser, url, size)
            idx = sorted({round(i * (frames - 1) / max(1, a.twice - 1)) for i in range(a.twice)}, reverse=True)  # --twice 1
            diff = [n for n in idx if pix_hash(grab(page2, n)) != hashes[n]]
            twice = {"다시 찍은 프레임": idx, "화소가 다른 프레임": diff}
            print(f"다시 찍기: {len(idx)}장 가운데 화소가 다른 프레임 {len(diff)}장 {diff}")
            shut(ctx2)
        shut(browser)

    mp4 = out / f"{tag}.mp4"
    probe = encode(fdir, a.fps, mp4)
    sheet(kept, a.fps, out / "sheets" / f"{tag}_sheet.jpg", cell=(960, round(960 * size[1] / size[0])))
    hit_frames = [{"n": n, "hits": h} for n, h in enumerate(checks) if h]
    rep = {"scene": name, "flags": a.flags, "info": info, "ffprobe": probe, "shoot_s": shoot_s,
           "check": {"검사한 프레임": frames, "겹침이 나온 프레임": len(hit_frames), "내역": hit_frames[:60]},
           "twice": twice, "page_errors": errs, "engine_errors": inner, "warnings": warns, "off_palette": off_palette(info.get("colors")), "states": states, "hashes": hashes}
    (out / "check" / f"{tag}_check.json").write_text(json.dumps(rep, ensure_ascii=False, indent=1))
    if not a.keep:
        shutil.rmtree(fdir)
    print(f"mp4: {mp4}  {probe}")
    print(f"프레임 {frames}장, 찍는 데 {shoot_s}초, 겹침이 나온 프레임 {len(hit_frames)}장")
    if hit_frames:
        print("  첫 내역:", hit_frames[0])
    print(f"25색 밖의 색 {len(rep['off_palette'])}개 {rep['off_palette']}")
    for w in warns:
        print("경고:", w)
    print(f"경고 {len(warns)}개")  # 출력의 마지막 줄은 엔진 경고와 페이지 오류 알림의 수다


if __name__ == "__main__":
    main()
