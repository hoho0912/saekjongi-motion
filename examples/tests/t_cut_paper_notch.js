// t_cut_paper_notch.js — 시험 장면(실제 장소가 아닌 시험 값). 앞모습 종이가 ㄱ자 평면 건물의 비어 있는 안쪽으로 눕는다(둘레 네모는 겹치지만 평면은 겹치지 않는다).
// 바라는 결과: 멈추지 않고 모든 프레임 겹침 0
import { cut } from '/engine/cut.js';
export default cut({ title: 'ㄱ자 안쪽으로 눕는 앞모습 종이', seconds: 8, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'L', name: 'ㄱ자', plan: [[-14, -16], [14, -16], [14, -10], [-4, -10], [-4, 4], [-14, 4]], h: 6, wall: '#e4e2dc', glass: '#4a5560' },
    { id: 'f', name: '앞모습', x0: 1, x1: 11, zN: 0, zS: 4, h: 6, wall: '#b0623e', glass: '#4a5560', west: 'building', east: 'building' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 460, target: [0, 6, 0] } } });
