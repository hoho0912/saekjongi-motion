// s16_gwanghwamun_plaza.js — 광화문 앞마당
// 보이는 것: 납작한 종이와 접은 부피를 섞기(석축은 접은 상자, 누각은 앞뒤 2장, 소나무는 엇갈린 종이 2장, 사람·난간·서수는 납작한 종이),
//   바닥을 색종이로 덮기(이어 붙인 모래 바닥, 박석 길, 월대), 색종이를 줄과 칸으로 잘라 겹쳐 붙이기(기와, 흰 돌), 작은 종이 여러 개, 하늘 종이(파랑 2가지와 구름).
//   면에는 결이나 무늬를 입히지 않았다. 빛과 바탕은 스킬의 기본값이다. 종이는 처음부터 세워져 있고 움직임은 없다(정지 화면 4개).
// 축척: 카드 1mm = 약 0.6m.
//   광화문 석축 37.4m × 20.2m → 62 × 33.6mm, 흥례문 지붕 32.0m → 53mm, 흥례문 행각 끝 약 ±60m → ±100mm.
// 높이는 사진에서 너비에 대한 비로 읽었다(눈으로 화소를 읽음. 실제 치수와 대조하지 않음):
//   광화문 assets_real/08_woldae_2024.jpg: 석축 너비 640화소에 석축 높이 195, 여장 22, 아래 지붕 밑 단청 65, 아래 지붕 55, 위 지붕 밑 단청 50, 위 지붕 75화소. 홍예 3개(가운데가 큼).
//     석축과 궁장은 흰 돌, 지붕은 회색 기와, 처마 밑은 초록 단청, 석축 위 여장은 검은 띠에 흰 무늬. 앞에 난간이 선 월대와 계단, 계단 양옆의 서수, 모래색 바닥.
//   흥례문 assets_real/07_heungnyemun_now.jpg: 아래 지붕 너비 350화소에 전체 높이 260화소. 정면 3칸, 붉은 기둥과 문, 양옆에 둥근 창이 난 붉은 행각(아래는 돌), 가운데 박석 길, 뒤 왼쪽에 뾰족한 산.
// 줄이거나 키우거나 뺀 것(축소·확대·삭제·증폭은 되고, 건물 사이의 크기 차례를 뒤집는 것은 안 된다):
//   - 광화문과 흥례문 사이 마당(약 139m → 같은 축척이면 232mm)을 58mm로 줄였다. 두 문의 크기 차례(광화문이 조금 더 넓고 높다)는 그대로다.
//   - 월대의 길이를 66mm로 두었다(실제 길이를 자료에서 읽지 않았다). 사람(약 9mm)과 소나무는 알아보게 키웠다. 광화문 앞 길과 차는 뺐다.
// 미확인: 월대의 실제 크기와 난간 기둥의 수, 궁장이 낮아지는 단의 수, 행각의 칸 수(사진에서 세지 않음), 궁장 안쪽 나무의 수와 놓인 곳, 산의 윤곽, 사람의 수와 옷 색.
// 색: 사진에서 눈으로 정한 색에 nearSaek로 가장 비슷한 번호를 썼다(모래 바닥). 궁궐 색은 스킬 값 파일의 번호(붉은 벽 1, 단청 7, 돌 20, 검정 21)를 따랐고, 흰 돌은 흰 종이 위에 19 하양을 붙였다.
import { V, X, Y, Z, frame, flat, rect, circle } from '/engine/pm.js';
import { makeLayers, paperStage, saek, nearSaek, mirror, archPts, tileRoof, roofPoly, roofRight } from '/engine/layers.js';

const WHITE = '#ffffff', TABW = '#ffffff';
const RED = saek(1), TEAL = saek(7), STONE = saek(20), DARK = saek(21), SNOW = saek(19), BROWN = saek(12), GREEN = saek(7), LEAF = saek(6), LIME = saek(5);
const SAND_N = nearSaek('#dcbb92', { noMetal: true }), SAND = saek(SAND_N), SKYA = saek(18), SKYB = saek(17), FLAG = saek(3), SKIN = saek(16);
const WEAR = [saek(1), saek(9), saek(23), saek(3), saek(18), saek(10), saek(8), saek(22), saek(2), saek(6)];
const rng = (seed) => { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
const ell = (cx, cy, rx, ry, n = 18) => circle(1, n).map(([a, b]) => [cx + a * rx, cy + b * ry]);

export default {
  title: '색종이 팝업 — 광화문 앞마당', duration: 1,
  stage: paperStage({ W: 288, D: 232 }),
  cameras: [
    { fov: 19, az: 15, el: 34, dist: 850, target: [2, 20, 0] },     // 카드 전체 화면
    { fov: 22, az: 22, el: 19, dist: 250, target: [-4, 14, 30] },   // 가까운 화면
    { fov: 20, az: -20, el: 50, dist: 470, target: [6, 6, 10] },    // 위에서 본 화면(바닥면)
    { fov: 24, az: 0, el: 7, dist: 330, target: [0, 20, 30] },      // 사진(assets_real/08_woldae_2024.jpg)과 같은 쪽에서 본 화면
  ],
  shotAt: (t) => (t < 0.34 ? 0 : t < 0.67 ? 1 : t < 0.9 ? 2 : 3),
  notes: { sand: SAND_N },
  build(S) {
    const LY = makeLayers(S, {});
    const TB = 0.6, Y0 = 0.65;
    let nTab = 0, nG = 0;
    const tab = (x0, w, z, d = 3.2, ty = 0.62) => LY.foot(`tab${nTab++}`, x0, w, z, { d, y: ty });   // 세운 종이 앞의 카드에 붙인 부분
    const stand = (pc, x, z, y = Y0) => LY.upright(pc, x, z, { y });                                  // 앞면이 카메라 쪽을 보게 세운다
    const gp = (name, pts, color, x, z, y = 0.05) => S.piece({ name, pts, t: 0.2, color, back: WHITE, side: color, step: 1 }).set(flat(x, y, z));
    // 색종이를 줄과 칸으로 잘라 붙인다(엔진의 tiles). inc 1이면 줄마다 한 장씩 위로 겹치고(기와), 0이면 모든 줄이 같은 높이다(돌덩이)
    const tiles = (P, tag, poly, yb, yt, rows, tw, color, ply0 = 2, gap = 0.35, inc = 1) => LY.tiles(P, tag, poly, yb, yt, rows, tw, color, { ply: ply0, gap, lap: !!inc });

    // ------------------------------------------------ 바닥면
    // 모래 바닥: 색종이 여러 장을 조금씩 띄워 이어 붙인다. 몇 장은 귀퉁이를 접어 흰 뒷면을 보인다
    const field = (x0, x1, zN, zS, cols, rows, seed, folds = []) => LY.field(`sand${nG++}_`, x0, x1, zN, zS, cols, rows, SAND, { seed, folds });
    field(-142, -27, 12, 114, 3, 3, 5, [2]); field(27, 142, 12, 114, 3, 3, 9, [6]); field(-27, 27, 90, 114, 2, 1, 3);
    field(-142, -9, -80, -24, 3, 2, 11, [0]); field(9, 142, -80, -24, 3, 2, 13, [5]);
    // 흥례문 앞 박석 길: 돌 색종이를 조각조각 붙인다
    { const R = rng(21); for (let r = 0; r < 9; r++) { let x = -7.6; const z0 = -80 + r * 6.2, off = r % 2 ? 2.2 : 0; let c = 0;
      while (x < 7.4) { const w = Math.min(7.6 - x, (c === 0 ? 2.6 + off : 3.6) + R() * 2.2); if (w > 1.2) LY.ground(`bak${r}_${c}`, x, z0 + 0.3, x + w - 0.5, z0 + 5.7, STONE); x += w; c++; } } }
    // 궁장 안쪽의 풀밭
    for (const s of [-1, 1]) { gp(`lawn${s}`, ell(0, 0, 38, 9, 26), GREEN, s * 96, -13, 0.05); gp(`lawnb${s}`, ell(0, 0, 20, 5, 20), LEAF, s * 104, -12, 0.3); }

    // ------------------------------------------------ 뒤 배경: 하늘 종이(파랑 2가지를 겹침, 흰 구름)와 산 2겹
    const sky = LY.white('sky', rect(284, 104, -142, 0));
    LY.stick(sky, 'blue', rect(282, 102, -141, 1), SKYA);
    { const top = []; for (let i = 0; i <= 14; i++) top.push([141 - i * 20.14, 50 + 5 * Math.sin(i * 1.3) + (i % 2 ? 3 : 0)]); LY.stick(sky, 'pale', [[-141, 1.2], [141, 1.2], ...top], SKYB, { ply: 2 }); }
    [[-92, 84, 20, 4.4], [-76, 80.5, 13, 3.4], [58, 90, 24, 4.6], [78, 86, 14, 3.6], [112, 70, 15, 3.6], [-18, 96, 12, 3]].forEach(([x, y, a, b], i) => LY.stick(sky, `cloud${i}`, ell(x, y, a, b, 22), SNOW, { ply: 3 + (i % 2) }));
    stand(sky, 0, -112);
    const mA = [[-142, 0], [142, 0], [142, 20], [110, 24], [70, 22], [38, 30], [8, 40], [-12, 52], [-22, 64], [-30, 66], [-40, 56], [-58, 44], [-84, 36], [-112, 30], [-142, 26]];
    const mtA = LY.white('mtA', mA);
    LY.stick(mtA, 'wood', mA.map(([x, y]) => [x * 0.994, y > 0 ? y - 0.9 : 0.9]), GREEN);
    LY.stick(mtA, 'rock', [[-36, 56.5], [-30, 64.6], [-23, 62.8], [-15, 53], [-24, 55]], STONE, { ply: 2 });
    [[-60, 30, 14, 5], [-4, 34, 13, 5], [40, 20, 16, 4.4], [-100, 22, 15, 4.6], [96, 14, 18, 4]].forEach(([x, y, a, b], i) => LY.stick(mtA, `lit${i}`, ell(x, y, a, b, 18), LEAF, { ply: 2 }));
    stand(mtA, 0, -107);
    const mB = [[-142, 0], [142, 0], [142, 26], [118, 30], [92, 22], [60, 18], [30, 14], [-10, 12], [-50, 16], [-86, 24], [-118, 22], [-142, 28]];
    const mtB = LY.white('mtB', mB);
    LY.stick(mtB, 'wood', mB.map(([x, y]) => [x * 0.994, y > 0 ? y - 0.9 : 0.9]), LEAF);
    { const R = rng(31); for (let i = 0; i < 22; i++) { const x = -136 + i * 12.6 + R() * 5, y = 2.5 + R() * 6; LY.stick(mtB, `tree${i}`, ell(x, y + 2.2, 2.6 + R() * 1.4, 2.4, 10), i % 3 ? GREEN : LIME, { ply: 2 }); } }
    stand(mtB, 0, -102);

    // ------------------------------------------------ 지붕 색종이: 검정 바탕 1장 위에 회색 기와를 줄마다 겹쳐 붙인다
    const roofOn = (P, tag, r, tw) => { const poly = roofPoly(r), ys = poly.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
      LY.stick(P, `${tag}_bed`, poly, DARK); tiles(P, `${tag}_t`, poly.map(([x, y]) => [x * 0.985, y0 + (y - y0) * 0.9 + 0.3]), y0 + 0.3, y1 - 0.3, 3, tw, STONE); };

    // ------------------------------------------------ 흥례문(종이 2장)과 좌우 행각
    const HZ = -84;
    { const r1 = tileRoof(18.9, 26.5, 16.6, 5.3, 1.8), r1m = tileRoof(18.9, 26.5, 16.6, 5.3, 1.8, 0.9), r2 = tileRoof(32.5, 25, 11.3, 6.8, 1.8), r2m = tileRoof(32.5, 25, 11.3, 6.8, 1.8, 0.9);
      const F = LY.white('heung_f', mirror([[24.5, 0], ...roofRight(r1m, 24.5)]));
      LY.stick(F, 'podium', rect(47, 2.0, -23.5, 0.9), SNOW);
      for (let i = 0; i < 3; i++) LY.stick(F, `door${i}`, rect(12.2, 9.2, -21.4 + i * 15.3, 3.2), BROWN);
      [-22, -7.3, 7.3, 22].forEach((cx, i) => LY.stick(F, `col${i}`, rect(1.8, 9.6, cx - 0.9, 3.1), RED, { ply: 2 }));
      LY.stick(F, 'band1', rect(47, 5.4, -23.5, 13.0), TEAL); for (let i = 0; i < 9; i++) LY.stick(F, `dot${i}`, rect(2.6, 1.3, -21.6 + i * 5.1, 14.2), RED, { ply: 2 });
      roofOn(F, 'r1', r1, 3.4);
      stand(F, 0, HZ + 3); tab(-20, 40, HZ + 3);
      const B = LY.white('heung_b', mirror([[16, 0], ...roofRight(r2m, 16)]));
      LY.stick(B, 'wall2', rect(30, 4.6, -15, 24.5), RED); LY.stick(B, 'plaque', rect(6, 2.6, -3, 25.5), DARK, { ply: 2 });
      LY.stick(B, 'band2', rect(30, 2.9, -15, 29.4), TEAL);
      roofOn(B, 'r2', r2, 3.4);
      stand(B, 0, HZ - 3.5);
      for (const s of [-1, 1]) {
        const W = 74, x0 = s > 0 ? 26 : -100, wg = LY.white(`wing${s}`, rect(W, 20.2));
        tiles(wg, 'base', rect(W - 1.8, 3.7, 0.9, 0.9), 0.9, 4.6, 1, 6.1, SNOW, 1);
        const holes = []; for (let i = 0; i < 13; i++) holes.push(circle(1.15, 14, 4.3 + i * 5.45, 9.1).reverse());
        LY.stick(wg, 'wall', [rect(W - 1.8, 7.6, 0.9, 5.0), ...holes], RED);
        for (let i = 0; i <= 13; i++) LY.stick(wg, `post${i}`, rect(0.7, 7.6, 1.2 + i * 5.45, 5.0), BROWN, { ply: 2 });
        const rp = [[0.9, 13.0], [W - 0.9, 13.0], [W - 0.9, 14.2], [s > 0 ? W - 3.4 : W - 0.9, 19.3], [s > 0 ? 0.9 : 3.4, 19.3], [0.9, 14.2]];
        LY.stick(wg, 'roofbed', rp, DARK); tiles(wg, 'rt', rp.map(([x, y]) => [0.6 + x * 0.985, 13.3 + (y - 13.0) * 0.9]), 13.3, 18.9, 2, 3.4, STONE);
        stand(wg, x0, HZ); tab(x0 + 4, W - 8, HZ);
      } }

    // ------------------------------------------------ 광화문: 석축은 흰 종이를 접은 상자, 누각은 그 위에 앞뒤로 세운 종이 2장
    const BW = 31, BH = 18.9, YJ = 2.3, ZF = 12, BD = 33.6;
    const AR = [[-18, 9.2, 9.7], [0, 11, 10.5], [18, 9.2, 9.7]];
    const GB = LY.box('gw', 0, ZF, 2 * BW, BD, BH, { rise: YJ, holes: AR.map(([cx, w, h]) => archPts(cx, 1.3, w, h)) }), face = GB.front;
    // 흰 돌: 하양 색종이 돌덩이를 줄눈만큼 띄워 붙인다(홍예에 걸리는 돌덩이는 뺀다). 홍예 둘레에는 하양 테를 한 장 더 붙인다
    { let k = 0; for (let r = 0; r < 6; r++) { const y = 1.2 + r * 2.95, off = r % 2 ? 3.7 : 0; for (let x = -BW + 0.9 - off; x < BW - 1; x += 7.4) { const xa = Math.max(-BW + 0.9, x), xb = Math.min(BW - 0.9, x + 7.0);
        const hit = AR.some(([cx, w, h]) => xb > cx - w / 2 - 1.2 && xa < cx + w / 2 + 1.2 && y < 1.3 + h + 1.0); if (!hit && xb - xa > 1.5) LY.stick(face, `blk${k++}`, rect(xb - xa, 2.55, xa, y), SNOW); } }
      AR.forEach(([cx, w, h], i) => { const o = archPts(cx, 1.3, w + 2.4, h + 1.2), n = archPts(cx, 1.3, w + 0.5, h + 0.25); // 홍예 둘레의 테: 아래가 트인 ㄷ자 모양 1장
        LY.stick(face, `ring${i}`, [o[1], ...o.slice(2), o[0], n[0], ...n.slice(2).reverse(), n[1]], SNOW, { ply: 2 }); }); }
    // 여장: 검은 띠 위에 흰 네모
    LY.stick(face, 'yeojang', rect(2 * BW - 1.8, YJ - 0.5, -BW + 0.9, BH + 0.1), DARK);
    for (let i = 0; i < 12; i++) LY.stick(face, `yj${i}`, rect(2.6, 1.0, -BW + 2.4 + i * 4.95, BH + 0.5), SNOW, { ply: 2 });
    tab(-22, 44, ZF, 2.0);
    const inner = LY.white('gw_inner', rect(2 * BW - 4, BH - 2, -BW + 2, 0));
    LY.stick(inner, 'dark', rect(2 * BW - 6, BH - 4, -BW + 3, 1), DARK);
    AR.forEach(([cx, w], i) => { for (const s of [-1, 1]) LY.stick(inner, `leaf${i}${s}`, rect(2.2, 8.6, cx + s * (w / 2 - 1.5) - 1.1, 1.4), RED, { ply: 2 }); });
    inner.set(frame(V(0, Y0, ZF - 3.2), X, Y));
    const top = GB.top;
    tiles(top, 'pv', rect(2 * BW - 1.8, BD - 2.6, 0.9, 0.9), 0.9, BD - 1.7, 4, 9.6, SNOW, 1, 0.35, 0);
    for (const sd of [GB.east, GB.west]) {
      tiles(sd, 'blk', rect(BD - 3.2, BH - 1.8, 0.9, 0.9), 0.9, BH - 0.9, 6, 7.4, SNOW, 1, 0.35, 0); }
    GB.place();
    { const YT = Y0 + BH + 1.45;
      const r1 = tileRoof(5.4, 39, 31, 5.3, 2.0), r1m = tileRoof(5.4, 39, 31, 5.3, 2.0, 0.9), r2 = tileRoof(15.9, 37, 24.7, 7.3, 2.0), r2m = tileRoof(15.9, 37, 24.7, 7.3, 2.0, 0.9);
      const F = LY.white('gw_tower_f', mirror([[29.5, 0], ...roofRight(r1m, 29.5)]));
      LY.stick(F, 'red', rect(57, 1.3, -28.5, 0.6), RED); LY.stick(F, 'band1', rect(57, 3.2, -28.5, 2.1), TEAL);
      for (let i = 0; i < 11; i++) LY.stick(F, `dot${i}`, rect(2.4, 1.1, -27 + i * 5.16, 2.9), RED, { ply: 2 });
      roofOn(F, 'r1', r1, 3.6);
      F.set(frame(V(0, YT, ZF - 9), X, Y));
      const B = LY.white('gw_tower_b', mirror([[26.5, 0], ...roofRight(r2m, 26.5)]));
      LY.stick(B, 'wall2', rect(51, 1.6, -25.5, 9.4), RED); LY.stick(B, 'band2', rect(51, 4.5, -25.5, 11.2), TEAL);
      LY.stick(B, 'plaque', rect(8.6, 2.8, -4.3, 12.0), DARK, { ply: 2 }); LY.stick(B, 'plaque_in', rect(7.0, 1.5, -3.5, 12.65), saek(24), { ply: 3 });
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) LY.stick(B, `dot${s}${i}`, rect(2.4, 1.1, s * (8 + i * 4.6) - 1.2, 13.4), RED, { ply: 2 });
      roofOn(B, 'r2', r2, 3.6);
      B.set(frame(V(0, YT, ZF - 17), X, Y));
    }
    // 궁장: 흰 돌 벽 위에 기와. 문에서 멀어지며 한 단씩 낮아진다
    for (const s of [-1, 1]) {
      const W = 142 - BW - 1.5, x0 = s > 0 ? BW + 1.5 : -142, seg = W / 3;
      const hAt = (i) => 12.6 - 1.3 * (s > 0 ? i : 2 - i);
      const out = [[0, 0], [W, 0]]; for (let i = 2; i >= 0; i--) out.push([(i + 1) * seg, hAt(i)], [i * seg, hAt(i)]);
      const wl = LY.white(`wall${s}`, out);
      for (let i = 0; i < 3; i++) { const h = hAt(i), xa = i * seg + 0.9, xb = (i + 1) * seg - (i === 2 ? 0.9 : 0.3);
        tiles(wl, `st${i}`, rect(xb - xa, h - 4.6, xa, 0.9), 0.9, h - 3.7, 3, 5.6, SNOW, 1, 0.35, 0);
        const cp = [[xa, h - 3.4], [xb, h - 3.4], [xb, h - 2.5], [xb - 0.9, h - 0.6], [xa + 0.9, h - 0.6], [xa, h - 2.5]];
        LY.stick(wl, `capbed${i}`, cp, DARK); tiles(wl, `cap${i}`, cp.map(([x, y]) => [x, y + 0.25]), h - 3.1, h - 0.7, 1, 2.6, STONE); }
      stand(wl, x0, 0); tab(x0 + 5, W - 10, 0);
    }

    // ------------------------------------------------ 월대: 흰 종이로 접은 낮은 단. 윗면은 모래색, 가장자리는 흰 돌. 양쪽에 난간
    const WH = 2.2, WZ0 = 14.2, WZ1 = 79, WX = 25, YW = WH + 1.6;
    const wtop = LY.white('wd_top', rect(2 * WX, WZ1 - WZ0));
    LY.stick(wtop, 'sand', rect(2 * WX - 7, WZ1 - WZ0 - 2.2, 3.5, 0.9), SAND);
    LY.stick(wtop, 'odo', rect(9, WZ1 - WZ0 - 2.6, WX - 4.5, 1.1), SNOW, { ply: 2 });
    wtop.set(flat(-WX, WH, WZ1));
    LY.white('wd_front', rect(2 * WX, WH - 0.3)).set(frame(V(-WX, 0.3, WZ1 + 0.05), X, Y));
    LY.white('wd_e', rect(WZ1 - WZ0, WH - 0.3)).set(frame(V(WX + 0.05, 0.3, WZ1), V(0, 0, -1), Y));
    LY.white('wd_w', rect(WZ1 - WZ0, WH - 0.3)).set(frame(V(-WX - 0.05, 0.3, WZ0), V(0, 0, 1), Y));
    S.piece({ name: 'step0', pts: rect(22, 8), t: 0.6, color: WHITE, side: '#ffffff' }).set(flat(-11, 0.3, WZ1 + 9));
    S.piece({ name: 'step1', pts: rect(22, 4), t: 0.6, color: WHITE, side: '#ffffff' }).set(flat(-11, 0.95, WZ1 + 5));
    for (const s of [-1, 1]) { // 난간: 낮은 가로 종이 1장과 기둥 여러 개
      const rail = LY.white(`rail${s}`, [rect(WZ1 - WZ0 - 4, 2.4), ...Array.from({ length: 11 }, (_, i) => rect(3.3, 0.9, 2.0 + i * 5.6, 0.75))]);
      if (s > 0) rail.set(frame(V(WX - 3.6, YW, WZ1 - 2), V(0, 0, -1), Y)); else rail.set(frame(V(-WX + 3.6, YW, WZ0 + 2), V(0, 0, 1), Y));
      for (let i = 0; i < 12; i++) { const p = LY.white(`post${s}_${i}`, [[-0.9, 0], [0.9, 0], [0.9, 3.2], [0, 4.3], [-0.9, 3.2]]); stand(p, s * (WX - 1.25), WZ1 - 2.6 - i * 5.3, YW); }
    }
    // 계단 양옆의 서수(돌짐승)
    for (const s of [-1, 1]) { const o = [[-4.6, 0], [4.6, 0], [4.6, 1.5], [4.0, 1.5], [4.2, 3.6], [3.4, 5.2], [1.6, 5.6], [0.2, 4.6], [-2.4, 3.6], [-4.0, 2.4], [-4.0, 1.5], [-4.6, 1.5]].map(([a, b]) => [s * a, b]);
      const P = LY.white(`seosu${s}`, s > 0 ? o : o.slice().reverse());
      const bd = [[3.5, 1.9], [3.6, 3.5], [3.0, 4.6], [1.7, 5.0], [0.5, 4.1], [-2.2, 3.1], [-3.4, 2.2], [-3.4, 1.9]].map(([a, b]) => [s * a, b]);
      LY.stick(P, 'body', s > 0 ? bd : bd.slice().reverse(), SNOW); LY.stick(P, 'eye', ell(s * 2.7, 4.0, 0.3, 0.3, 8), DARK, { ply: 2 });
      stand(P, s * 16.5, WZ1 + 6); tab(s * 16.5 - 3, 6, WZ1 + 6, 2.4); }

    // ------------------------------------------------ 사람: 윗옷, 아래옷, 얼굴, 머리를 따로 오려 붙인다
    const person = (name, x, z, top, bot, kind, y = Y0) => {
      const P = LY.white(name, [[-2.5, 0], [2.5, 0], [1.9, 5.2], [2.0, 6.6], [1.7, 6.8], [1.7, 9.7], [-1.7, 9.7], [-1.7, 6.8], [-2.0, 6.6], [-1.9, 5.2]]);
      LY.stick(P, 'bot', [[-2.0, 0.5], [2.0, 0.5], [1.5, 4.6], [-1.5, 4.6]], bot);
      LY.stick(P, 'top', [[-1.6, 4.2], [1.6, 4.2], [1.55, 6.3], [-1.55, 6.3]], top, { ply: 2 });
      LY.stick(P, 'head', ell(0, 7.8, 1.05, 1.05, 12), SKIN);
      if (kind === 'guard') LY.stick(P, 'hat', rect(3.2, 0.8, -1.6, 8.5), DARK, { ply: 2 }); else LY.stick(P, 'hair', ell(0, 8.55, 1.0, 0.55, 10), kind === 'cap' ? SNOW : DARK, { ply: 2 });
      stand(P, x, z, y); if (y === Y0) tab(x - 1.6, 3.2, z, 2.4);
    };
    const flag = (name, x, z, y) => { const P = LY.white(name, [[-0.45, 0], [0.45, 0], [0.45, 8], [5.4, 8], [5.4, 12.6], [-0.45, 12.6]]); LY.stick(P, 'cloth', rect(4.6, 3.6, 0.4, 8.5), FLAG); stand(P, x, z, y); };
    person('guard_w', -9, 19.5, RED, RED, 'guard', YW); person('guard_e', 9, 19.5, RED, RED, 'guard', YW); flag('flag_w', -13.4, 18.4, YW); flag('flag_e', 12.4, 18.4, YW);
    [[-6, 30, 2, 4, 'hair'], [-1.6, 31, 9, 1, 'hair'], [8, 44, 0, 1, 'hair'], [-12, 52, 7, 5, 'cap'], [14, 60, 3, 6, 'hair'], [3, 66, 4, 1, 'hair'], [-16, 38, 5, 9, 'hair']]
      .forEach(([x, z, a, b, k], i) => person(`pw${i}`, x, z, WEAR[a], WEAR[b], k, YW));
    [[-46, 96, 6, 1, 'hair'], [-41, 97, 2, 5, 'hair'], [-72, 60, 0, 1, 'cap'], [38, 90, 8, 1, 'hair'], [60, 52, 4, 9, 'hair'], [64.5, 53, 2, 1, 'hair'], [5, 100, 2, 1, 'hair'], [-100, 84, 9, 6, 'hair'], [96, 98, 3, 1, 'hair'],
     [-30, -40, 0, 1, 'hair'], [26, -52, 4, 5, 'hair'], [30.5, -51, 2, 9, 'hair']].forEach(([x, z, a, b, k], i) => person(`pp${i}`, x, z, WEAR[a], WEAR[b], k));

    // ------------------------------------------------ 소나무: 납작한 종이 2장을 엇갈려 세운다. 솔잎은 초록 색종이를 층마다 겹쳐 붙인다
    const pine = (name, x, z, k) => { const m = (v) => v * k, sc = (pts) => pts.map(([a, b]) => [a * k, b * k]);
      const crown = [[0.8, 0], [0.8, 7], [5.2, 7.6], [6.4, 10], [4.6, 12.4], [5.4, 14.6], [3.4, 17], [3.8, 19], [1.6, 21.6], [0.02, 22.4]];
      const A = LY.white(`${name}_a`, sc(mirror(crown)));
      LY.stick(A, 'trunk', rect(m(0.9), m(6.6), -m(0.45), 0.4), BROWN);
      [[7.9, 12.2, 5.6, 4.0, GREEN], [12.7, 16.8, 4.6, 2.9, LEAF], [17.2, 21.4, 3.0, 0.6, GREEN]].forEach(([y0, y1, a, b, col], i) => { for (const bk of [false, true])
        LY.stick(A, `t${i}${bk ? 'b' : ''}`, ell(0, m((y0 + y1) / 2), m((a + b) / 2 + 0.3), m((y1 - y0) / 2), 14), col, bk ? { back: true } : { ply: 1 + (i % 2) }); });
      stand(A, x, z);
      for (const f of [1, -1]) { const Bp = LY.white(`${name}_${f > 0 ? 'f' : 'r'}`, sc([[0.5, 7.4], [5.2, 7.6], [6.4, 10], [4.6, 12.4], [5.4, 14.6], [3.4, 17], [3.8, 19], [1.6, 21.6], [0.5, 21.6]]));
        [[7.9, 12.2, 5.4], [12.7, 16.8, 4.2], [17.2, 21.2, 2.4]].forEach(([y0, y1, a], i) => { for (const bk of [false, true]) LY.stick(Bp, `t${i}${bk ? 'b' : ''}`, ell(m(a / 2 + 0.9), m((y0 + y1) / 2), m(a / 2), m((y1 - y0) / 2), 12), i % 2 ? LEAF : GREEN, bk ? { back: true } : {}); });
        if (f > 0) Bp.set(frame(V(x + 0.3, Y0, z + 1.5), Z, Y)); else Bp.set(frame(V(x - 0.3, Y0, z - 0.9), V(0, 0, -1), Y)); }
      tab(x - m(1.6), m(3.2), z, 2.6, 0.62);
    };
    [[-122, -22, 1.25], [-100, -30, 1.45], [-78, -20, 1.15], [-60, -28, 1.0], [118, -24, 1.35], [96, -20, 1.2], [76, -30, 1.45], [58, -22, 1.0]].forEach(([x, z, k], i) => pine(`pine${i}`, x, z, k));

    return () => ({ pieces: S.pieces.length, sand: SAND_N });
  },
};
