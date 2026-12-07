// 길가 건물 줄 — 건물이 훨씬 많은 줄(가운데 줄 32채, 뒷줄 6채, 8.5초)
// 실제 장소가 아닌 시험 화면이다. 실제 거리나 건물을 옮기지 않았고 글자와 간판 글씨는 없다. 건물 수가 s7(12채)보다 훨씬 많을 때 조각 수와 찍는 시간이 얼마나 되는지 보려고 만들었다.
//
// s7과 같은 것: 재료, 색종이 6가지, 눕는 방향, 층(뒷줄 0, 가운데 줄의 뒤쪽 건물 1, 앞쪽 건물 2), 겹치는 경계(왼쪽 건물이 앞쪽일 때만 1.5mm 겹친다), 왼쪽부터 1채씩 일어나는 차례.
// s7과 다른 것
//   건물 폭을 12～18mm로 좁히고 창의 칸을 1～2칸으로 줄였다. 건물 8가지를 4번 되풀이해 32채를 놓았다(줄 길이 449.5mm).
//   카드를 460 × 190mm로 늘리고, 줄이 화면 가로를 채우게 카메라를 멀리 두었다(거리 1405mm).
//   카드 전체 화면의 옆으로 돈 각도를 6도에서 11도로 늘려 카메라의 x(약 245mm)가 가장 오른쪽 맞댄 경계보다 오른쪽에 오게 했다(맞댄 경계는 카메라보다 왼쪽에 있을 때 가려진다).
//   다음 건물이 일어나기 시작하는 진행 값의 간격을 2에서 0.75로 줄였다(32채가 같은 시간 안에 일어나게).
//   앞줄은 가로수 6그루와 가로등 3개다. 기둥 2개 위의 가로판은 넣지 않았다.
import { flat, rect, circle, smooth, seg, rad } from '/engine/pm.js';
import { makeLayers, saek } from '/engine/layers.js';

const WHITE = '#ffffff', SKY = '#ffffff';
// 색종이 6가지(색 목록 번호): s7과 같다. 12 탁한갈색, 14 밝은황갈색, 7 청록, 20 밝은회색, 21 검정, 24 금색
const BRICK = saek(12), OCHRE = saek(14), TEAL = saek(7), BLUE = saek(20), INK = saek(21), SAND = saek(16); // 모래 #cdbfa6은 금속이 아니어서 nearSaek(#cdbfa6, { noMetal: true }) → 16(앞 번호 24).
const TB = 0.6, TA = 0.2, GAP = 0.35, LAY = 1.9;
export default {
  title: '색종이 팝업 — 길가 건물 줄 32채(시험 화면)', duration: 8.5,
  stage: { W: 460, D: 190, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330] },
  cameras: [
    { fov: 12, az: 11, el: 24, dist: 1405, target: [0, 14, 30] },   // 카드 전체 화면
    { fov: 22, az: 20, el: 13, dist: 205, target: [-2, 18, 26] },   // 가까운 화면: 가운데 건물 몇 채
  ],
  shotAt: (t) => (t >= 5.6 ? 1 : 0),
  build(S) {
    const LY = makeLayers(S, { TB, TA, GAP, LAY, tabInset: 2, tabMin: 3, window: INK, base: SAND });
    const all = [];
    const bld = (name, zh, level, d) => { const L = LY.building(name, zh, level, d); all.push(L); return L; };
    const front = (name, cx, outline, zh, delay) => { const L = LY.front(name, cx, outline, zh); L.delay = delay; all.push(L); return L; };

    // ---------------- 가운데 줄: 건물 8가지를 4번 되풀이한 32채. 홀수째가 앞쪽
    const Z0 = 8, N = 32;
    const types = [
      { w: 14, h: 18, roof: 'gable', wall: OCHRE, rows: 1, cols: 1, ww: 4, wh: 6 },
      { w: 16, h: 26, roof: 'parapet', rows: 2, cols: 2, ww: 3.4, wh: 5, base: 3 },
      { w: 12, h: 20, roof: 'gable', wall: BRICK, rows: 2, cols: 1, ww: 4, wh: 5 },
      { w: 18, h: 36, roof: 'pent', wall: BLUE, rows: 3, cols: 2, ww: 4, wh: 5.6, base: 3.6, roofColor: SAND },
      { w: 13, h: 22, roof: 'parapet', wall: SAND, rows: 2, cols: 1, ww: 5, wh: 6 },
      { w: 17, h: 42, roof: 'pent', rows: 4, cols: 2, ww: 3.6, wh: 5, base: 4, baseColor: BRICK },
      { w: 12, h: 17, roof: 'gable', wall: TEAL, rows: 1, cols: 1, ww: 4.4, wh: 7 },
      { w: 16, h: 30, roof: 'flat', wall: BRICK, rows: 3, cols: 2, ww: 3.6, wh: 5, base: 3.4 },
    ];
    const front_ = (i) => i % 2 === 1, OV = 1.5;
    const zoff = (i) => (front_(i) ? [5, 6, 4.5, 5.5][(i >> 1) % 4] : [0, 1.5, 2, 1][(i >> 1) % 4]);
    const defs = Array.from({ length: N }, (_, i) => types[i % types.length]);
    const total = defs.reduce((s, d) => s + d.w, 0) - OV * defs.filter((_, i) => front_(i) && i + 1 < N).length;
    let x = -total / 2; const mid = [];
    defs.forEach((d, i) => { mid.push(bld(`b${i + 1}`, Z0 + zoff(i), front_(i) ? 2 : 1, Object.assign({ x }, d))); x += d.w - (front_(i) ? OV : 0); });
    // 일어나는 차례: 왼쪽부터 1채씩, 진행 값 0.75 간격으로
    mid.forEach((L, i) => { L.delay = i * 0.75; });
    // ---------------- 뒷줄: 높은 건물 6채(맨 아래 층). 그 위에 포개진 가운데 줄 건물 가운데 마지막 것보다 진행 값 1 늦게
    const rear = [[-190, 22, 50, 'flat', BLUE], [-112, 20, 56, 'pent', null], [-40, 24, 46, 'parapet', SAND], [32, 22, 54, 'flat', TEAL], [104, 20, 48, 'pent', BLUE], [172, 24, 52, 'parapet', null]]
      .map(([rx, w, h, roof, wall], k) => bld(`r${k + 1}`, -16, 0, Object.assign({ x: rx, w, h, roof, rows: Math.round(h / 7.5), cols: 2, ww: 4, wh: 4.6 }, wall ? { wall } : {}, roof === 'pent' ? { roofColor: OCHRE } : {})));
    for (const R of rear) R.delay = Math.max(...mid.filter((M) => M.x1 > R.x0 && M.x0 < R.x1).map((M) => M.delay)) + 1;
    // ---------------- 앞줄: 길, 가로수 6, 가로등 3
    S.piece({ name: 'road', pts: rect(452, 34, -226, 0), t: 0.4, color: SAND }).set(flat(0, 0.05, 84));
    const treeO = [[-1.6, 0], [1.6, 0], ...Array.from({ length: 25 }, (_, k) => { const a = rad(-78 + 336 * k / 24); return [8.6 * Math.cos(a), 17 + 8.6 * Math.sin(a)]; }), [-1.6, 8.6]];
    [-200, -120, -40, 40, 120, 200].forEach((cx, i) => front(`tree${i}`, cx, treeO, 40, (cx + 230) / 460 * 20).add('trunk', rect(1.8, 8.5, -0.9, 0.9), INK).add('crown', circle(7.3, 28, 0, 17), TEAL));
    const lampO = [[-1.3, 0], [1.3, 0], [1.3, 19], [4.6, 19], [4.6, 23.4], [-4.6, 23.4], [-4.6, 19], [-1.3, 19]];
    [-160, 0, 160].forEach((cx, i) => front(`lamp${i}`, cx, lampO, 40, (cx + 230) / 460 * 20).add('post', rect(1.2, 17.6, -0.6, 0.9), INK).add('head', rect(7.2, 2.6, -3.6, 20), OCHRE));

    return (t) => {
      const p = 32 * smooth(seg(t, 0.5, 4.4));
      const a = all.map((L) => +L.set(90 * smooth(seg(p, L.delay, L.delay + 7))).toFixed(1));
      return { up: a.filter((v) => v > 89.9).length, of: a.length };
    };
  },
};
