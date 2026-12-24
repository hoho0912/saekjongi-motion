// t_props.js — 작은 종이 시험 화면: 비행기, 바람자루, 동상, 꽃, 가로등과 돌려 세우기(turn). 실제 장소가 아니다
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0
import { cut } from '/engine/cut.js';
export default cut({ title: '작은 종이 시험', seconds: 7, scale: 2, source: '시험 화면이어서 자료가 없다', when: { season: 'summer', time: 'evening' },
  buildings: [{ id: 'a', x0: -40, x1: -18, zN: -24, zS: -10, h: 12, wall: '#ffc900', glass: '#0083cb' }, { id: 'b', x0: 16, x1: 38, zN: -24, zS: -10, h: 9, wall: '#e71b24', glass: '#ffffff' }],
  ground: [{ kind: 'road', x0: -46, x1: 46, zN: 26, zS: 34 }, { kind: 'grass', x0: -46, x1: 46, zN: 0, zS: 24 }],
  props: [{ kind: 'plane', x: -26, z: 12 }, { kind: 'plane', x: 20, z: 12, turn: 25, size: 0.7, color: '#e71b24' }, { kind: 'windsock', x: -4, z: 16 }, { kind: 'statue', x: 4, z: 18 }, { kind: 'statue', x: 0, z: -14, color: '#989698', turn: -20 }, { kind: 'flower', x: 38, z: 18 }, { kind: 'lamp', x: -44, z: 22 }, { kind: 'lamp', x: 42, z: 2 }],
  camera: { from: { fov: 24, az: 14, el: 16, dist: 240, target: [0, 8, 10] }, mid: { fov: 24, az: 5, el: 20, dist: 300, target: [0, 8, 4] }, to: { fov: 24, az: -7, el: 24, dist: 380, target: [0, 8, 2] } } });
