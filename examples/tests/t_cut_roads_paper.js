// t_cut_roads_paper.js — 0.18.0 시험 장면(실제 장소가 아닌 시험 값). 양옆이 맞닿은 세 건물(가운데가 앞모습 종이)의 바로 앞을 꺾은선 길이 지나가고, 그 길 위에 차가 놓인다.
// 0프레임에 앞모습 종이가 누워 있는 곳을 길이 지나간다. 바라는 결과: 겹침 0(누운 종이·길 띠·차가 서로 뚫지 않는다).
// 엔진(cut.js, appear.js)을 고친 뒤 이 폴더의 t_cut_*.js를 모두 찍어 본다: shoot.py <파일> --still 0 <가운데> <마지막>
import { cut } from '/engine/cut.js';
export default cut({ title: '앞모습 종이 앞의 길', seconds: 8, scale: 1.4, source: '시험 값',
  buildings: [{ id: 'w', x0: -30, x1: -12, zN: -14, zS: 0, h: 10, wall: '#d9c9a8', east: 'building' }, { id: 'm', x0: -12, x1: 6, zN: -12, zS: 0, h: 8, wall: '#8a5a36', west: 'building', east: 'building' },
    { id: 'e', x0: 6, x1: 26, zN: -15, zS: 0, h: 12, wall: '#9a5240', west: 'building' }],
  ground: [{ kind: 'road', line: [[-44, 9], [0, 8], [40, 11]], width: 6 }],
  props: [{ kind: 'car', x: 20, z: 10 }],
  camera: { from: { fov: 22, az: 16, el: 24, dist: 150, target: [-4, 6, 4] }, mid: { fov: 15, az: 10, el: 40, dist: 470, target: [0, 8, 0] }, to: { fov: 15, az: 4, el: 30, dist: 470, target: [0, 8, 0] } } });
