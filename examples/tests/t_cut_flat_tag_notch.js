// t_cut_flat_tag_notch.js — 시험 장면(실제 장소가 아닌 시험 값). ㄱ자 평면의 바닥 표시 건물(flat)이 있고, 그 빈 안쪽(둘레 네모의 가운데)에 세우는 상자가 있다.
// 바라는 결과: 모든 프레임 겹침 0, 경고 0. 이름표가 상자가 선 곳이 아니라 ㄱ자 윤곽 안의 띠 위에 놓인다
import { cut } from '/engine/cut.js';
export default cut({ title: 'ㄱ자 바닥 표시 건물의 이름표', seconds: 7, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'b', name: '상자', x0: -9, x1: 3, zN: -3, zS: 9, h: 10, wall: '#b0623e', glass: '#4a5560' },
    { id: 'f', name: 'ㄱ자 바닥', label: '별관', flat: true, plan: [[-12, -12], [12, -12], [12, 12], [6, 12], [6, -6], [-12, -6]], wall: '#7a5632', wallName: '갈색' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 520, target: [0, 6, 0] } } });
