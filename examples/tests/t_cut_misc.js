// t_cut_misc.js — 0.17.6 시험 장면(실제 장소가 아닌 시험 값). 통로가 닿는 기와집(passage), 바뀔 건물(replaced), 건물이 나타나는 컷의 행각(row)과 담장(wall), walk·water 바닥과 구역 이름. 바라는 결과: 겹침 0, 이름표는 건물이 선 뒤에 놓인다.
// 엔진(cut.js, appear.js)을 고친 뒤 이 폴더의 t_cut_*.js를 모두 찍어 본다: shoot.py <파일> --still 0 <가운데> <마지막>
import { cut } from '/engine/cut.js';
export default cut({ title: '갈래 시험', seconds: 9, scale: 1.6, source: '시험 값',
  buildings: [
    { id: 'a', name: '통로 건물', label: '전시관', x0: -20, x1: 10, zN: -20, zS: -4, h: 12, roof: 'gable', wall: '#7a5632', wallName: '갈색', glass: '#a9805a', passage: true, west: 'building', east: 'building' },
    { id: 'b', name: '바뀔 건물', x0: 16, x1: 30, zN: -18, zS: -6, h: 8, wall: '#d9c9a8', glass: '#33393c', replaced: true, west: 'building', east: 'building' } ],
  rows: [{ id: 'r1', kind: 'row', name: '앞뒤 행각', x0: -36, x1: -32, zN: -30, zS: 6, h: 6, wall: '#b8473a', wallName: '빨강' }, { id: 'w1', kind: 'wall', name: '뒤 담장', x0: -30, x1: 34, zN: -34, zS: -32, h: 4 }],
  ground: [{ kind: 'walk', x0: -30, x1: 34, zN: 2, zS: 10 }, { kind: 'water', x0: -30, x1: 34, zN: 12, zS: 18, label: '개울' }],
  props: [{ kind: 'person', x: 0, z: 22 }],
  camera: { from: { fov: 22, az: 20, el: 18, dist: 220, target: [0, 8, -6] }, mid: { fov: 16, az: 12, el: 30, dist: 480, target: [0, 10, -10] }, to: { fov: 16, az: 4, el: 45, dist: 500, target: [0, 10, -10] } } });
