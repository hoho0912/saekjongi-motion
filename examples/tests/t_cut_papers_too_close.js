// t_cut_papers_too_close.js — 시험 장면(실제 장소가 아닌 시험 값). 앞모습 종이 2장의 접힌 선 사이가 3.5mm다. 뒤 종이를 카드에 붙일 곳이 3mm도 남지 않는다.
// 바라는 결과: 찍기 전에 멈춘다(「카드에 붙일 곳(3mm 이상)이 남지 않습니다」)
import { cut } from '/engine/cut.js';
export default cut({ title: '너무 가까운 앞뒤 앞모습 종이', seconds: 8, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'back', name: '뒤 종이', x0: -12, x1: 8, zN: -10, zS: -4, h: 10, wall: '#cfcac0', glass: '#4a5560', west: 'building', east: 'building' },
    { id: 'front', name: '앞 종이', x0: -10, x1: 10, zN: -6, zS: -1.5, h: 12, wall: '#b0623e', glass: '#4a5560', west: 'building', east: 'building' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 520, target: [0, 6, 0] } } });
