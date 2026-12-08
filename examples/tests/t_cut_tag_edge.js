// t_cut_tag_edge.js — 시험 장면(실제 장소가 아닌 시험 값). 건물보다 훨씬 긴 이름표가 건물 앞 바닥에 놓인다.
// 바라는 결과: 이름표가 카드 안에 놓인다(엔진이 카드를 가로로 늘린다). 겹침 0, 경고 0
import { cut } from '/engine/cut.js';
export default cut({ title: '카드보다 긴 이름표', seconds: 6, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'h', name: '기와집', label: '아주 긴 이름을 가진 기와집 건물', x0: -5, x1: 5, zN: -5, zS: 5, h: 7, roof: 'hip', wall: '#7a5632', wallName: '갈색', glass: '#a9805a' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 460, target: [0, 6, 0] } } });
