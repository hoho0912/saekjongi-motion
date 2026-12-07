// b05_box_roof.js — 기와지붕을 접어 얹은 접은 상자(4.4초), 0.10.0
// 상자(fbox) 윗면 위에 흰 종이 4장을 우진각 모양으로 얹고(fboxRoof) 기와 줄을 붙였다. 서 있다가 지붕이 윗면과 함께 떼어져 올라가고(liftTop), 그 뒤 벽이 카드의 칼집으로 내려간다(sink).
// 지붕은 윗면에 붙어 있어 sink만 하면 rest 높이에 남으므로, 없앨 때는 지붕을 먼저 들어 올린다. 실제 건물이 아닌 시험 화면이다.
import { smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage, boxSlots } from '/engine/layers.js';
import { C, testBox, yard } from '/cut/box_kit.js';
const b = { cx: 0, zF: 22, w: 76, depth: 44, H: 20 };
const CAM = [{ fov: 18, az: 16, el: 27, dist: 560, target: [0, 12, 2] }, { fov: 18, az: 8, el: 62, dist: 520, target: [0, 6, 0] }];
export default { title: '접은 상자 — 기와지붕을 얹은 상자', duration: 4.4, stage: paperStage(Object.assign({ W: 200, D: 170 }, boxSlots(b.cx, b.zF, b.w, b.depth))), cameras: CAM, shotAt: (t) => (t < 2.2 ? 0 : 1),
  build(S) { const LY = makeLayers(S, {}); yard(LY, 200, 170, [-46, -30, 46, 30]);
    const B = testBox(LY, b, { rest: 1.0 });
    LY.fboxRoof(B, 'roof', { h: 9, eave: 3.5, bed: C.DARK, tile: C.STONE });
    B.place();
    return (t) => { const lift = smooth(seg(t, 1.2, 2.6)), sink = smooth(seg(t, 2.5, 4.0)); B.pose({ t: lift, sink }); return { lift: +lift.toFixed(3), sink: +sink.toFixed(3) }; }; } };
