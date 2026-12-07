// 이 짜임은 따르지 않는다. 윗면 떼어 올리기와 칼집으로 내려보내기를 만드는 법만 본다(다음 건물이 나타나는 표현은 devices/d01_scatter_drop.js).
// s17_box_office_to_gate.js — 접은 상자로 만든 건물이 없어지고 그 터와 둘레에서 다음 건물들이 일어난다(같은 날 권역 전체가 실제 비례로 들어가게 다시 짬)
// 보이는 것: 입체감이 필요한 건물(깊이가 큰 건물, 없어진 뒤 그 터에 다른 건물이 들어서는 건물)을 접은 상자(fbox)로 만들기, 상자를 없애는 움직임 2가지를 잇기
//   (지붕 종이와 탑이 떼어져 올라간다 → 네 벽이 카드의 칼집으로 내려간다), 상자 안과 밖에 눕혀 둔 다음 건물 종이가 일어나기.
//   같은 축척의 33mm에서 80mm로 벌렸다. 그래서 흥례문이 청사 터 안이 아니라 청사 뒤 먼 곳에 있는 것으로 보였다.
//   이 파일의 첫 판은 흥례문과 남행각만 줄여서 청사 상자 안에 넣었는데, 흥례문 권역 전체는 청사 터보다 작지 않다. 주요 건물 사이의 비례를 지키는 기준대로 다시 짰다.
// 축척과 좌표: 카드 1mm ≈ 0.8m.
//   조선총독부 청사 터 x −39～46, z −36～13.4 → 가운데 X 7, 너비 170, 앞면 Z 80, 깊이 98.8(동서 136m, 남북 79m). 높이는 사진의 비(kit8.js 154행: 너비 74칸에 몸채 13.6, 가운데 19.6, 탑 끝 28.4).
//   흥례문 x 0, z −3 → X 0, Z 47.2. 지붕 너비 32m → 40mm. 남행각 x −40～37.6 → X −80～75.2(동서 124m).
//   흥례문 마당 남북 행각 2줄 x −47.4～−40.8과 37.9～44.5, z −4.5～−71.5 → X −94.8～−81.6과 75.8～89, Z 44.2～−89.8(바깥끼리 147m, 남북 107m). 행각 높이 평면 4.5 → 9mm.
//   서쪽 남북 행각은 청사 터 밖에 있고, 남북 행각 2줄은 청사 뒷면보다 71mm 더 북쪽까지 이어진다.
// 줄이거나 옮기거나 뺀 것:
//   - 남행각의 서쪽 끝을 X −80에서 −76으로 줄였다(청사 서쪽 벽 안쪽 면이 X −78.05다. 종합배치도의 청사 테두리와 지도의 행각은 1～2mm 어긋나 있다 — 보고_셋째판.md 42행). 동쪽 끝도 75.2에서 73.5로 줄였다(동쪽 남북 행각의 붙인 부분과 닿는다).
//   - 남행각 종이를 흥례문 종이보다 9mm 뒤(북쪽)에 세웠다(실제로는 같은 선이다. 카드에 붙인 부분이 겹쳐서 띄웠다).
//   - 동쪽 남북 행각은 청사 뒷벽이 지나가는 곳에서 9.5mm 끊었다(벽과 칼집을 피했다. 실제로는 이어져 있다).
//   - 청사의 가운데 몸채가 앞으로 나온 것은 앞면 종이의 윤곽과 색종이로만 두었다. 청사 안마당과 양 끝 날개, 흥례문 앞 박석 길과 영제교, 근정문, 나무는 뺐다.
//   - 흥례문은 엔진 tiledHall의 비례(본보기 s5)를 0.4배로 썼다(지붕 너비 40mm). 사람(키 약 9.7mm)은 알아보게 키웠다.
// 미확인: 청사의 창 수와 옆면의 모습, 지붕의 모습(위에서 본 사진을 보지 않았다), 흥례문과 행각의 높이, 행각의 칸 수.
// 남북 행각을 눕혀 두는 법: 엔진 ridgeRow는 비탈 2장이 양쪽 바깥으로 넘어가 눕는데, 그러면 청사 벽 바로 옆에서 벽과 겹친다.
//   그래서 접은 종이를 펴서 서쪽으로 눕혀 둔다: 서쪽 비탈은 아래 변을 축으로 서쪽으로 넘어가고, 동쪽 비탈은 용마루에서 펴져 그 서쪽에 이어 놓인다(흰 안쪽 면이 위).
//   일어날 때는 서쪽 비탈이 일어나는 동안 동쪽 비탈이 용마루를 축으로 위로 넘어와 동쪽 선에 내려앉는다(두 비탈이 서로 지나가지 않는다).
// 색: 본보기 s5, s16의 번호(붉은 벽 1, 단청 7, 돌 20, 검정 21, 하양 19, 모래는 16).
import { V, X, Y, frame, hinge, rect, circle, smooth, seg, rad } from '/engine/pm.js';
import { makeLayers, paperStage, boxSlots, saek, mirror, arcPts } from '/engine/layers.js';

const RED = saek(1), TEAL = saek(7), STONE = saek(20), DARK = saek(21), SNOW = saek(19), SAND = saek(16), GREEN = saek(7), LEAF = saek(6), SKYA = saek(18), SKYB = saek(17), SKIN = saek(16);
const WEAR = [saek(1), saek(9), saek(23), saek(3), saek(18), saek(10), saek(8), saek(22)];
const ell = (cx, cy, rx, ry, n = 14) => circle(1, n).map(([a, b]) => [cx + a * rx, cy + b * ry]);
const ev = (t, a, b) => smooth(seg(t, a, b));
// 청사 상자: 가운데 x, 앞면의 z, 너비, 깊이, 몸채 높이
const OX = 7, ZF = 80, OW = 170, OD = 98.8, OH = 31;
const ZG = 47.2, ZW = ZG - 9;            // 흥례문 종이와 남행각 종이의 접힌 선
const RH = 9, RLIFT = 4.2;               // 남북 행각의 용마루 높이, 펴서 눕혀 둘 때의 높이(밑에 깔리는 남행각 종이보다 높게)
const ROWS = [['row_w', -94.8, -81.6, 44.2, -89.8], ['row_ei', 75.8, 89, 44.2, -14.5], ['row_eo', 75.8, 89, -24, -89.8]];   // 이름, 서쪽 선, 동쪽 선, 남쪽 끝, 북쪽 끝

export default {
  title: '색종이 팝업 — 접은 상자 청사가 없어지고 흥례문 권역이 일어난다', duration: 10.6,
  stage: paperStage(Object.assign({ W: 280, D: 250 }, boxSlots(OX, ZF, OW, OD))),
  cameras: [
    { fov: 21, az: 14, el: 23, dist: 740, target: [0, 20, -6] },
    { fov: 21, az: 10, el: 50, dist: 720, target: [0, 4, -2] },    // 위에서 본 화면: 청사 터의 칼집과 흥례문 권역
  ],
  shotAt: (t) => (t >= 9.2 ? 1 : 0),
  build(S) {
    const LY = makeLayers(S, { LAY: 2.6, window: DARK, base: STONE, bend: { n: 4 } });
    const holes = [];
    // ---------------- 하늘 종이와 산(처음부터 세워 둔다)
    const sky = LY.white('sky', rect(272, 92, -136, 0));
    LY.stick(sky, 'blue', rect(270, 90, -135, 1), SKYA);
    LY.stick(sky, 'pale', [[-135, 1.2], [135, 1.2], [135, 44], [70, 50], [10, 43], [-60, 51], [-135, 45]], SKYB, { ply: 2 });
    [[-88, 78, 20, 4.4], [56, 82, 24, 4.6], [108, 64, 15, 3.6], [-20, 86, 12, 3]].forEach(([x, y, a, b], i) => LY.stick(sky, `cloud${i}`, ell(x, y, a, b, 20), SNOW, { ply: 3 }));
    LY.upright(sky, 0, -118);
    const mA = [[-136, 0], [136, 0], [136, 20], [104, 24], [66, 22], [36, 30], [10, 40], [-8, 52], [-16, 64], [-24, 66], [-34, 56], [-52, 44], [-82, 36], [-108, 30], [-136, 26]];
    const mt = LY.white('mt', mA); LY.stick(mt, 'wood', mA.map(([x, y]) => [x * 0.994, y > 0 ? y - 0.9 : 0.9]), GREEN);
    [[-58, 30, 14, 5], [-4, 34, 13, 5], [38, 20, 16, 4.4], [92, 14, 18, 4]].forEach(([x, y, a, b], i) => LY.stick(mt, `lit${i}`, ell(x, y, a, b, 16), LEAF, { ply: 2 }));
    LY.upright(mt, 0, -114.5);
    // ---------------- 상자 안에 눕혀 둔 흥례문(층 1)과 남행각(층 0)
    const gate = LY.tiledHall('gate', ZG, 1, { s: 0.4, bw: 41, w2: 24, r1half: 50, r1top: 30, r2half: 38, r2top: 15, cols: [-39, -13, 13, 39] }, { stone: STONE, red: RED, brown: DARK, teal: TEAL, slate: DARK });
    const wings = LY.back('wings', rect(149.5, 9.4, -76, 0), ZW, 0);
    wings.add('base', rect(148.3, 1.5, -75.4, 0.6), STONE).add('wall', rect(148.3, 3.6, -75.4, 2.4), RED)
      .add('roof', [[-75.4, 6.3], [72.9, 6.3], [72.9, 7.2], [71.6, 8.9], [-74.1, 8.9], [-75.4, 7.2]], DARK);
    holes.push([-21, ZG - 0.6, 21, ZG + 9.2], [-74, ZW - 0.6, 71.5, ZW + 9.2]);
    // ---------------- 남북 행각 3토막: 접은 종이(ridgeRow)를 펴서 서쪽으로 눕혀 둔다
    const rows = ROWS.map(([name, xW, xE, zS, zN]) => {
      LY.ridgeRow(name, xW, xE, zS, zN, { H: RH, wall: RED, roof: DARK, base: STONE, tabs: ['w'], lift: RLIFT });
      const pw = S.pieces.find((p) => p.name === `${name}_w`), pe = S.pieces.find((p) => p.name === `${name}_e`);
      const half = (xE - xW) / 2, rise = RH - 0.65, s0 = Math.hypot(half, rise), ang = Math.atan2(rise, half) * 180 / Math.PI;
      holes.push([xW - 3.2, zN - 0.6, xW + 0.3, zS + 0.6]);
      // u 1이면 일어나 있고 0이면 펴져서 서쪽으로 누워 있다. 동쪽 비탈의 아래 변이 남행각 종이 위를 지나가는 동안은 높이를 그대로 둔다
      // 서쪽 비탈은 아래 변을 축으로 돈다. 동쪽 비탈은 용마루를 축으로, 서쪽 비탈과 벌어진 각(dl: 누우면 180도, 일어나면 용마루의 각)을 줄이며 위로 넘어와 동쪽 선에 내려앉는다.
      // 두 비탈은 안쪽 면끼리 마주 본 채로만 움직여 서로 지나가지 않는다
      return (u) => { const k = 1 - u, th = ang + (180 - ang) * k, y = 0.65 + (RLIFT - 0.65) * Math.min(1, 3 * k), dl = (180 - 2 * ang) + 2 * ang * k, de = th + 180 + dl;
        const xr = xW + s0 * Math.cos(rad(th)), yr = y + s0 * Math.sin(rad(th));
        pw.set(hinge(V(xW, y, zN), V(1, 0, 0), th)); pe.set(hinge(V(xr + s0 * Math.cos(rad(de)), yr + s0 * Math.sin(rad(de)), zS), V(-1, 0, 0), 360 - de)); };
    });
    // ---------------- 조선총독부 청사: 접은 상자 1개. 앞면은 가운데가 높다
    const B = LY.fbox('office', OX, ZF, OW, OD, OH, { top: 'fly', front: [[-85, 0], [85, 0], [85, OH], [22, OH], [22, 40], [0, 45], [-22, 40], [-22, OH], [-85, OH]], rise: 14 });
    B.add('front', 'base', rect(168.8, 3, -84.4, 0.6), STONE);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) for (const sgn of [-1, 1]) B.add('front', `win${r}_${k}_${sgn > 0 ? 'e' : 'w'}`, rect(3.8, 4.4, sgn * (29 + k * 7.2) - 1.9, 6.4 + r * 7.6), DARK);
    [-16, -8, 0, 8, 16].forEach((x, k) => B.add('front', `gap${k}`, rect(4.2, 15, x - 2.1, 6.2), DARK));
    B.add('front', 'beam', rect(41, 2.2, -20.5, 23.4), STONE).add('front', 'ped', [[-19, 33.4], [19, 33.4], [19, 39], [0, 43], [-19, 39]], STONE);
    for (const f of ['east', 'west']) { B.add(f, 'base', rect(96.2, 3, 0.6, 0.6), STONE);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 11; k++) B.add(f, `win${r}_${k}`, rect(3.8, 4.4, 5 + k * 8.2, 6.4 + r * 7.6), DARK); }
    B.tile('top', 'rf', rect(167.6, 95.6, 1.2, 1.2), 1.2, 96.8, 6, 21, STONE, { ply: 1, lap: false, gap: 0.9 });
    // 탑과 둥근 지붕: 윗면 위에 세운 종이 1장. 윗면에 붙여 함께 올라간다
    const tw = LY.white('office_tower', mirror([[13, 0], [13, 14], ...arcPts(0, 14, 12.6, 0, 78, 10), [2.6, 31], [2.6, 34]]));
    LY.stick(tw, 'dome', arcPts(0, 14.4, 11.2, 0, 180, 22), DARK); LY.stick(tw, 'lantern', rect(3.8, 4.6, -1.9, 28.6), DARK);
    [-7.6, -1.6, 4.4].forEach((x, k) => LY.stick(tw, `win${k}`, rect(3.2, 5, x, 6.4), DARK));
    B.attach('top', tw, frame(V(OX, 0.65 + OH + 0.05 + 0.6 + 0.6, ZF - 30), X, Y));
    B.place();
    // 칼집(벽 4장의 둘레)에는 바닥 색종이를 붙이지 않는다
    { const x0 = OX - OW / 2 - 2.4, x1 = OX + OW / 2 + 2.4, zN = ZF - OD - 1.8, zS = ZF + 2.4;
      holes.push([x0, zN, x1, zN + 3.2], [x0, zS - 3.2, x1, zS], [x0, zN, x0 + 3.2, zS], [x1 - 3.2, zN, x1, zS]); }
    // ---------------- 사람
    [[-116, 96, 0, 1], [-98, 108, 2, 5], [-124, 112, 6, 1], [112, 98, 4, 7], [124, 110, 3, 1], [-36, 106, 5, 2], [40, 110, 7, 1], [-8, 96, 1, 4]].forEach(([x, z, a, b], i) => {
      const P = LY.white(`p${i}`, [[-2.5, 0], [2.5, 0], [1.9, 5.2], [2.0, 6.6], [1.7, 6.8], [1.7, 9.7], [-1.7, 9.7], [-1.7, 6.8], [-2.0, 6.6], [-1.9, 5.2]]);
      LY.stick(P, 'bot', [[-2.0, 0.5], [2.0, 0.5], [1.5, 4.6], [-1.5, 4.6]], WEAR[b]); LY.stick(P, 'top', [[-1.6, 4.2], [1.6, 4.2], [1.55, 6.3], [-1.55, 6.3]], WEAR[a], { ply: 2 });
      LY.stick(P, 'head', ell(0, 7.8, 1.05, 1.05, 12), SKIN); LY.stick(P, 'hair', ell(0, 8.55, 1.0, 0.55, 10), DARK, { ply: 2 });
      LY.upright(P, x, z); LY.foot(`p${i}_ft`, x - 1.6, 3.2, z, { d: 2.4 }); holes.push([x - 2.2, z - 0.4, x + 2.2, z + 3.6]);
    });
    // ---------------- 바닥: 모래 색종이를 종이를 세운 줄(카드에 붙인 부분)과 칼집을 피해 이어 붙인다
    { const X0 = -137, X1 = 137, Z0 = -112, Z1 = 122, xs = new Set([X0, X1]), zs = new Set([Z0, Z1]);
      holes.forEach(([a, b, c, d]) => { [a, c].forEach((v) => { if (v > X0 && v < X1) xs.add(v); }); [b, d].forEach((v) => { if (v > Z0 && v < Z1) zs.add(v); }); });
      const XS = [...xs].sort((p, q) => p - q), ZS = [...zs].sort((p, q) => p - q), free = (x0, z0, x1, z1) => !holes.some(([a, b, c, d]) => x0 < c - 1e-6 && x1 > a + 1e-6 && z0 < d - 1e-6 && z1 > b + 1e-6);
      let n = 0;
      for (let j = 0; j + 1 < ZS.length; j++) { let i = 0;
        while (i + 1 < XS.length) { if (!free(XS[i], ZS[j], XS[i + 1], ZS[j + 1])) { i++; continue; }
          let e = i + 1; while (e + 1 < XS.length && free(XS[e], ZS[j], XS[e + 1], ZS[j + 1])) e++;
          const x0 = XS[i], x1 = XS[e], z0 = ZS[j], z1 = ZS[j + 1];
          if (x1 - x0 > 4 && z1 - z0 > 4) LY.field(`yd${n++}_`, x0, x1, z0, z1, Math.max(1, Math.round((x1 - x0) / 46)), Math.max(1, Math.round((z1 - z0) / 36)), SAND, { seed: 3 + n * 7 });
          i = e; } } }
    return (t) => {
      const lift = seg(t, 0.7, 2.8), sink = ev(t, 2.4, 4.8);
      B.pose({ t: lift, sink });
      const r = [ev(t, 5.0, 6.6), ev(t, 5.3, 6.9), ev(t, 5.6, 7.2)]; rows.forEach((set, i) => set(r[i]));   // 위에 놓인 남북 행각부터
      const g = 90 * ev(t, 6.9, 8.1), wg = 90 * ev(t, 7.4, 8.7); gate.set(g); wings.set(wg);   // 흥례문, 남행각
      return { lift: +lift.toFixed(3), sink: +sink.toFixed(3), rows: r.map((v) => +v.toFixed(3)), gate: +g.toFixed(1), wings: +wg.toFixed(1) };
    };
  },
};
