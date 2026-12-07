// 장치 4 — 덮개 넘기기 (새 화면)
// 왼쪽으로 누워 아래 종이를 덮고 있던 덮개가 띠에 이어진 막대에 당겨져 오른쪽으로 넘어가고, 아래 종이에 붙인 색종이가 드러난다.
// 덮개의 접힌 선 쪽 끝에 작은 귀가 나와 있고, 막대는 그 귀에 붙는다. 귀와 막대는 아래 종이와 덮개가 눕는 곳 밖(z가 -36보다 작은 곳)에 있다.
// 띠가 귀를 당기면 덮개가 0도에서 178도까지 넘어간다(막대 1개와 덮개가 크랭크를 이룬다). 각도는 막대 길이가 그대로인 각도다(reach).
// 넘어가는 쪽을 왼쪽에서 오른쪽으로 바꾸고(띠가 카드 오른쪽에서 당기므로) 귀와 막대를 넣었다.
// 덮개에 카드에 붙인 부분과 접힌 선을 넣었다(LY.tab). 아래 종이를 오른쪽으로 8.4mm 늘려 그 위에 카드에 붙인 부분을 붙이고,
//   덮개의 접힌 선은 그 위(카드에서 1.3mm)에 둔다.
//   덮개가 90도를 넘어 넘어가면 접힌 선이 cos²(각도)만큼 올라간다(넘어간 덮개가 자기의 카드에 붙인 부분 위에 얹힌다. 엔진의 back이 누운 종이를 층만큼 올리는 것과 같은 방식).
// 값: 아래 종이 위 카드에 붙인 부분의 높이 TABY 0.70mm(아래 종이 윗면 0.65 + 0.05), 덮개의 접힌 선 높이 HY 1.3mm(카드에 붙인 부분 윗면 1.2 + 0.1),
//   넘어간 뒤 올라가는 높이 LIFT 1.8mm(흰 종이 0.6 + 띄우는 틈 0.35 + 색종이 0.2 + 카드에 붙인 부분 0.5 + 여유 0.15).
// 0.7.0 엔진의 꺾인 띠(bendStrips)는 붙인 부분의 윗면을 카드에서 0.55mm로 보고 놓는다. 이 장치는 붙인 부분을 아래 종이 위로 0.65mm 올려 두었으므로,
//   덮개를 0.65mm 낮춘 자리로 엔진에 놓게 한 뒤(꺾인 띠가 그 자리에 맞춰 놓인다) 덮개, 덮개의 색종이, 꺾인 띠를 함께 0.65mm 올린다. 덮개를 붙인 부분보다 먼저 만들어야 엔진이 꺾인 띠를 둔다.
import { V, Z, hinge, flat, rect, circle, smooth, seg, rad, THREE } from '/engine/pm.js';
import { makeLayers, paperStage, PAL, reach, at } from '/engine/layers.js';
const { WHITE, BRICK, OCHRE } = PAL;
const HX = 40, END = 178, A = 8, ROD = 30, PIN = 2.8, ZR = -39.5;
const TABY = 0.70, HY = 1.3, LIFT = 1.8;
export default {
  title: '덮개 넘기기', duration: 3, stage: paperStage(),
  cameras: [{ az: 14, el: 38, dist: 640, target: [30, 22, 0] }],
  build(S) {
    const LY = makeLayers(S);
    const under = LY.white('under', rect(104.8, 72));
    LY.stick(under, 'pic', [rect(90, 66, 3, 3), circle(22, 48, 48, 36)], BRICK); under.set(flat(HX - 96.4, 0.05, 36));
    // 덮개의 카드에 붙인 부분: 덮개가 눕는 쪽(-x)의 반대쪽 아래 종이 위. 접힌 선 z 36～-36 가운데 3～69mm
    // 덮개: 로컬 x가 접힌 선(z = 36에서 -z 쪽으로 72), 로컬 y가 접힌 선에서 덮개 끝. 귀는 x 72～78, y 8～15
    const flap = LY.white('flap', [[0, 0], [72, 0], [72, A], [78, A], [78, A + 7], [72, A + 7], [72, 96], [0, 96]]);
    LY.stick(flap, 'top', rect(66, 90, 3, 3), OCHRE);
    const tb = LY.tab('flap_tab', [HX, 36], V(-1, 0, 0), 3, 66);
    tb.set(new THREE.Matrix4().makeTranslation(0, TABY - 0.05, 0).multiply(tb.mesh.matrix.clone()));
    const UP = TABY - 0.05, G = S.pieces.filter((p) => p.name.startsWith('flap') && p.name !== 'flap_tab');
    const setFlap = (M) => { flap.set(new THREE.Matrix4().makeTranslation(0, -UP, 0).multiply(M)); for (const p of G) p.mesh.matrix.premultiply(new THREE.Matrix4().makeTranslation(0, UP, 0)); /* 감싼 set을 다시 부르지 않게 행렬만 올린다 */ };
    const lift = (th) => (th > 90 ? LIFT * Math.cos(rad(th)) ** 2 : 0);
    const MF = (th) => hinge(V(HX, HY + lift(th), 36), V(-1, 0, 0), th), P = (th) => at(MF(th), [75, A + 7, 0.75]); // 귀의 접힌 선에서 먼 쪽 끝 가장자리
    const C0 = (Q) => Q.x + Math.sqrt(ROD * ROD - (PIN - Q.y) ** 2);
    const X0 = C0(P(0)), X1 = C0(P(END)), TRAVEL = X1 - X0;
    const blk = S.piece({ name: 'pin', pts: rect(5, 4), t: 2.0, color: WHITE });
    const rd = LY.rod('rod', ROD, 2.6);
    const st = S.strip({ edge: 'right', at: ZR, len: S.W / 2 - X0 + 3, rest: 22, width: 5, color: WHITE, ink: BRICK });
    return (t) => {
      const p = TRAVEL * smooth(seg(t, 0.4, 2.2)), xc = X0 + p, C = V(xc, PIN, ZR);
      st.set(p); blk.set(flat(xc - 2.5, 0.7, ZR + 2));
      const th = reach(P, C, ROD, 0, END);
      setFlap(MF(th));
      const L = rd.place(C, P(th), Z);
      return { pull: +p.toFixed(2), angle: +th.toFixed(2), rod: [+L.toFixed(3)], rodErr: [+(L - ROD).toFixed(3)] };
    };
  },
};
