// 장치 묶음 표본 — 길가의 건물 종이들이 차례로 일어난 뒤, 축에 꽂힌 팔 돌리기로 미끄러지는 종이가 길을 지나간다(9초) 고침
// 묶은 장치 2가지: 접혀 있다가 일어나기(건물 종이, 가로수, 미끄러지는 종이)와 축에 꽂힌 팔 돌리기(미끄러지는 종이가 미끄러진다).
// 화면은 s7_layers_street.js와 같다. 건물 종이는 띠 없이 저절로 일어나고, 카드 오른쪽 가장자리에 미끄러지는 종이를 움직이는 띠 1개가 있다.
// 띠와 미끄러지는 종이는 지렛대로 이어져 있다: 카드 앞쪽의 축에 흰 지렛대 1개가 꽂혀 있고, 띠 위의 핀이 지렛대의 짧은 쪽 홈을, 미끄러지는 종이의 받침 밑의 핀이 긴 쪽 홈을 지난다.
// 띠가 나오면 지렛대가 돌고, 미끄러지는 종이는 띠의 핀이 움직인 거리의 D2/D1배를 움직인다(4.5배, 80mm).
// 미끄러지는 종이는 창 4개를 뚫은 붉은 색종이와 황토색 띠를 붙인 네모 종이이고 탈것을 그린 것이 아니다.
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
// 지렛대를 빼고 길을 따라 지나는 띠가 미끄러지는 종이의 받침을 바로 당긴다(지시의 길 (다)). 미끄러지는 종이는 0.4.0처럼 120mm(x -86 → 34)를 간다.
//   고른 까닭: 앞 회차(dev_work)는 축이 카드 안에 있으면 120mm에 60mm 넘는 지렛대가 앞줄의 가로등, 가로수, 가로판을 지나 겹쳤다.
//   (가) 앞줄을 지렛대가 지나지 않는 곳으로 옮기려면 지렛대가 쓸고 가는 곳(x -96～44, z 22～62)에 있는 가로등 1, 가로수 2, 가로판을 모두 오른쪽 끝으로 몰아야 해서 길의 모습이 바뀐다.
//   (나) 지렛대 2개를 이으면 축, 홈, 핀이 2벌 늘어 앞줄 앞의 좁은 곳(z 66～84)에 들어가지 않는다.
//   (다)는 앞줄과 건물을 그대로 두고 띠와 받침만 바꾼다. 대신 띠가 120mm 나오므로 카드 전체 화면을 넓혔다(화각 12.8 → 17.6, 보는 점 x 11 → 62).
//   띠는 길 앞(z 92～102, 길은 z 50～84)을 지나고, 받침은 z 66～102로 늘려 길과 띠 위(높이 0.75mm)를 덮는다. 띠 끝의 핀이 받침의 구멍을 지나 받침을 당긴다.
// 값: 띠의 z 97·폭 10mm, 받침 34 × 36mm·높이 0.75mm·두께 0.6mm, 핀 반지름 1.2(구멍 1.4), 미끄러지는 종이의 접힌 선 높이 1.45mm(누웠을 때 + 1.3 × cos²),
//   카드 전체 화면 화각 17.6·보는 점 [62, 20, 38].
import { V, hinge, flat, rect, circle, smooth, seg, rad } from '/engine/pm.js';
import { makeLayers, saek } from '/engine/layers.js';

const WHITE = '#ffffff', TABW = '#ffffff', SKY = '#ffffff';
// 색종이 6가지(색 목록 번호): 12 탁한갈색(벽돌), 14 밝은황갈색(황토), 7 청록, 20 밝은회색(회청), 21 검정(창과 지붕), 24 금색(돌과 길).
const BRICK = saek(12), OCHRE = saek(14), TEAL = saek(7), BLUE = saek(20), INK = saek(21), SAND = saek(16); // 모래 #cdbfa6은 금속이 아니어서 nearSaek(#cdbfa6, { noMetal: true }) → 16 밝은회분홍(앞 번호 24 금색).
const TB = 0.6, TA = 0.2, GAP = 0.35, LAY = 1.9;
export default {
  title: '장치 묶음 — 건물 종이가 일어난 뒤 미끄러지는 종이가 지나간다(시험 화면)', duration: 9,
  stage: { W: 268, D: 220, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330] },
  cameras: [
    { fov: 17.6, az: 6, el: 24, dist: 812, target: [62, 20, 38] },  // 카드 전체 화면. 120mm 나온 띠 끝(x 258)까지 화면 안에 들어오게 바꿨다(dev_work2)
    { fov: 22, az: 20, el: 13, dist: 215, target: [18, 20, 34] },   // 가까운 화면: 미끄러지는 종이와 그 뒤의 건물
  ],
  shotAt: (t) => (t >= 7.5 ? 1 : 0),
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

    // 미끄러지는 종이 1장: 앞으로 눕는다. 색종이는 뒷면에 붙는다
    const slider = LY.white('slider', rect(34, 13, -17, 0));
    LY.stick(slider, 'body', [rect(31.4, 6.2, -15.7, 5.4), ...[-13.5, -6.5, 0.5, 7.5].map((x) => rect(5, 3.4, x, 6.8))], BRICK, { back: true });
    LY.stick(slider, 'skirt', rect(31.4, 2.8, -15.7, 1.4), OCHRE, { back: true });
    // 받침: 미끄러지는 종이가 z 74에서 접혀 붙어 있다. 길(z 50～84)과 띠(z 92～102) 위를 덮고, 띠 끝의 핀이 지나는 구멍이 z 97에 있다
    const XT0 = -86, XT1 = 34, ZB = 102, ZP = 97, ZH = 74;
    const sled = LY.white('slider_sled', [rect(34, 36, -17, 0), circle(1.4, 16, 0, ZB - ZP)]);
    const pin = S.piece({ name: 'strip2_pin', pts: circle(1.2, 16), t: 0.75, color: INK });
    const pinHead = S.piece({ name: 'strip2_pinhead', pts: circle(2.4, 24), t: 0.4, color: INK });
    const st2 = S.strip({ name: 'strip2', edge: 'right', at: ZP, len: S.W / 2 - (XT0 - 5), rest: 4, width: 10, color: WHITE, ink: OCHRE });
    return (t) => {
      const p = 25 * smooth(seg(t, 0.5, 4.4));
      const a = all.map((L) => +L.set(90 * smooth(seg(p, L.delay, L.delay + 7))).toFixed(1));
      // 미끄러지는 종이: 4.2초부터 일어나고, 4.9초부터 7.0초까지 띠가 120mm 나오는 동안 오른쪽으로 미끄러진다
      const thS = 90 * smooth(seg(t, 4.2, 4.9)), k = smooth(seg(t, 4.9, 7.0)), c = Math.cos(rad(thS));
      const pull = (XT1 - XT0) * k, xp = XT0 + pull, xt = xp; // 띠의 핀과 받침의 구멍은 같은 x에 있다(핀이 받침을 바로 당긴다)
      st2.set(pull);
      pin.set(flat(xp, 0.65, ZP)); pinHead.set(flat(xp, 1.4, ZP));
      sled.set(flat(xt, 0.75, ZB));
      slider.set(hinge(V(xt, 1.45 + 1.3 * c * c, ZH), V(0, 0, 1), thS));
      return { up: a.filter((v) => v > 89.9).length, of: a.length, slider: +thS.toFixed(1), pull2: +pull.toFixed(2), sliderX: +xt.toFixed(2),
        pinGap: +Math.abs(xp - xt).toFixed(4), stripEndX: +(S.W / 2 + 4 + pull).toFixed(2) };
    };
  },
};
