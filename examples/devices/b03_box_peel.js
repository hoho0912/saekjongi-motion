// b03_box_peel.js — 붙인 색종이를 떼어 낸 뒤 흰 상자를 펴기(5초), 0.9.0
// 색종이가 면에서 3mm 떨어진 뒤 위에 붙은 것부터 차례로 올라가 화면 밖으로 나간다. 색이 없어진 흰 상자는 윗면이 떼어져 올라가고 네 벽이 전개도로 펴진다.
// 실제 건물이 아닌 시험 화면이다.
import { smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage } from '/engine/layers.js';
import { CAM, testBox, yard } from '/cut/box_kit.js';
const b = { cx: 0, zF: 22, w: 76, depth: 44, H: 26 };
export default { title: '접은 상자 — 색종이 떼기', duration: 5, stage: paperStage({ W: 200, D: 170 }), cameras: CAM, shotAt: () => 0,
  build(S) { const LY = makeLayers(S, {}); yard(LY, 200, 170, [-68, -52, 68, 52]);
    const B = testBox(LY, b, { top: 'fly' }); B.place();
    return (t) => { const p = seg(t, 0.3, 2.7), l = seg(t, 2.6, 3.7), u = seg(t, 3.3, 4.7);
      B.pose({ peel: p, t: l, f: smooth(seg(u, 0, 0.5)), e: smooth(seg(u, 0.2, 0.7)), w: smooth(seg(u, 0.2, 0.7)), r: smooth(seg(u, 0.5, 1)) }); return { peel: +p.toFixed(3), lift: +l.toFixed(3), unfold: +u.toFixed(3) }; }; } };
