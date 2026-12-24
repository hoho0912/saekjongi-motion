// t_cut_photo.js — 사진과 같은 화면(camera.photo)의 시험 장면. 카메라를 위로 든 화면(tilt)에서 to로 물러나고, 하늘 종이가 화면을 덮고, 작은 종이가 실제 크기로 카메라를 본다
// 낮은 건물(b)과 맞닿은 높은 건물(c)의 벽은 b의 꼭대기 위로만 색종이가 붙는다
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0, 「이웃보다 높아 위쪽에만 붙인 벽」 1장 넘게
import { cut } from '/engine/cut.js';
const p = (x0, x1, zN, zS) => [[x0, zN], [x1, zN], [x1, zS], [x0, zS]];
export default cut({ title: '사진과 같은 화면', seconds: 13, scale: 1.8, source: '실제 자료가 아닌 시험 값', sky: { color: '#80cff0' },
  buildings: [{ id: 'a', plan: p(-30, -11, -60, -22), h: 24, wall: '#a0573a', wallName: '갈색', glass: '#33393c' }, { id: 'b', plan: p(10, 26, -34, -18), h: 9, wall: '#ffc900', glass: '#ffffff' }, { id: 'c', plan: p(10, 28, -62, -34.4), h: 30, wall: '#0083cb', glass: '#fef080' }],
  ground: [{ kind: 'road', line: [[0, 8], [0, -70]], width: 12 }], props: [{ kind: 'person', x: 2, z: -16 }, { kind: 'tree', x: -7.5, z: -30 }, { kind: 'car', x: 3, z: -40 }],
  camera: { photo: { x: 0, z: 0, look: 0, tilt: 8, fov: 50 }, to: { fov: 24, az: 14, el: 28, dist: 520, target: [0, 20, 0] } } });
