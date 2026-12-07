// 장치 1 — 접혀 있다가 일어나기 (새 화면: 흰 카드, 밝은 바탕, 띄워 붙인 색종이, 카드에 붙인 부분과 접힌 선)
// 카드에 누운 종이 2장이 띠에 이어진 막대에 당겨져 함께 일어난다. 두 종이는 같은 쪽(왼쪽)으로 누워 있고, 접힌 선은 띠와 직각이다.
// 띠의 안쪽 끝에 가로 막대가 붙어 있고, 그 양 끝의 받침에서 잇는 조각(흰 종이 막대) 2개가 종이 아랫부분의 흰 띠로 간다.
// 띠가 나오면 가로 막대가 오른쪽으로 오고, 막대가 종이를 당겨 일으킨다. 종이의 각도는 막대 길이가 그대로인 각도를 찾아 정한다(layers.js의 reach).
// 띠 1개로는 반대쪽으로 누운 종이를 당겨 일으킬 수 없어서 두 종이를 같은 쪽으로 눕혔다.
// 실제 건물이 아닌 장치 표본이다.
import { V, Z, hinge, flat, rect, smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage, PAL, reach, at } from '/engine/layers.js';
const { WHITE, BRICK, OCHRE, TEAL, INK } = PAL;
const HX = -30, A = 12, ROD = 30, ZR = 25, PW = 40, PH = 72, PIN = 2.8; // 접힌 선의 x, 막대가 붙는 높이, 막대 길이, 막대의 z, 종이 폭과 높이, 받침 위 높이
const house = (w, h, k) => [[0, 0], [w, 0], [w, h - k], [w / 2, h], [0, h - k]];
const wall = [rect(36, 35.5, 2, 15), rect(11, 16, 14.5, 28)], roof = [[3, 53.4], [37, 53.4], [20, 69.4]];
export default {
  title: '접혀 있다가 일어나기', duration: 3, stage: paperStage(),
  cameras: [{ az: 14, el: 36, dist: 640, target: [0, 14, 0] }],
  build(S) {
    const LY = makeLayers(S);
    const A_ = LY.white('flapA', house(PW, PH, 20)), B_ = LY.white('flapB', house(PW, PH, 20));
    LY.stick(A_, 'wall', wall, BRICK); LY.stick(A_, 'roof', roof, INK);
    LY.stick(B_, 'wall', wall, OCHRE); LY.stick(B_, 'roof', roof, TEAL);
    LY.tab('flapA_tab', [HX, 45], V(-1, 0, 0), 3, 34); LY.tab('flapB_tab', [HX, -5], V(-1, 0, 0), 3, 34);
    const MA = (th) => hinge(V(HX, 0.65, 45), V(-1, 0, 0), th), MB = (th) => hinge(V(HX, 0.65, -5), V(-1, 0, 0), th);
    const PA = (th) => at(MA(th), [PW / 2, A, 0.75]), PB = (th) => at(MB(th), [PW / 2, A, 0.75]); // 막대가 붙는 점(흰 종이 앞면에서 0.15mm 위)
    // 가로 막대가 어디 있을 때 종이가 0도, 90도인가: 막대 길이가 ROD인 x
    const xAt = (P) => P.x + Math.sqrt(ROD * ROD - (PIN - P.y) ** 2);
    const X0 = xAt(PA(0)), X1 = xAt(PA(90)), TRAVEL = X1 - X0;
    const bar = S.piece({ name: 'bar', pts: rect(8, 60), t: 0.6, color: WHITE });
    const blk = [ZR, -ZR].map((z, i) => ({ z, pc: S.piece({ name: `pin${i}`, pts: rect(5, 5), t: 2.0, color: WHITE }) }));
    const rA = LY.rod('rodA', ROD), rB = LY.rod('rodB', ROD);
    const st = S.strip({ edge: 'right', at: 0, len: S.W / 2 - X0 - 4.05, rest: 22, color: WHITE, ink: BRICK });
    return (t) => {
      const p = TRAVEL * smooth(seg(t, 0.4, 2.2)), xc = X0 + p;
      st.set(p);
      bar.set(flat(xc - 4, 0.05, 30));
      for (const b of blk) b.pc.set(flat(xc - 2.5, 0.7, b.z + 2.5));
      const CA = V(xc, PIN, ZR), CB = V(xc, PIN, -ZR);
      const th = reach(PA, CA, ROD);
      A_.set(MA(th)); B_.set(MB(th));
      const la = rA.place(CA, PA(th), Z), lb = rB.place(CB, PB(th), Z);
      return { pull: +p.toFixed(2), angle: +th.toFixed(2), rod: [+la.toFixed(3), +lb.toFixed(3)] };
    };
  },
};
