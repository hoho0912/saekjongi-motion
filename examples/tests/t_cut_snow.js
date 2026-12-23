// t_cut_snow.js — 눈(snow)의 시험 장면. 둥근 나무와 차에 쌓인 눈, 하늘 색을 적지 않은 때(연파랑)
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0
import { cut } from '/engine/cut.js';
export default cut({ title: '눈', snow: true, seconds: 9, scale: 1.6, source: '실제 자료가 아닌 시험 값', sky: { h: 26 },
  buildings: [{ id: 'a', x0: -20, x1: -4, zN: -10, zS: 4, h: 14, wall: '#a0573a', wallName: '갈색', glass: '#33393c' }, { id: 'b', roof: 'hip', x0: 6, x1: 22, zN: -10, zS: 2, h: 8, wall: '#7a5632', wallName: '갈색', glass: '#a9805a' }],
  ground: [{ kind: 'road', x0: -30, x1: 32, zN: 14, zS: 22 }],
  props: [{ kind: 'fir', x: 28, z: 6 }, { kind: 'tree', x: -26, z: 6 }, { kind: 'snowman', x: 1, z: 8 }, { kind: 'person', x: 6, z: 25 }, { kind: 'car', x: -12, z: 18 }],
  camera: { from: { fov: 22, az: 18, el: 18, dist: 200, target: [0, 8, 4] }, mid: { fov: 18, az: 12, el: 24, dist: 330, target: [0, 12, 4] }, to: { fov: 18, az: 6, el: 28, dist: 400, target: [0, 14, 4] } } });
