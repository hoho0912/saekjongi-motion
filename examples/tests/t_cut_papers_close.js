// t_cut_papers_close.js — 시험 장면(실제 장소가 아닌 시험 값). 이름표가 있는 앞모습 종이 2장이 앞뒤로 놓이고 접힌 선 사이가 7.0mm다(카드에 붙인 부분 8mm보다 가깝다).
// 바라는 결과: 모든 프레임 겹침 0, 경고 0. 뒤 종이의 붙인 부분이 6.4mm로 줄고, 뒤 종이의 이름표는 앞 종이의 접힌 선 위에 놓이지 않고, 종이 양옆에 빈 곳이 없어 앞면에 붙으며 앞 종이 위로 보인다(이름표 ground 1, face 1)
import { cut } from '/engine/cut.js';
export default cut({ title: '가까이 앞뒤로 놓인 앞모습 종이', seconds: 8, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'back', name: '뒤 종이', label: '뒤집', x0: -12, x1: 8, zN: -10, zS: -4, h: 16, wall: '#cfcac0', glass: '#4a5560', west: 'building', east: 'building' },
    { id: 'front', name: '앞 종이', label: '앞집', x0: -10, x1: 10, zN: -3, zS: 1, h: 12, wall: '#b0623e', glass: '#4a5560', west: 'building', east: 'building' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 520, target: [0, 6, 0] } } });
