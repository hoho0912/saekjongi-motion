// 장치 묶음 표본 — 건물이 바뀌고 땅이 바뀐다(9초)
// 묶은 장치 2가지: 접혀 있다가 일어나기(옛 건물 종이가 눕고 지금 건물 종이가 일어난다) → 덮개 넘기기(건물 앞 땅을 덮은 종이가 넘어간다).
// 실제 장소가 아닌 시험 화면이다. 실제 건물이나 터를 옮기지 않았고 글자는 없다. 묶음이 어떻게 보이는지를 보려고 만들었다.
//
// 배치: 옛 건물이 지금 건물로 바뀌는 장면(s5_layers_heungnyemun.js의 방식). 건물마다 종이 2장(앞 종이와 뒤 종이).
//   s5와 달리 지금 건물을 앞에, 옛 건물을 뒤에 두었다. 건물 앞 땅에 덮개를 두려면 지금 건물 앞이 비어 있어야 해서다.
//   옛 건물은 누우면 그 뒤 카드(z −113mm까지)를 덮고, 지금 건물은 누운 동안 그 앞(z −52～0mm)에 놓인다. 두 곳은 겹치지 않는다.
// 움직임
//   ① 옛 건물: 뒤 종이부터 눕는다(누우면 앞 종이가 그 위에 포개진다). 지금 건물: 앞 종이부터 일어난다(누웠을 때 앞 종이가 위에 있다). 띠는 없다.
//   ② 덮개 넘기기: ①이 멈춘 뒤 카드 앞 가장자리의 띠가 나오면, 띠 끝의 받침에서 잇는 조각(흰 종이 막대)이 덮개 옆의 귀를 당겨
//      덮개가 앞으로 넘어가고(0도에서 176도까지), 그 밑의 마당(밝은회분홍 색종이와 밝은회색 길)이 드러난다(devices/m09_flaps.js의 덮개 1장과 같은 짜임).
//      덮개의 각도는 막대 길이가 그대로인 각도다(reach). 상태 값 rod에 막대 길이를 프레임마다 돌려준다.
// 한 컷의 정보: 그 터가 바뀐 것(건물과 그 앞 땅). 연도나 이름은 없다.
//
// 값(값 파일에 없는 것)
//   카드 250 × 240mm(옛 건물과 지금 건물의 뒤 종이를 카드 가로에 가깝게 236, 230mm로 넓혀 화면 가로의 70% 이상을 차지하게 했다). 옛 건물의 접힌 선 z −64(앞 종이)와 −76(뒤 종이), 지금 건물 −12(뒤 종이)와 0(앞 종이).
//   건물 4장의 폭, 높이, 지붕, 창의 줄과 칸(아래 building 값). 색은 PAL의 색만 쓴다.
//   마당과 덮개: 접힌 선 z 54, 폭 112, 깊이 40, 왼쪽 끝 x −56. 귀와 막대와 받침은 m09와 같다(귀 x 112～117 y 8～15, 막대 30, 받침 위 점 2.8). 넘어가는 끝 각도는 176도(m09는 178도).
//   시각: 건물이 바뀌는 구간 0.5～3.8초, 띠가 나오는 구간 4.4～6.4초, 가까운 화면 7.0초부터. 카메라 2개의 값.
import { V, X, hinge, flat, rect, smooth, seg } from '/engine/pm.js';
import { makeLayers, PAL, reach, at } from '/engine/layers.js';

const { WHITE, SKY, BRICK, OCHRE, TEAL, BLUE, INK, SAND } = PAL; // 색종이 색: 12 탁한갈색, 14 밝은황갈색, 7 청록, 20 밝은회색, 21 검정, 16 밝은회분홍(금속이 아닌 곳)
const ZH = 54, CW = 112, CD = 40, FX0 = -56, END = 176, A = 8, ROD = 30, PIN = 2.8; // 덮개. END: 178이면 귀 끝이 가장 멀리 가는 각도(약 177도)를 넘어 막대 길이가 맞는 각도가 2개가 되고, 첫 찍기에서 마지막 프레임에 172.8도에서 178도로 건너뛰었다. 176으로 줄였다
export default {
  title: '장치 묶음 — 건물이 바뀌고 땅이 바뀐다(시험 화면)', duration: 9,
  stage: { W: 250, D: 240, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330] },
  cameras: [
    { fov: 9.6, az: 4, el: 26, dist: 1000, target: [2, 10, 22] },  // 카드 전체 화면. 카드 앞 가장자리와 띠 끝이 화면 안에 들고 건물이 화면 가로의 70% 이상이 되게 멀리서 좁은 화각으로 찍는다
    { fov: 22, az: 18, el: 24, dist: 250, target: [2, 14, 20] },  // 가까운 화면: 지금 건물과 드러난 마당
  ],
  shotAt: (t) => (t >= 7.0 ? 1 : 0),
  build(S) {
    const LY = makeLayers(S, { window: INK, base: SAND });
    // ---------------- 옛 건물(뒤): 뒤 종이가 층 0, 앞 종이가 층 1
    const oldBody = LY.building('old_body', -76, 0, { x: -118, w: 236, h: 30, roof: 'parapet', wall: BRICK, rows: 2, cols: 16, ww: 5, wh: 6.5, base: 3.6 });
    const oldFront = LY.building('old_front', -64, 1, { x: -22, w: 44, h: 20, roof: 'gable', wall: OCHRE, rows: 1, cols: 2, ww: 5.4, wh: 7 });
    // ---------------- 지금 건물(앞): 뒤 종이가 층 0, 앞 종이가 층 1. 누운 뒤 종이의 끝(z −52)은 옛 건물 앞 종이의 카드에 붙인 부분(z −64～−56)에 닿지 않는다
    const newBody = LY.building('new_body', -12, 0, { x: -115, w: 230, h: 40, roof: 'flat', wall: BLUE, rows: 4, cols: 20, ww: 4.2, wh: 5.4, base: 4 });
    const newFront = LY.building('new_front', 0, 1, { x: -30, w: 60, h: 14, roof: 'flat', wall: TEAL, rows: 1, cols: 5, ww: 6, wh: 6 });

    // ---------------- 마당: 카드에 눕힌 흰 종이에 밝은회분홍 색종이를 붙이고, 가운데 길(밝은회색)을 그 위에 한 장 더 붙였다
    const yard = LY.white('yard', rect(CW, CD));
    LY.stick(yard, 'stone', rect(CW - 5, CD - 5, 2.5, 2.5), SAND);
    LY.stick(yard, 'path', rect(18, CD - 9, CW / 2 - 9, 4.5), BLUE, { ply: 2 });
    yard.set(flat(FX0, 0.05, ZH));
    // ---------------- 덮개: 로컬 x가 접힌 선(+x), 로컬 y가 접힌 선에서 덮개 끝(누웠을 때 −z). 귀는 x CW～CW+5, y A～A+7. 위에 밝은황갈색 색종이(옛 땅)
    const cover = LY.white('cover', [[0, 0], [CW, 0], [CW, A], [CW + 5, A], [CW + 5, A + 7], [CW, A + 7], [CW, CD], [0, CD]]);
    LY.stick(cover, 'old_ground', rect(CW - 5, CD - 5, 2.5, 2.5), OCHRE);
    const MF = (th) => hinge(V(FX0, 2.0, ZH), V(0, 0, -1), th), P = (th) => at(MF(th), [CW + 3, A + 7, 0.75]); // 귀의 접힌 선에서 먼 쪽 끝
    const zOf = (Q) => Q.z + Math.sqrt(ROD * ROD - (PIN - Q.y) ** 2), Z0 = zOf(P(0)), Z1 = zOf(P(END)), TRAVEL = Z1 - Z0;
    const LX = FX0 + CW + 3;
    const blk = S.piece({ name: 'cover_pin', pts: rect(3.6, 4), t: 2.0, color: WHITE });
    const rd = LY.rod('cover_rod', ROD, 2.4);
    const st = S.strip({ name: 'cover_strip', edge: 'front', at: LX, len: S.D / 2 - Z0 + 3, rest: 14, width: 4, color: WHITE, ink: BRICK });

    return (t) => {
      // ① 건물이 바뀐다
      const p = 24 * smooth(seg(t, 0.5, 3.8));
      const down = (a, b) => 90 - 90 * smooth(seg(p, a, b)), up = (a, b) => 90 * smooth(seg(p, a, b));
      const o = [down(1.5, 13.5), down(0, 12)], g = [up(9, 21), up(11, 23)]; // [앞 종이, 뒤 종이]
      oldFront.set(o[0]); oldBody.set(o[1]); newFront.set(g[0]); newBody.set(g[1]);
      // ② 덮개 넘기기: ①이 끝난 뒤(3.8초) 4.4초부터 띠가 나온다
      const pull = TRAVEL * smooth(seg(t, 4.4, 6.4)), zc = Z0 + pull, C = V(LX, PIN, zc);
      st.set(pull); blk.set(flat(LX - 1.8, 0.7, zc + 2));
      const th = reach(P, C, ROD, 0, END); cover.set(MF(th));
      const L = rd.place(C, P(th), V(-1, 0, 0));
      return { p: +p.toFixed(2), old: o.map((v) => +v.toFixed(1)), now: g.map((v) => +v.toFixed(1)), pull: +pull.toFixed(2), cover: +th.toFixed(2), rod: +L.toFixed(4) };
    };
  },
};
