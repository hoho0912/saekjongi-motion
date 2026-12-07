// b01_box_unfold.js — 접은 상자를 전개도로 펴기(3.6초). 윗면이 뒷면의 윗변에 이어져 있다(top: 'rear'), 0.9.0
// 윗면이 뒷면 위로 선 뒤 앞면, 옆면, 뒷면이 바깥으로 넘어가 흰 안쪽을 위로 한 십자 모양 종이가 터에 남는다. 거꾸로 돌리면 전개도가 접혀 올라와 상자가 서는 움직임이다.
// 뒷면과 윗면이 뒤로 (높이 + 깊이)만큼 펴지므로 깊이가 얕은 상자에 쓴다. 실제 건물이 아닌 시험 화면이다.
import { smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage } from '/engine/layers.js';
import { CAM, testBox, yard } from '/cut/box_kit.js';
const b = { cx: 0, zF: 26, w: 76, depth: 30, H: 22 };
export default { title: '접은 상자 — 전개도로 펴기', duration: 3.6, stage: paperStage({ W: 200, D: 170 }), cameras: CAM, shotAt: () => 0,
  build(S) { const LY = makeLayers(S, {}); yard(LY, 200, 170, [-64, -62, 64, 52]);
    const B = testBox(LY, b, { top: 'rear' }); B.place();
    return (t) => { const u = seg(t, 0.4, 3.1); B.unfold(u); return { unfold: +u.toFixed(3) }; }; } };
