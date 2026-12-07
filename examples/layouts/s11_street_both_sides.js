// 길 양쪽 배치 — 길을 사이에 두고 건물 줄 2개가 마주 본다(8.5초)
// 실제 장소가 아닌 시험 화면이다. 실제 거리나 건물을 옮기지 않았고 글자와 간판 글씨는 없다.
//
// 뒷줄(길 뒤쪽): s7의 가운데 줄 건물 9채를 그대로 옮겼다. 앞모습이 길(카메라 쪽, +z)을 보고 뒤로(-z) 눕는다. 겹치는 경계와 왼쪽부터 일어나는 차례는 s7과 같다.
// 앞줄(길 앞쪽): 낮은 건물 9채. 앞모습이 길(카메라 반대쪽, -z)을 보고 앞으로(+z, 카메라 쪽) 눕는다. 누우면 색종이가 붙은 앞면이 위를 본다.
//   두 줄이 서로 반대쪽으로 눕기 때문에 누운 종이끼리 겹치지 않는다. 앞줄 건물끼리는 0.4mm씩 떼어 x가 겹치지 않게 했다(앞줄은 층을 모두 0으로 둔다).
//   앞줄은 layers.js의 building으로 만들 수 없다(building은 뒤로만 눕는다). 이 파일의 standBld가 흰 종이(LY.white), 색종이(LY.stick), 카드에 붙인 부분(LY.tab), 경첩(hinge)으로 만든다.
// 카메라는 길 앞쪽에 있어서 앞줄은 흰 뒷면이 보인다(단면 색종이여서 뒷면에 색이 없다). 앞줄을 낮게 두어 뒷줄이 그 위로 보이게 했다.
// 움직임: 뒷줄은 왼쪽부터 진행 값 2 간격, 앞줄은 그 사이(진행 값 1, 3, …)에 왼쪽부터 일어난다.
// 화면 3개(둘째 일): 카드 전체 화면(0～5.6초), 가까운 화면(5.6～7.0초), 길을 따라 들여다보는 화면(7.0～8.5초).
//   길을 따라 들여다보는 화면은 길의 오른쪽 끝에서 본다. 뒷줄의 맞댄 경계는 카메라가 경계보다 오른쪽에 있을 때 가려지기 때문이다(s7과 같은 배치).
//   카메라의 z를 길 가운데(8)에 두어 뒷줄 앞면(z -14 근처)과 앞줄 앞면(z 30) 사이에 오게 했다. 그래야 두 줄의 색종이 면이 함께 카메라를 본다.
import { flat, rect, smooth, seg, rad, V, hinge } from '/engine/pm.js';
import { makeLayers, saek, bldOutline, grid } from '/engine/layers.js';

const WHITE = '#ffffff', SKY = '#ffffff';
// 색종이 6가지(색 목록 번호): s7과 같다. 12 탁한갈색, 14 밝은황갈색, 7 청록, 20 밝은회색, 21 검정, 24 금색
const BRICK = saek(12), OCHRE = saek(14), TEAL = saek(7), BLUE = saek(20), INK = saek(21), SAND = saek(16); // 모래 #cdbfa6은 금속이 아니어서 nearSaek(#cdbfa6, { noMetal: true }) → 16(앞 번호 24).
const TB = 0.6, TA = 0.2, GAP = 0.35, LAY = 1.9;
export default {
  title: '색종이 팝업 — 길 양쪽 건물 줄(시험 화면)', duration: 8.5,
  stage: { W: 268, D: 190, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330] },
  cameras: [
    { fov: 12, az: 6, el: 28, dist: 840, target: [0, 16, 4] },      // 카드 전체 화면
    { fov: 22, az: 20, el: 15, dist: 215, target: [-2, 18, -2] },   // 가까운 화면
    { fov: 44, az: 90, el: 10, dist: 190, target: [-40, 10, 8] },   // 길을 따라 들여다보는 화면: 길 오른쪽 끝(카메라 x 약 147)에서 -x 쪽으로. 카메라 z(8)가 두 줄의 앞면 사이에 있어 두 줄의 앞모습이 함께 보인다
  ],
  shotAt: (t) => (t >= 7.0 ? 2 : t >= 5.6 ? 1 : 0),
  build(S) {
    const LY = makeLayers(S, { TB, TA, GAP, LAY, tabInset: 2, tabMin: 3, window: INK, base: SAND });
    const all = [];
    // 아무 방향으로 눕는 건물 1채. O는 접힌 선 위의 점 [x, z](외곽선의 x = 0인 곳), l은 누운 방향. 외곽선의 x는 l × 위 방향으로 센다
    const standBld = (name, O, l, level, d) => {
      const { w, h } = d, m = 1.3, b = d.base || 0, base = LY.white(name, bldOutline(0, w, h, d.roof));
      const add = (nm, pts, color) => LY.stick(base, nm, pts, color);
      const fx = m, fy = 0.9 + b, fw = w - 2 * m, fh = h - m - fy;
      if (b) add('base', rect(fw, b - 0.3, fx, 0.9), d.baseColor || SAND);
      const wins = grid(fx, fy, fw, fh, d.rows, d.cols, d.ww, d.wh);
      if (d.wall) add('wall', [rect(fw, fh, fx, fy), ...wins], d.wall); else wins.forEach((r, i) => add(`win${i}`, r, INK));
      if (d.roof === 'gable') add('roof', [[m, h + 0.4], [w - m, h + 0.4], [w / 2, h + w * 0.32 - m * 1.2]], d.roofColor || INK);
      if (d.roof === 'parapet') add('roof', rect(w * 0.48 - 2 * m, 2.6, w * 0.26 + m, h - 0.2), d.roofColor || INK);
      LY.tab(`${name}_tab`, O, l, 2, Math.max(3, w - 4));
      const L = { name, level, delay: 0, set: (th) => { const c = Math.cos(rad(th)); base.set(hinge(V(O[0], 0.65 + level * LAY * c * c, O[1]), l, th)); return th; } };
      all.push(L); return L;
    };

    // ---------------- 뒷줄: s7의 가운데 줄 9채(접힌 선 z -20～-14)
    const Z0 = -20, zoff = [0, 5, 1.5, 6, 0, 4.5, 2, 6, 1];
    const defs = [
      { w: 26, h: 20, roof: 'gable', wall: OCHRE, rows: 1, cols: 2, ww: 5, wh: 7.5 },
      { w: 30, h: 34, roof: 'parapet', rows: 2, cols: 3, ww: 4.6, wh: 7, base: 4.2 },
      { w: 22, h: 26, roof: 'gable', wall: BRICK, rows: 2, cols: 2, ww: 4.4, wh: 5.6 },
      { w: 38, h: 52, roof: 'pent', wall: BLUE, rows: 4, cols: 4, ww: 4.4, wh: 6.6, base: 4.6, roofColor: SAND },
      { w: 26, h: 30, roof: 'parapet', wall: SAND, rows: 2, cols: 2, ww: 6, wh: 7 },
      { w: 34, h: 64, roof: 'pent', rows: 6, cols: 4, ww: 4, wh: 5.4, base: 5.2, baseColor: BRICK },
      { w: 24, h: 22, roof: 'gable', wall: TEAL, rows: 1, cols: 2, ww: 5, wh: 8.5 },
      { w: 36, h: 44, roof: 'parapet', wall: BRICK, rows: 3, cols: 4, ww: 4.2, wh: 7, base: 4.4 },
      { w: 30, h: 36, roof: 'flat', wall: TEAL, rows: 3, cols: 3, ww: 4.8, wh: 5.6, base: 4 },
    ];
    const front_ = (i) => i % 2 === 1, OV = 1.5;
    let x = -130; const back = [];
    defs.forEach((d, i) => { const L = LY.building(`b${i + 1}`, Z0 + zoff[i], front_(i) ? 2 : 1, Object.assign({ x }, d)); all.push(L); back.push(L); x += d.w - (front_(i) ? OV : 0); });
    back.forEach((L, i) => { L.delay = i * 2; });

    // ---------------- 앞줄: 낮은 건물 9채(접힌 선 z 30). 앞모습이 -z를 보고 +z로 눕는다. l = +z이면 외곽선의 x는 -x 쪽으로 센다
    const fdefs = [
      { w: 30, h: 16, roof: 'gable', wall: TEAL, rows: 1, cols: 2, ww: 5, wh: 6 },
      { w: 26, h: 20, roof: 'parapet', rows: 1, cols: 2, ww: 5, wh: 7, base: 3.6 },
      { w: 32, h: 14, roof: 'flat', wall: OCHRE, rows: 1, cols: 3, ww: 4.6, wh: 5.6 },
      { w: 24, h: 22, roof: 'gable', wall: BRICK, rows: 2, cols: 2, ww: 4.2, wh: 5 },
      { w: 30, h: 18, roof: 'parapet', wall: SAND, rows: 1, cols: 3, ww: 4.8, wh: 6.4 },
      { w: 28, h: 15, roof: 'gable', wall: BLUE, rows: 1, cols: 2, ww: 5, wh: 5.4 },
      { w: 34, h: 20, roof: 'flat', rows: 2, cols: 3, ww: 4.6, wh: 5, base: 3.4, baseColor: BRICK },
      { w: 26, h: 17, roof: 'gable', wall: OCHRE, rows: 1, cols: 2, ww: 4.6, wh: 6 },
      { w: 26, h: 21, roof: 'parapet', wall: TEAL, rows: 2, cols: 2, ww: 4.4, wh: 5 },
    ];
    let fx0 = -129.6;
    fdefs.forEach((d, i) => { const L = standBld(`f${i + 1}`, [fx0 + d.w, 30], V(0, 0, 1), 0, d); L.delay = i * 2 + 1; fx0 += d.w + 0.4; });

    // ---------------- 길: 두 줄 사이(z -4～20)
    S.piece({ name: 'road', pts: rect(262, 24, -131, 0), t: 0.4, color: SAND }).set(flat(0, 0.05, 20));

    return (t) => {
      const p = 25 * smooth(seg(t, 0.5, 4.4));
      const a = all.map((L) => +L.set(90 * smooth(seg(p, L.delay, L.delay + 7))).toFixed(1));
      return { up: a.filter((v) => v > 89.9).length, of: a.length };
    };
  },
};
