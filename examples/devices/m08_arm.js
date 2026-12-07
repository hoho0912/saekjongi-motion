// 장치 8 — 축에 꽂힌 팔 돌리기 (새 화면)
// 띠가 미끄러지면 띠 위의 핀이 팔 종이의 긴 구멍을 밀어, 팔이 축을 중심으로 돈다. 팔의 각도 = atan((핀의 x - 축의 x) / 30).
// 띠는 팔 아래를 지나간다. 팔과 팔 끝의 둥근 종이는 흰 종이이고 색종이를 그 위에 붙였다. 카드에 누워 도는 장치라 접힌 선은 없다.
// 축 둘레에 카드에 붙인 작은 원판 받침(흰 종이, 가운데에 축 구멍)을 두었다. 팔은 그 위에서 돈다.
// 값: 받침 반지름 7mm, 두께 0.5mm(카드에 붙인 부분과 같은 두께), 축 구멍 반지름 1.7mm.
import { V, Y, frame, flat, rect, circle, roundRect, smooth, seg, THREE } from '/engine/pm.js';
import { makeLayers, paperStage, PAL } from '/engine/layers.js';
const { WHITE, BRICK, OCHRE, INK } = PAL;
const TRAVEL = 48, D = 30, PX = -10, PZ = 10, X0 = -24;
export default {
  title: '축에 꽂힌 팔 돌리기', duration: 3, stage: paperStage(),
  cameras: [{ az: 12, el: 46, dist: 600, target: [10, 4, 8] }],
  build(S) {
    const LY = makeLayers(S);
    const arm = LY.white('arm', [roundRect(12, 122, 5, -6, -76), circle(2.0, 20), roundRect(3.4, 17.5, 1.6, -1.7, 26)], 0.8);
    LY.stick(arm, 'bar', rect(7, 34, -3.5, -44), OCHRE);
    const head = LY.white('arm_head', circle(15, 48, 0, -64), 0.8);
    LY.stick(head, 'dot', circle(12.4, 48, 0, -64), BRICK);
    LY.white('pivot_base', [circle(7, 48), circle(1.7, 20)], 0.5).set(flat(PX, 0.05, PZ));
    S.piece({ name: 'pivot', pts: circle(1.5, 20), t: 1.95, color: INK }).set(flat(PX, 0.05, PZ));
    S.piece({ name: 'pivot_head', pts: circle(3.6, 28), t: 0.6, color: INK }).set(flat(PX, 2.6, PZ));
    const pin = S.piece({ name: 'pin', pts: circle(1.2, 16), t: 1.2, color: INK });
    const st = S.strip({ edge: 'right', at: PZ + D, len: 200, rest: 22, color: WHITE, ink: BRICK });
    return (t) => {
      const p = TRAVEL * smooth(seg(t, 0.4, 2.2)), px = PX + X0 + p;
      st.set(p);
      pin.set(flat(px, 0.7, PZ + D));
      const yd = V(px - PX, 0, D).normalize(), xd = new THREE.Vector3().crossVectors(yd, Y);
      const M = frame(V(PX, 0.85, PZ), xd, yd);
      arm.set(M); head.set(M.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.85)));
      return { pull: +p.toFixed(2), angle: +(Math.atan2(px - PX, D) * 180 / Math.PI).toFixed(2) };
    };
  },
};
