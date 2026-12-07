// t_cut_roads.js — 0.18.0 시험 장면(실제 장소가 아닌 시험 값). 꺾은선 길 3개: 건물 사이로 비스듬히 지나가는 골목(폭 6m), 그 골목과 엇갈리는 길(폭 4m),
// 폭이 좁아 걸러지는 길(폭 2m). 벽 색을 적지 않은 건물 1채(하양 색종이). 바라는 결과: 겹침 0, 「그린 길 2개, 폭이 4m보다 좁아 거른 길 1개」, 「하양 색종이 1채」.
// 엔진(cut.js, appear.js)을 고친 뒤 이 폴더의 t_cut_*.js를 모두 찍어 본다: shoot.py <파일> --still 0 <가운데> <마지막>
import { cut } from '/engine/cut.js';
export default cut({ title: '꺾은선 길', seconds: 8, scale: 1.4, source: '시험 값',
  buildings: [{ id: 'a', x0: -40, x1: -18, zN: -24, zS: -6, h: 12, wall: '#d9c9a8' }, { id: 'b', x0: 10, x1: 36, zN: -26, zS: -8, h: 9, wall: '#8a5a36' },
    { id: 'c', x0: -38, x1: -14, zN: 8, zS: 24, h: 7 }, { id: 'd', x0: 14, x1: 38, zN: 10, zS: 26, h: 15, wall: '#9a5240' }],
  ground: [{ kind: 'road', line: [[-6, -34], [-2, -10], [4, 6], [8, 34]], width: 6, label: '골목' }, { kind: 'road', line: [[-46, 0], [0, -2], [46, 2]], width: 4 },
    { kind: 'walk', line: [[-46, 30], [46, 32]], width: 2 }],
  camera: { from: { fov: 22, az: 16, el: 24, dist: 160, target: [0, 6, 0] }, mid: { fov: 15, az: 10, el: 40, dist: 520, target: [0, 8, 0] }, to: { fov: 15, az: 4, el: 42, dist: 520, target: [0, 8, 0] } } });
