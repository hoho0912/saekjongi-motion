// 길이 꺾이는 배치 — 길이 직각으로 꺾여 건물 줄이 두 방향으로 이어진다(8.5초)
// 실제 장소가 아닌 시험 화면이다. 실제 거리나 건물을 옮기지 않았고 글자와 간판 글씨는 없다.
//
// 줄 A: 길 A(x 방향) 뒤의 건물 6채. 앞모습이 +z를 보고 뒤로(-z) 눕는다. s7처럼 앞뒤로 어긋나 있고 왼쪽 건물이 앞쪽인 경계에서만 1.5mm 겹친다. 층 1과 2.
// 줄 B: 모퉁이에서 뒤쪽(-z)으로 길 B를 따라 놓인 건물 5채. 앞모습이 +x(길 B)를 보고 -x로 눕는다. 층 0이고 누우면 줄 A의 오른쪽 건물들 밑에 깔린다.
//   줄 B는 layers.js의 building으로 만들 수 없다(building은 -z로만 눕는다). 이 파일의 standBld가 흰 종이(LY.white), 색종이(LY.stick), 카드에 붙인 부분(LY.tab), 경첩(hinge)으로 만든다.
//   줄 B의 건물은 뒤로 갈수록 접힌 선을 2.5mm씩 길에서 멀리 두고(앞쪽 건물이 늘 길 쪽), 건물 사이를 0.3mm 띄웠다. 카메라가 +x, +z 쪽 멀리 있어서 앞쪽 건물의 끝이 뒤 건물과의 사이를 가린다.
//   모퉁이: 줄 A의 마지막 건물(b6)이 줄 B의 접힌 선(x 60)보다 2mm 더 나가 모퉁이의 틈을 가린다. 줄 B의 첫 건물(c1)은 b6의 접힌 선(z 38.5)보다 0.5mm 뒤에서 시작한다.
// 차례: 줄 A가 왼쪽부터 1채씩(진행 값 2 간격) 일어나고, 모퉁이를 돌아 줄 B가 앞에서 뒤로 1채씩 일어난다. 줄 B는 그 위에 포개진 줄 A 건물보다 늦게 일어나야 한다.
//   줄 B의 첫 건물은 줄 A의 마지막 건물이 다 일어난 뒤에 일어나기 시작한다.
import { flat, rect, smooth, seg, rad, V, hinge } from '/engine/pm.js';
import { makeLayers, saek, bldOutline, grid } from '/engine/layers.js';

const WHITE = '#ffffff', SKY = '#ffffff';
// 색종이 6가지(색 목록 번호): s7과 같다. 12 탁한갈색, 14 밝은황갈색, 7 청록, 20 밝은회색, 21 검정, 24 금색
const BRICK = saek(12), OCHRE = saek(14), TEAL = saek(7), BLUE = saek(20), INK = saek(21), SAND = saek(16); // 모래 #cdbfa6은 금속이 아니어서 nearSaek(#cdbfa6, { noMetal: true }) → 16(앞 번호 24).
const TB = 0.6, TA = 0.2, GAP = 0.35, LAY = 1.9;
export default {
  title: '색종이 팝업 — 꺾이는 길의 건물 줄(시험 화면)', duration: 8.5,
  stage: { W: 201, D: 165.5, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330] },
  cameras: [
    { fov: 14, az: 35, el: 30, dist: 600, target: [4, -6, 10] },    // 카드 전체 화면. 첫째 일에서 거리 900 → 660, 둘째 일에서 카드를 줄인 뒤 600으로 당겼다. 카드 네 모서리가 화면 안에 드는 거리와 보는 점을 엔진 투영으로 골랐다
    { fov: 24, az: 40, el: 14, dist: 230, target: [51.5, 20, 36.25] },   // 가까운 화면: 모퉁이(보는 점은 배치를 옮긴 만큼 옮겼다)
  ],
  shotAt: (t) => (t >= 5.6 ? 1 : 0),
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
      if (d.roof === 'pent') add('roof', rect(w * 0.38 - 2 * m, 5.6, w * 0.44 + m, h + 0.6), d.roofColor || INK);
      LY.tab(`${name}_tab`, O, l, 2, Math.max(3, w - 4));
      const L = { name, level, delay: 0, set: (th) => { const c = Math.cos(rad(th)); base.set(hinge(V(O[0], 0.65 + level * LAY * c * c, O[1]), l, th)); return th; } };
      all.push(L); return L;
    };

    // 배치를 옮기는 값(둘째 일): 아래 좌표는 옮기기 전의 값이고, 놓을 때 OX, OZ를 더한다. 카드는 원점 가운데에 놓이므로, 카드 여백을 줄이려고
    // 건물과 길이 차지하는 범위(x -109～86, z -94～65.5)의 가운데가 원점에 오게 옮기고 카드를 그 범위보다 3mm씩만 크게 했다(카드 226 × 190 → 201 × 165.5).
    // 길 A와 길 B의 폭도 26mm에서 16mm로 줄였다. 두 줄 사이의 관계(b6이 줄 B의 접힌 선보다 2mm 더 나감, c1이 b6의 접힌 선보다 0.5mm 뒤)는 그대로다.
    const OX = 11.5, OZ = 14.25, RW = 16;
    // ---------------- 줄 A: 건물 6채(옮기기 전 x -107～62). 홀수째가 앞쪽
    const Z0 = 34, zoff = [0, 5, 1.5, 6, 0, 4.5];
    const adefs = [
      { w: 26, h: 20, roof: 'gable', wall: OCHRE, rows: 1, cols: 2, ww: 5, wh: 7.5 },
      { w: 30, h: 34, roof: 'parapet', rows: 2, cols: 3, ww: 4.6, wh: 7, base: 4.2 },
      { w: 22, h: 26, roof: 'gable', wall: BRICK, rows: 2, cols: 2, ww: 4.4, wh: 5.6 },
      { w: 38, h: 46, roof: 'pent', wall: BLUE, rows: 4, cols: 4, ww: 4.4, wh: 6.6, base: 4.6, roofColor: SAND },
      { w: 26, h: 26, roof: 'parapet', wall: SAND, rows: 2, cols: 2, ww: 6, wh: 7 },
      { w: 30, h: 36, roof: 'flat', wall: TEAL, rows: 3, cols: 3, ww: 4.8, wh: 5.6, base: 4 },
    ];
    const front_ = (i) => i % 2 === 1, OV = 1.5;
    let x = -107 + OX; const A = [];
    adefs.forEach((d, i) => { const L = LY.building(`b${i + 1}`, Z0 + zoff[i] + OZ, front_(i) ? 2 : 1, Object.assign({ x }, d)); L.delay = i * 2; all.push(L); A.push(L); x += d.w - (front_(i) ? OV : 0); });

    // ---------------- 줄 B: 건물 5채. 접힌 선 x = 60, 57.5, 55, 52.5, 50. 앞모습이 +x를 보고 -x로 눕는다(l = -x이면 외곽선의 x는 -z 쪽으로 센다)
    const bdefs = [
      { w: 26, h: 28, roof: 'parapet', wall: BRICK, rows: 2, cols: 2, ww: 5, wh: 7, base: 3.6 },
      { w: 22, h: 22, roof: 'gable', wall: OCHRE, rows: 2, cols: 2, ww: 4.2, wh: 5 },
      { w: 30, h: 40, roof: 'pent', rows: 4, cols: 3, ww: 4.4, wh: 5.6, base: 4, baseColor: BRICK },
      { w: 24, h: 26, roof: 'flat', wall: TEAL, rows: 2, cols: 2, ww: 5, wh: 6.4 },
      { w: 28, h: 34, roof: 'parapet', wall: BLUE, rows: 3, cols: 3, ww: 4.4, wh: 5.8, base: 4 },
    ];
    let zc = 38; const B = [];
    bdefs.forEach((d, k) => { const L = standBld(`c${k + 1}`, [60 - 2.5 * k + OX, zc + OZ], V(-1, 0, 0), 0, d); B.push(L); zc -= d.w + 0.3; });
    // 줄 B는 줄 A의 마지막 건물(b6)이 다 일어난 뒤(진행 값 7 뒤)에 시작해 2 간격으로. b6이 줄 B의 접힌 선보다 2mm 더 나가 있어서, b6이 다 일어나기 전에 c1이 일어나면 둘이 겹친다
    // (처음에 진행 값 3 뒤로 두었을 때 74번 프레임부터 7장에서 b6과 c1이 겹쳤다)
    B.forEach((L, k) => { L.delay = A[A.length - 1].delay + 7 + 2 * k; });

    // ---------------- 길 A(옮기기 전 x -109～86, z 49.5～65.5)와 길 B(x 70～86, z 49.2～-94). 폭 16mm
    S.piece({ name: 'roadA', pts: rect(195, RW, -109 + OX, 0), t: 0.4, color: SAND }).set(flat(0, 0.05, 49.5 + RW + OZ));
    S.piece({ name: 'roadB', pts: rect(RW, 143.2, 70 + OX, 0), t: 0.4, color: SAND }).set(flat(0, 0.05, 49.2 + OZ));

    const PEND = Math.max(...all.map((L) => L.delay)) + 7; // 진행 값의 끝: 마지막 종이가 다 일어나는 값
    return (t) => {
      const p = PEND * smooth(seg(t, 0.5, 4.4));
      const a = all.map((L) => +L.set(90 * smooth(seg(p, L.delay, L.delay + 7))).toFixed(1));
      return { up: a.filter((v) => v > 89.9).length, of: a.length };
    };
  },
};
