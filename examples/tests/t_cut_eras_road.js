// t_cut_eras_road.js — 시기가 있는 컷에서 길 구역의 바로 옆에 그 시기의 건물이 서는 시험 장면. 두 시기 모두 길이 끊기지 않고 보여야 한다
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0
import { cut } from '/engine/cut.js';
const A = '앞', B = '뒤';
export default cut({ title: '시기와 길', seconds: 12, scale: 1.6, source: '실제 자료가 아닌 시험 값', eras: [A, B],
  buildings: [{ id: 'a', x0: -26, x1: -6.5, zN: -14, zS: 12, h: 16, wall: '#0083cb', glass: '#ffffff', era: A, until: A }, { id: 'b', x0: 6.5, x1: 26, zN: -14, zS: 12, h: 12, wall: '#e71b24', glass: '#ffffff', era: A, until: A },
    { id: 'c', roof: 'gable', x0: -14, x1: -5.4, zN: -14, zS: 12, h: 6, wall: '#986436', glass: '#ffffff', era: B }, { id: 'd', roof: 'gable', x0: 5.4, x1: 14, zN: -14, zS: 12, h: 6, wall: '#986436', glass: '#ffffff', era: B }],
  ground: [{ kind: 'road', x0: -5.5, x1: 5.5, zN: -20, zS: 18, until: A }, { kind: 'yard', x0: -4, x1: 4, zN: -20, zS: 18, color: '#ca952e', era: B }],
  camera: { from: { fov: 24, az: 10, el: 30, dist: 190, target: [0, 6, 4] }, mid: { fov: 22, az: 8, el: 36, dist: 260, target: [0, 6, 0] }, to: { fov: 22, az: 5, el: 42, dist: 300, target: [0, 4, 0] } } });
