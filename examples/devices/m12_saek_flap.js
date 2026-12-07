// 장치 12 — 덮개를 색종이로 만들어 넘기기 (새 표본 dev_work)
// 단면 색종이 1장이 덮개다. 색 면을 위로 하여 왼쪽으로 누워 아래 종이를 덮고 있다가, 띠에 이어진 막대에 당겨져 오른쪽으로 넘어간다.
// 넘어가면 색종이의 흰 뒷면이 위로 오고, 아래 종이에 붙인 색종이가 드러난다. 덮개의 짜임(귀, 막대, 띠, 카드에 붙인 부분)은 m04_flap.js와 같다.
// 색종이의 흰 뒷면: 덮개 조각의 앞면 색이 색종이 색, 뒷면 색이 「색」의 「색종이의_뒷면」(흰색, 엔진의 흰 종이 색 #fbfaf6)이다. 두께는 「재료_mm」의 「색종이」 0.2mm.
// 카드에 붙인 부분(LY.tab)은 아래 종이 위에 붙이고, 덮개의 접힌 선을 그 위에 둔다(m04와 같다).
// 상태 값 whiteUp: 덮개의 흰 뒷면이 카메라 쪽을 보면 true(뒷면의 바깥 법선과 카메라 쪽 방향의 내적 > 0).
// 값: 덮개 색 2 밝은주황, 아래 그림 색 9 밝은남색, TABY 0.70mm, HY 1.3mm, 넘어간 뒤 올라가는 높이 LIFT 0.5mm(색종이 0.2 + 여유 0.3), 막대가 붙는 점은 색종이 윗면에서 0.15mm 위.
// 실제 건물이 아닌 장치 표본이다.
// 0.7.0 엔진의 꺾인 띠(bendStrips)는 붙인 부분의 윗면을 카드에서 0.55mm로 보고 놓는다. 이 장치는 붙인 부분을 아래 종이 위로 0.65mm 올려 두었으므로,
//   덮개를 0.65mm 낮춘 자리로 엔진에 놓게 한 뒤(꺾인 띠가 그 자리에 맞춰 놓인다) 덮개, 덮개의 색종이, 꺾인 띠를 함께 0.65mm 올린다. 덮개를 붙인 부분보다 먼저 만들어야 엔진이 꺾인 띠를 둔다.
import { V, Z, hinge, flat, rect, circle, smooth, seg, rad, THREE } from '/engine/pm.js';
import { makeLayers, paperStage, PAL, reach, at, saek } from '/engine/layers.js';
const { WHITE, BRICK } = PAL;
const FLAP = saek(2), PIC = saek(9);
const HX = 40, END = 178, A = 8, ROD = 30, PIN = 2.8, ZR = -39.5, TA = 0.2;
const TABY = 0.70, HY = 1.3, LIFT = 0.5;
const CAM = { az: 14, el: 38, dist: 640, target: [30, 22, 0] };
export default {
  title: '덮개를 색종이로 만들어 넘기기', duration: 3, stage: paperStage(),
  cameras: [CAM],
  build(S) {
    const LY = makeLayers(S);
    const under = LY.white('under', rect(104.8, 72));
    LY.stick(under, 'pic', [rect(90, 66, 3, 3), circle(22, 48, 48, 36)], PIC); under.set(flat(HX - 96.4, 0.05, 36));
    // 덮개 = 단면 색종이 1장. 앞면(누웠을 때 위)이 색, 뒷면이 흰색. 귀까지 한 장으로 오렸다
    const dark = '#' + new THREE.Color(FLAP).lerp(new THREE.Color('#000000'), LY.o.darken).getHexString();
    const flap = S.piece({ name: 'flap', pts: [[0, 0], [72, 0], [72, A], [78, A], [78, A + 7], [72, A + 7], [72, 96], [0, 96]], t: TA, color: FLAP, back: LY.o.white, side: dark, step: 1 });
    const tb = LY.tab('flap_tab', [HX, 36], V(-1, 0, 0), 3, 66);
    tb.set(new THREE.Matrix4().makeTranslation(0, TABY - 0.05, 0).multiply(tb.mesh.matrix.clone()));
    const UP = TABY - 0.05, G = S.pieces.filter((p) => p.name.startsWith('flap') && p.name !== 'flap_tab');
    const setFlap = (M) => { flap.set(new THREE.Matrix4().makeTranslation(0, -UP, 0).multiply(M)); for (const p of G) p.mesh.matrix.premultiply(new THREE.Matrix4().makeTranslation(0, UP, 0)); /* 감싼 set을 다시 부르지 않게 행렬만 올린다 */ };
    const lift = (th) => (th > 90 ? LIFT * Math.cos(rad(th)) ** 2 : 0);
    const MF = (th) => hinge(V(HX, HY + lift(th), 36), V(-1, 0, 0), th), P = (th) => at(MF(th), [75, A + 7, TA + 0.15]);
    const C0 = (Q) => Q.x + Math.sqrt(ROD * ROD - (PIN - Q.y) ** 2);
    const X0 = C0(P(0)), X1 = C0(P(END)), TRAVEL = X1 - X0;
    const blk = S.piece({ name: 'pin', pts: rect(5, 4), t: 2.0, color: WHITE });
    const rd = LY.rod('rod', ROD, 2.6);
    const st = S.strip({ edge: 'right', at: ZR, len: S.W / 2 - X0 + 3, rest: 22, width: 5, color: WHITE, ink: BRICK });
    const e = rad(CAM.el), a = rad(CAM.az), toCam = V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    return (t) => {
      const p = TRAVEL * smooth(seg(t, 0.4, 2.2)), xc = X0 + p, C = V(xc, PIN, ZR);
      st.set(p); blk.set(flat(xc - 2.5, 0.7, ZR + 2));
      const th = reach(P, C, ROD, 0, END), M = MF(th);
      setFlap(M);
      const backN = new THREE.Vector3(0, 0, -1).transformDirection(M);
      const L = rd.place(C, P(th), Z);
      return { pull: +p.toFixed(2), angle: +th.toFixed(2), whiteUp: backN.dot(toCam) > 0, rodErr: [+(L - ROD).toFixed(4)] };
    };
  },
};
