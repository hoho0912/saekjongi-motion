// t_cut_snow_sky.js — 하늘 종이(sky)와 작은 종이의 시험 장면. 눈이 없는 하늘(구름)과 전나무, 눈사람, 둥근 나무를 함께 둔다
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0
import { cut } from '/engine/cut.js';
export default cut({ title: '하늘 종이', seconds: 9, scale: 1.6, source: '실제 자료가 아닌 시험 값', sky: { h: 26 },
  buildings: [{ id: 'a', x0: -20, x1: -4, zN: -10, zS: 4, h: 14, wall: '#a0573a', wallName: '갈색', glass: '#33393c' }, { id: 'b', roof: 'hip', x0: 6, x1: 22, zN: -10, zS: 2, h: 8, wall: '#7a5632', wallName: '갈색', glass: '#a9805a' }],
  ground: [{ kind: 'road', x0: -30, x1: 32, zN: 14, zS: 22 }],
  props: [{ kind: 'fir', x: 28, z: 6 }, { kind: 'tree', x: -26, z: 6 }, { kind: 'snowman', x: 1, z: 8 }, { kind: 'person', x: 6, z: 25 }],
  camera: { from: { fov: 22, az: 18, el: 18, dist: 200, target: [0, 8, 4] }, mid: { fov: 18, az: 12, el: 24, dist: 330, target: [0, 12, 4] }, to: { fov: 18, az: 6, el: 28, dist: 400, target: [0, 14, 4] } } });
