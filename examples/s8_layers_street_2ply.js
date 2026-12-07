// 길가 건물 줄 표본에 색종이 2장 겹쳐 붙인 것 — 이름 없는 근현대 가로 1곳(8.5초)
// s7_layers_street.js와 같은 화면에, 건물 4채의 벽 조각 위에 색종이를 한 장 더 올렸다(간판 띠 3개, 창틀 4개).
// 간판 띠 2개는 왼쪽 위 귀퉁이를 접었다(접힌 세모는 3장째).
// 식의 값보다 크면 누운 종이 사이가 더 벌어질 뿐이다.
// 실제 장소가 아닌 시험 화면이다. 실제 거리나 건물을 옮기지 않았고 글자와 간판 글씨는 없다. 색종이를 붙인 종이로 길가 건물 줄이 어떻게 보이는지를 보려고 만들었다.
//
// 재료는 s6과 같다: 흰 카드, 밝은 바탕, 건물 앞모습을 오린 납작한 종이, 흰 종이에서 띄워 붙인 색종이, 카드에 붙인 부분과 접힌 선.
// 깊이 3줄
//   뒷줄   : 건물 사이로 윗부분만 보이는 높은 건물 3채
//   가운데 : 길가의 건물 9채. 저마다 따로 오린 종이이고 높이, 폭, 지붕, 창의 줄 수가 다르다. 앞뒤로 3～6mm 어긋나 있고, 왼쪽 건물이 앞쪽인 경계에서만 1.5mm 겹친다(왼쪽이 뒤쪽이면 맞대기만 한다)
//   앞줄   : 길(카드에 붙은 납작한 조각), 가로수 4그루, 가로등 2개, 기둥 2개 위의 가로판 1개
// 움직임: 누운 종이들이 길의 왼쪽 끝에서 오른쪽 끝으로 1채씩 차례로 일어난다. 띠는 없다(건물 장면은 종이가 저절로 일어난다). 옛 건물이 지금 건물로 바뀌는 장면, 원판, 덮개는 없다.
// 눕는 방향과 차례
//   뒷줄과 가운데 줄은 뒤로 눕는다. 누웠을 때 뒷줄이 맨 아래, 가운데 줄의 뒤쪽 건물이 그 위, 앞쪽 건물이 맨 위다(한 층 1.9mm).
//   위에 포개진 종이가 먼저 일어나야 한다. 뒤쪽 건물 위에 포개지는 것은 왼쪽 옆의 앞쪽 건물 하나뿐이어서 가운데 줄은 왼쪽부터 1채씩 일어나고, 뒷줄 건물은 그 위에 포개진 가운데 줄 건물이 모두 일어나기 시작한 뒤에 일어난다.
//   앞줄은 앞으로(길 위로) 눕는다. 가운데 줄이 눕는 곳과 겹치지 않는다. 색종이는 뒷면에 붙어 있어 누운 동안은 흰 바탕만 보인다.
import { flat, rect, circle, smooth, seg, rad } from '/engine/pm.js';
import { makeLayers, saek } from '/engine/layers.js';

const WHITE = '#ffffff', TABW = '#ffffff', SKY = '#ffffff';
// 색종이 6가지(색 목록 번호): 12 탁한갈색(벽돌), 14 밝은황갈색(황토), 7 청록, 20 밝은회색(회청), 21 검정(창과 지붕), 24 금색(돌과 길).
const BRICK = saek(12), OCHRE = saek(14), TEAL = saek(7), BLUE = saek(20), INK = saek(21), SAND = saek(16); // 모래 #cdbfa6은 금속이 아니어서 nearSaek(#cdbfa6, { noMetal: true }) → 16 밝은회분홍(앞 번호 24 금색).
const TB = 0.6, TA = 0.2, GAP = 0.35, LAY = 2.8; // 한 층 높이는 0.5.2 값을 그대로 둔다(식의 값은 접힌 귀퉁이까지 3장 1.9mm)
export default {
  title: '색종이 팝업 — 길가 건물 줄, 색종이 2장 겹쳐 붙이기(시험 화면)', duration: 8.5,
  stage: { W: 268, D: 220, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330] },
  cameras: [
    { fov: 12, az: 6, el: 24, dist: 812, target: [0, 20, 38] },     // 카드 전체 화면
    { fov: 22, az: 20, el: 13, dist: 205, target: [-2, 24, 26] },   // 가까운 화면: 가운데 건물 3～4채
  ],
  shotAt: (t) => (t >= 5.6 ? 1 : 0),
  build(S) {
    // 종이와 카드에 붙인 부분과 색종이, 건물 1채를 값 1줄에서 만드는 것은 engine/layers.js가 한다
    const LY = makeLayers(S, { TB, TA, GAP, LAY, tabInset: 2, tabMin: 3, window: INK, base: SAND });
    const all = []; // 종이마다 delay(진행 값 p가 얼마일 때 일어나기 시작하는가)를 준다
    const bld = (name, zh, level, d) => { const L = LY.building(name, zh, level, d); all.push(L); return L; };
    const front = (name, cx, outline, zh, delay) => { const L = LY.front(name, cx, outline, zh); L.delay = delay; all.push(L); return L; };

    // ---------------- 가운데 줄: 건물 9채. 홀수째(1, 3, 5, 7)가 앞쪽
    const Z0 = 8, zoff = [0, 5, 1.5, 6, 0, 4.5, 2, 6, 1];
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
    // 옆 건물과 겹치는 경계: 왼쪽 건물이 앞쪽일 때만 1.5mm 겹치고, 왼쪽 건물이 뒤쪽이면 맞대기만 한다.
    // 그러면 어느 건물이든 그 위에 포개지는 건물은 왼쪽 옆 건물 하나뿐이어서, 왼쪽부터 1채씩 일어날 수 있다.
    // 맞대기만 한 경계는 카메라보다 왼쪽에 있으면 원근으로 앞쪽 건물이 뒤쪽 건물의 가장자리를 가린다.
    const front_ = (i) => i % 2 === 1, OV = 1.5;
    let x = -130; const mid = [];
    defs.forEach((d, i) => { mid.push(bld(`b${i + 1}`, Z0 + zoff[i], front_(i) ? 2 : 1, Object.assign({ x }, d))); x += d.w - (front_(i) ? OV : 0); });
    // 색종이 2장 겹쳐 붙이기: 벽 조각 위에 한 장 더 올린다(add의 넷째 인자 2)
    // 접힌 귀퉁이(fold): 간판 띠의 한 귀퉁이를 접어 넘겨 단면 색종이의 흰 뒷면이 보이게 한다. 접힌 세모는 한 장 더 위(3장째)에 놓인다
    { const [fx, fy, fw] = mid[3].wallBox; mid[3].fold('sign', [fx + 2, fy + 0.4, fw - 4, 3.0], OCHRE, 'tl', 2.4, 2); }
    { const [fx, fy, fw] = mid[7].wallBox; mid[7].fold('sign', [fx + 3, fy + 0.5, fw - 6, 3.0], OCHRE, 'tl', 2.2, 2); }
    { const [fx, fy, fw] = mid[8].wallBox; mid[8].add('sign', rect(fw - 4, 2.4, fx + 2, fy + 0.4), BRICK, 2); }
    mid[2].windows.forEach((w, i) => { const [x0, y0] = w[0], [x1, y1] = w[2]; mid[2].add(`frame${i}`, [rect(x1 - x0 + 1.8, y1 - y0 + 1.8, x0 - 0.9, y0 - 0.9), w], WHITE, 2); });
    // 일어나는 차례: 왼쪽부터 1채씩, 진행 값 2 간격으로
    mid.forEach((L, i) => { L.delay = i * 2; });
    // ---------------- 뒷줄: 높은 건물 3채(맨 아래 층). 그 앞에 포개진 가운데 줄 건물이 모두 일어나기 시작한 뒤에 일어난다
    const rear = [
      bld('r1', -18, 0, { x: -98, w: 34, h: 76, roof: 'flat', wall: BLUE, rows: 7, cols: 4, ww: 3.8, wh: 5.6 }),
      bld('r2', -18, 0, { x: -12, w: 30, h: 82, roof: 'pent', rows: 8, cols: 3, ww: 4.2, wh: 5.4, roofColor: OCHRE }),
      bld('r3', -18, 0, { x: 76, w: 36, h: 70, roof: 'parapet', wall: SAND, rows: 6, cols: 4, ww: 4, wh: 5.8 }),
    ];
    // 뒷줄 건물은 그 위에 포개진 가운데 줄 건물 가운데 마지막 것보다 진행 값 1만큼 늦게 일어난다(가운데 줄과 시작이 겹치지 않는다)
    for (const R of rear) R.delay = Math.max(...mid.filter((M) => M.x1 > R.x0 && M.x0 < R.x1).map((M) => M.delay)) + 1;
    // ---------------- 앞줄: 길, 가로수 4, 가로등 2, 기둥 2개 위의 가로판 1
    S.piece({ name: 'road', pts: rect(242, 34, -121, 0), t: 0.4, color: SAND }).set(flat(0, 0.05, 84));
    const treeO = [[-1.6, 0], [1.6, 0], ...Array.from({ length: 25 }, (_, k) => { const a = rad(-78 + 336 * k / 24); return [8.6 * Math.cos(a), 17 + 8.6 * Math.sin(a)]; }), [-1.6, 8.6]];
    [-112, -52, 34, 104].forEach((cx, i) => front(`tree${i}`, cx, treeO, 40, (cx + 140) / 280 * 13).add('trunk', rect(1.8, 8.5, -0.9, 0.9), INK).add('crown', circle(7.3, 28, 0, 17), TEAL));
    const lampO = [[-1.3, 0], [1.3, 0], [1.3, 19], [4.6, 19], [4.6, 23.4], [-4.6, 23.4], [-4.6, 19], [-1.3, 19]];
    [-82, 70].forEach((cx, i) => front(`lamp${i}`, cx, lampO, 40, (cx + 140) / 280 * 13).add('post', rect(1.2, 17.6, -0.6, 0.9), INK).add('head', rect(7.2, 2.6, -3.6, 20), OCHRE));
    const boardO = [[-13, 0], [-10.4, 0], [-10.4, 11], [10.4, 11], [10.4, 0], [13, 0], [13, 11], [15, 11], [15, 15.4], [-15, 15.4], [-15, 11], [-13, 11]];
    front('board', -8, boardO, 40, 132 / 280 * 13).add('roof', rect(27.6, 2.6, -13.8, 12), BRICK).add('postL', rect(1.2, 9.8, -12.3, 0.9), INK).add('postR', rect(1.2, 9.8, 11.1, 0.9), INK);

    return (t) => {
      const p = 25 * smooth(seg(t, 0.5, 4.4));
      const a = all.map((L) => +L.set(90 * smooth(seg(p, L.delay, L.delay + 7))).toFixed(1));
      return { up: a.filter((v) => v > 89.9).length, of: a.length };
    };
  },
};
