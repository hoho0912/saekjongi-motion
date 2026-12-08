// t_cut_papers_behind.js — 시험 장면(실제 장소가 아닌 시험 값). 앞모습 종이 2장이 앞뒤로 놓이고, 앞 종이가 누운 곳에 뒤 종이의 접힌 선이 있다.
// 바라는 결과: 모든 프레임 겹침 0. 앞 종이가 뒤 종이 위에 누웠다가 먼저 일어난다
import { cut } from '/engine/cut.js';
export default cut({ title: '앞뒤로 놓인 앞모습 종이', seconds: 7, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'back', name: '뒤 종이', x0: -12, x1: 8, zN: -10, zS: -4, h: 10, wall: '#cfcac0', glass: '#4a5560', west: 'building', east: 'building' },
    { id: 'front', name: '앞 종이', x0: -10, x1: 10, zN: -2, zS: 4, h: 12, wall: '#b0623e', glass: '#4a5560', west: 'building', east: 'building' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 460, target: [0, 6, 0] } } });
