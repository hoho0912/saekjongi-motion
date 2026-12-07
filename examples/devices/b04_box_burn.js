// b04_box_burn.js — 접은 상자가 타서 없어지기(3.6초), 0.9.0
// 불이 위에서 아래로 번지며 종이에 구멍이 나고, 불이 지나가는 곳은 검게 그을리고 가는 불빛 테가 남는다. 종이는 반투명해지지 않는다(탄 곳의 화소를 그리지 않는다).
// 조각은 서 있던 자리에서 타므로 다 탈 때까지 다른 종이가 그 자리를 지나가지 않는다. 실제 건물이 아닌 시험 화면이다.
import { smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage } from '/engine/layers.js';
import { CAM, testBox, yard } from '/cut/box_kit.js';
const b = { cx: 0, zF: 22, w: 76, depth: 44, H: 26 };
export default { title: '접은 상자 — 타서 없어지기', duration: 3.6, stage: paperStage({ W: 200, D: 170 }), cameras: CAM, shotAt: () => 0,
  build(S) { const LY = makeLayers(S, {}); yard(LY, 200, 170, [-44, -28, 44, 28]);
    const B = testBox(LY, b, {}); B.place(); const F = LY.burn(B.pieces(), { dir: [0.25, -1, 0.15] });
    return (t) => { const u = seg(t, 0.4, 3.1); F.set(u); return { burn: +u.toFixed(3) }; }; } };
