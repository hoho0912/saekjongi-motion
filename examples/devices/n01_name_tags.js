// n01_name_tags.js — 이름표 5가지(3초), 0.13.0
// 엔진 layers.js의 이름표 함수 5개를 한 카드에 둔 표본이다: 세우는 이름표(nameTag), 바닥에 붙인 이름표(groundTag), 접은 상자의 지붕 위(boxTag),
// 바닥에 붙인 색종이 위(tagOn), 일어나는 건물 종이의 앞면(tagOnL). 건물과 낱말은 실제 장소가 아닌 시험 화면이다.
import { smooth, seg, rect } from '/engine/pm.js';
import { makeLayers, paperStage, saek, nameTag, tagOn, boxTag, tagOnL, groundTag } from '/engine/layers.js';
import { C, testBox } from '/cut/box_kit.js';
const b = { cx: 0, zF: 14, w: 60, depth: 36, H: 20 };
const CAM = [{ fov: 18, az: 10, el: 48, dist: 560, target: [0, 4, 6] }, { fov: 18, az: 12, el: 34, dist: 450, target: [0, 5, 12] }];
export default { title: '이름표 5가지', duration: 3, stage: paperStage({ W: 220, D: 170 }), cameras: CAM, shotAt: (t) => (t < 2.0 ? 0 : 1),
  build(S) { const LY = makeLayers(S, { bend: { n: 4 } });   // 세우는 이름표가 누웠을 때 붙인 부분 위의 꺾인 띠와 겹치지 않게 띠 수를 4로 준다
    // 접은 상자의 지붕 위
    const B = testBox(LY, b, { rest: 1.0 });
    boxTag(S, B, 'top', 'bx_tag', '본관', b.w / 2, b.depth / 2, { ply: 3 });   // 지붕에 줄과 칸으로 붙인 색종이보다 높게
    B.place();
    // 바닥에 붙인 색종이(연못) 위
    const pond = LY.ground('pond', 52, -52, 96, -22, saek(17));
    tagOn(S, LY, pond, 'pond_tag', '연못', 22, 15);
    pond.set(pond.mesh.matrix.clone());
    // 바닥에 붙인 이름표
    groundTag(S, LY, 'yard_tag', '마당', -62, 50);
    // 일어나는 건물 종이의 앞면
    const hall = LY.back('hall', rect(44, 20, -98, 0), -24, 0);
    hall.add('wall', rect(42, 15, -97, 1), C.WALL).add('roof', rect(44, 4, -98, 16), C.DARK);
    tagOnL(S, hall, 'hall_tag', '별관', -76, 8.5);
    // 세우는 이름표
    const gate = nameTag(S, LY, 'gate_tag', '정문', 62, 46, { th: 0 });
    return (t) => { const u = smooth(seg(t, 0.4, 1.5)), v = smooth(seg(t, 0.9, 1.9)); hall.set(90 * u); gate.set(90 * v); return { hall: +u.toFixed(3), gate: +v.toFixed(3) }; }; } };
