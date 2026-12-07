// 장치 9 — 차례로 넘어가는 덮개 (새 화면)
// 덮개 4장이 왼쪽부터 1장씩 차례로 앞으로 넘어가고, 덮개 아래 종이에 붙인 색종이 4가지가 차례로 드러난다.
// 덮개마다 띠가 1개씩 있다(카드 앞 가장자리에 4개). 덮개의 접힌 선 쪽 옆에 작은 귀가 나와 있고, 띠 끝의 받침에서 잇는 조각(흰 종이 막대)이 그 귀 끝에 붙는다.
// 띠가 나오면 막대가 귀를 당겨 덮개가 0도에서 178도까지 넘어간다. 각도는 막대 길이가 그대로인 각도다(reach).
// 띠 1개에 덮개 4장을 막대로 이으면 4장이 함께 넘어가야 해서(먼저 넘어간 덮개는 띠가 더 나오면 막힌다) 띠를 4개로 했다.
// 줄인 것: 원 구조는 덮개들이 서로 포개져 있다가 앞 덮개 위로 넘어가지만, 여기서는 덮개마다 따로 놓고 저마다 앞쪽 빈 카드 위로 넘어가게 했다.
// 앞 표본은 아래 종이에 숫자를 인쇄했다. 새 화면은 숫자 대신 색이 다른 색종이를 붙였다.
// 넘어가는 쪽을 뒤에서 앞으로 바꾸고(띠가 카드 앞에서 당기므로) 띠를 4개로 하고 귀와 막대를 넣었다.
// 아래 종이에 검정 색종이로 오린 숫자 1～4(numberShape, 높이 26mm)를 붙였다. 색종이 위에 한 장 더 붙이면(ply 2) 닫힌 덮개 밑면(카드에서 1.3mm)보다 높아 덮개와 겹쳐서,
//   색종이를 가운데가 뚫린 테(안쪽 27 × 39mm)로 오리고 숫자는 그 안의 흰 종이 위에 색종이와 같은 높이로 붙였다(테와 숫자 사이 1.5mm 이상).
//   색은 검정 숫자가 읽히게 밝은 색(4 노랑, 17 연파랑, 22 연한자줏빛분홍, 5 연한녹연두. 덮개의 색종이 16과 다른 색)으로 바꿨다.
// 덮개마다 카드에 붙인 부분과 접힌 선을 넣었다(LY.tab). 아래 종이를 앞으로 8.4mm 늘려 그 위에 카드에 붙인 부분을 붙이고,
//   덮개의 접힌 선은 그 위(카드에서 1.3mm)에 둔다. 덮개가 90도를 넘으면 접힌 선이 cos²(각도)만큼 올라간다(m04와 같다).
// 값: TABY 0.70mm, HY 1.3mm, LIFT 1.8mm(m04와 같은 값과 까닭).
// 0.7.0 엔진의 꺾인 띠(bendStrips)는 붙인 부분의 윗면을 카드에서 0.55mm로 보고 놓는다. 이 장치는 붙인 부분을 아래 종이 위로 0.65mm 올려 두었으므로,
//   덮개를 0.65mm 낮춘 자리로 엔진에 놓게 한 뒤(꺾인 띠가 그 자리에 맞춰 놓인다) 덮개, 덮개의 색종이, 꺾인 띠를 함께 0.65mm 올린다. 
import { V, X, hinge, flat, rect, circle, smooth, seg, rad, THREE } from '/engine/pm.js';
import { makeLayers, paperStage, PAL, reach, at, saek, numberShape } from '/engine/layers.js';
const { WHITE, BRICK, SAND, INK } = PAL;
const N = 4, CW = 40, CD = 52, ZH = 30, END = 178, A = 8, ROD = 30, PIN = 2.8;
const TABY = 0.70, HY = 1.3, LIFT = 1.8;
const lift = (th) => (th > 90 ? LIFT * Math.cos(rad(th)) ** 2 : 0);
export default {
  title: '차례로 넘어가는 덮개', duration: 3, stage: paperStage(),
  cameras: [{ az: 12, el: 42, dist: 620, target: [10, 8, 24] }],
  build(S) {
    const LY = makeLayers(S), cols = [saek(4), saek(17), saek(22), saek(5)], DH = 26, F = [];
    for (let k = 0; k < N; k++) {
      const x0 = -92 + k * (CW + 6);
      const u = LY.white(`under${k}`, rect(CW, CD + 8.4, 0, -8.4)); LY.stick(u, 'pic', [rect(CW - 5, CD - 5, 2.5, 2.5), rect(CW - 13, CD - 13, 6.5, 6.5)], cols[k]);
      numberShape(String(k + 1), DH).forEach((r) => LY.stick(u, 'num', r.map((ring) => ring.map(([x, y]) => [x + CW / 2 - 0.3 * DH, y + CD / 2 - DH / 2])), INK));
      u.set(flat(x0, 0.05, ZH));
      // 덮개: 로컬 x가 접힌 선(+x), 로컬 y가 접힌 선에서 덮개 끝(누웠을 때 -z). 귀는 x CW～CW+5, y A～A+7
      const f = LY.white(`flap${k}`, [[0, 0], [CW, 0], [CW, A], [CW + 5, A], [CW + 5, A + 7], [CW, A + 7], [CW, CD], [0, CD]]); LY.stick(f, 'top', rect(CW - 5, CD - 5, 2.5, 2.5), SAND);
      const tb = LY.tab(`flap${k}_tab`, [x0, ZH], V(0, 0, -1), 2, CW - 4); tb.set(new THREE.Matrix4().makeTranslation(0, TABY - 0.05, 0).multiply(tb.mesh.matrix.clone()));
      const UP = TABY - 0.05, G = S.pieces.filter((p) => p.name.startsWith(`flap${k}`) && p.name !== `flap${k}_tab`);
      const setF = (M) => { f.set(new THREE.Matrix4().makeTranslation(0, -UP, 0).multiply(M)); for (const p of G) p.mesh.matrix.premultiply(new THREE.Matrix4().makeTranslation(0, UP, 0)); /* 감싼 set을 다시 부르지 않게 행렬만 올린다 */ };
      const Mf = (th) => hinge(V(x0, HY + lift(th), ZH), V(0, 0, -1), th), P = (th) => at(Mf(th), [CW + 3, A + 7, 0.75]);
      const zOf = (Q) => Q.z + Math.sqrt(ROD * ROD - (PIN - Q.y) ** 2), Z0 = zOf(P(0)), Z1 = zOf(P(END));
      const lx = x0 + CW + 3;
      F.push({ k, f, setF, Mf, P, Z0, Z1, lx, blk: S.piece({ name: `pin${k}`, pts: rect(3.6, 4), t: 2.0, color: WHITE }), rd: LY.rod(`rod${k}`, ROD, 2.4),
        st: S.strip({ name: `strip${k}`, edge: 'front', at: lx, len: S.D / 2 - Z0 + 3, rest: 14, width: 4, color: WHITE, ink: BRICK }) });
    }
    return (t) => {
      const ang = [], err = [];
      for (const q of F) {
        const p = (q.Z1 - q.Z0) * smooth(seg(t, 0.3 + q.k * 0.6, 0.9 + q.k * 0.6)), zc = q.Z0 + p, C = V(q.lx, PIN, zc);
        q.st.set(p); q.blk.set(flat(q.lx - 1.8, 0.7, zc + 2));
        const th = reach(q.P, C, ROD, 0, END); q.setF(q.Mf(th));
        err.push(+(q.rd.place(C, q.P(th), V(-1, 0, 0)) - ROD).toFixed(3)); ang.push(+th.toFixed(1));
      }
      return { flaps: ang, rodErr: err };
    };
  },
};
