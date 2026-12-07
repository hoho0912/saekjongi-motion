// t_cut_south_tag.js — 0.17.6 시험 장면(실제 장소가 아닌 시험 값). 카드 남쪽 끝의 앞모습 종이에 위에서 보는 바닥 이름표. 바라는 결과: 겹침 0, 「우체국」 이름표가 카드 위에 놓인다(고치기 전에는 카드 밖 허공).
// 엔진(cut.js, appear.js)을 고친 뒤 이 폴더의 t_cut_*.js를 모두 찍어 본다: shoot.py <파일> --still 0 <가운데> <마지막>
import { cut } from '/engine/cut.js';
export default cut({ title: '카드 남쪽 끝의 앞모습 종이 이름표', seconds: 8, scale: 1.6, source: '시험 값',
  buildings: [
    { id: 'w', name: '서쪽', x0: -34, x1: -20, zN: -8, zS: 4, h: 12, wall: '#d9c9a8', glass: '#33393c', east: 'building' },
    { id: 'p', name: '가운데', label: '우체국', x0: -20, x1: -4, zN: -8, zS: 4, h: 14, wall: '#a0573a', glass: '#33393c', west: 'building', east: 'building' },
    { id: 'e', name: '동쪽', label: '은행', x0: -4, x1: 10, zN: -8, zS: 4, h: 12, wall: '#2c5aa0', glass: '#e8e0d0', west: 'building' } ],
  ground: [{ kind: 'road', x0: -40, x1: 16, zN: -20, zS: -12 }],
  camera: { from: { fov: 22, az: 20, el: 18, dist: 200, target: [-10, 8, 0] }, mid: { fov: 16, az: 12, el: 36, dist: 420, target: [-10, 8, 0] }, to: { fov: 16, az: 4, el: 52, dist: 440, target: [-10, 8, 0] } } });
