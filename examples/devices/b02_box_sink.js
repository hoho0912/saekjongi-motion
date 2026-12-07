// b02_box_sink.js — 접은 상자를 카드의 칼집으로 내려보내기(3.6초), 0.9.0
// 카드에 벽 4장의 둘레를 따라 칼집을 내 두고(boxSlots), 벽이 그 칼집으로 내려간다. 윗면(지붕 종이)은 터 위에 내려앉아 터를 덮은 종이로 남는다.
// 남은 윗면은 덮개 넘기기(장치 m04, m12)로 넘겨 그 밑의 땅을 보일 수 있다. 거꾸로 돌리면 칼집에서 상자가 올라오는 움직임이다. 실제 건물이 아닌 시험 화면이다.
import { smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage, boxSlots } from '/engine/layers.js';
import { CAM, testBox, yard } from '/cut/box_kit.js';
const b = { cx: 0, zF: 22, w: 76, depth: 44, H: 26 };
export default { title: '접은 상자 — 칼집으로 내려보내기', duration: 3.6, stage: paperStage(Object.assign({ W: 200, D: 170 }, boxSlots(b.cx, b.zF, b.w, b.depth))), cameras: CAM, shotAt: () => 0,
  build(S) { const LY = makeLayers(S, {}); yard(LY, 200, 170, [-44, -28, 44, 28]);
    const B = testBox(LY, b, { rest: 1.0 }); B.place();
    return (t) => { const u = smooth(seg(t, 0.4, 3.0)); B.sink(u); return { sink: +u.toFixed(3) }; }; } };
