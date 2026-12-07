// d01_scatter_drop.js — 실제 종이로는 되지 않는 나타남과 없어짐(4.5초), 0.14.0
// 접은 상자 건물의 조각이 흩어져 날아가 없어지고, 같은 터에 다음 건물이 위에서 내려와 놓인다(엔진 layers.js의 flock: scatter, drop).
// 다음 건물의 종이를 옛 건물 상자 안에 눕혀 두지 않는다. 옛 건물이 없어지는 표현과 다음 건물이 나타나는 표현을 따로 둔다. 실제 건물이 아닌 시험 화면이다.
import { rect, smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage, flockOf } from '/engine/layers.js';
import { C, CAM, testBox, yard } from '/cut/box_kit.js';
const b = { cx: 0, zF: 22, w: 76, depth: 44, H: 26 };
export default { title: '흩어져 없어지고 내려와 놓이기', duration: 4.5, stage: paperStage({ W: 200, D: 170 }), cameras: CAM, shotAt: () => 0,
  build(S) { const LY = makeLayers(S, {}); yard(LY, 200, 170, [-44, -28, 44, 28]);
    const B = testBox(LY, b, {}); B.place();
    const hall = LY.back('nx', [[-30, 0], [30, 0], [30, 17], [0, 27], [-30, 17]], 6, 0);
    hall.add('wall', [rect(56, 12.4, -28, 3), rect(8, 10, -4, 3)], C.SAND).add('roof', [[-28.4, 17.2], [28.4, 17.2], [0, 26]], C.ROOF).add('base', rect(58.6, 1.8, -29.3, 0.7), C.STONE);
    hall.set(90);
    const oldB = flockOf(S, 'bx_'), newB = flockOf(S, 'nx');
    return (t) => { const u = smooth(seg(t, 0.5, 2.1)), v = smooth(seg(t, 2.3, 3.7)); oldB.scatter(u); newB.drop(v); return { scatter: +u.toFixed(3), drop: +v.toFixed(3) }; }; } };
