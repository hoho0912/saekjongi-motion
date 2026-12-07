// 장치 13 — 반으로 접혀 있던 색종이가 펴지는 움직임 (새 표본 dev_work)
// 단면 색종이 1장이 흰 뒷면이 바깥으로 오게 반으로 접혀 있다. 아래 반쪽은 색 면을 위로 하여 카드에 붙어 있고, 위 반쪽은 그 위에 포개져 흰 뒷면만 보인다.
// 띠에 이어진 막대가 위 반쪽의 귀를 당기면 위 반쪽이 접힌 선을 따라 오른쪽으로 넘어가 펴지고, 두 반쪽의 색 면이 드러난다.
// 귀, 막대, 띠의 짜임은 m04_flap.js와 같다. 아래 반쪽이 카드에 붙인 부분이어서 LY.tab은 쓰지 않는다.
// 색종이의 흰 뒷면: 위 반쪽 조각은 앞면(접혀 있을 때 위)이 흰색(「색」의 「색종이의_뒷면」), 뒷면이 색이다. 아래 반쪽 조각은 앞면이 색, 뒷면이 흰색이다. 두께 0.2mm.
// 상태 값 whiteUp: 위 반쪽의 흰 면이 카메라 쪽을 보면 true. 펴진 뒤 접힌 선 높이는 그대로이고 위 반쪽은 카드에서 0.12mm 위에 놓인다.
// 값: 색 3 진한노랑, 반쪽 크기 96 × 72mm, 접힌 선 높이 HY 0.32mm(아래 반쪽 윗면 0.25 + 0.07), 막대가 붙는 점은 색종이 윗면에서 0.15mm 위.
// 실제 건물이 아닌 장치 표본이다.
import { V, Z, hinge, flat, rect, smooth, seg, rad, THREE } from '/engine/pm.js';
import { makeLayers, paperStage, PAL, reach, at, saek } from '/engine/layers.js';
const { WHITE, BRICK } = PAL;
const COL = saek(3);
const HX = 40, END = 178, A = 8, ROD = 30, PIN = 2.8, ZR = -39.5, TA = 0.2, HY = 0.32;
const CAM = { az: 14, el: 38, dist: 640, target: [30, 22, 0] };
export default {
  title: '반으로 접혀 있던 색종이가 펴지는 움직임', duration: 3, stage: paperStage(),
  cameras: [CAM],
  build(S) {
    const LY = makeLayers(S), wh = LY.o.white;
    const dark = '#' + new THREE.Color(COL).lerp(new THREE.Color('#000000'), LY.o.darken).getHexString();
    // 아래 반쪽: 카드에 붙어 있다. 색 면이 위
    S.piece({ name: 'half_low', pts: rect(96, 72), t: TA, color: COL, back: wh, side: dark, step: 1 }).set(flat(HX - 96, 0.05, 36));
    // 위 반쪽: 귀까지 한 장. 접혀 있을 때 흰 면이 위
    const top = S.piece({ name: 'half_top', pts: [[0, 0], [72, 0], [72, A], [78, A], [78, A + 7], [72, A + 7], [72, 96], [0, 96]], t: TA, color: wh, back: COL, side: dark, step: 1 });
    const MF = (th) => hinge(V(HX, HY, 36), V(-1, 0, 0), th), P = (th) => at(MF(th), [75, A + 7, TA + 0.15]);
    const C0 = (Q) => Q.x + Math.sqrt(ROD * ROD - (PIN - Q.y) ** 2);
    const X0 = C0(P(0)), X1 = C0(P(END)), TRAVEL = X1 - X0;
    const blk = S.piece({ name: 'pin', pts: rect(5, 4), t: 2.0, color: WHITE });
    const rd = LY.rod('rod', ROD, 2.6);
    const st = S.strip({ edge: 'right', at: ZR, len: S.W / 2 - X0 + 3, rest: 22, width: 5, color: WHITE, ink: BRICK });
    const e = rad(CAM.el), a = rad(CAM.az), toCam = V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    return (t) => {
      const p = TRAVEL * smooth(seg(t, 0.4, 2.2)), xc = X0 + p, C = V(xc, PIN, ZR);
      st.set(p); blk.set(flat(xc - 0.5, 0.7, ZR + 2)); // 받침은 막대 끝에서 띠 쪽(+x)으로 놓는다. 접힌 선이 낮아 막대가 가파르게 내려가서 m04처럼 가운데에 두면 막대가 받침에 닿는다(66～89번 프레임)
      const th = reach(P, C, ROD, 0, END), M = MF(th);
      top.set(M);
      const frontN = new THREE.Vector3(0, 0, 1).transformDirection(M);
      const L = rd.place(C, P(th), Z);
      return { pull: +p.toFixed(2), angle: +th.toFixed(2), whiteUp: frontN.dot(toCam) > 0, rodErr: [+(L - ROD).toFixed(4)] };
    };
  },
};
