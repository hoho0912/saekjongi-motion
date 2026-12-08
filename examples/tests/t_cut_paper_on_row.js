// t_cut_paper_on_row.js — 시험 장면(실제 장소가 아닌 시험 값). 앞모습 종이가 눕는 곳에 담장이 서 있다.
// 바라는 결과: 찍기 전에 엔진이 멈춘다(앞모습 종이가 눕는 곳에 행각·담장이 있습니다)
import { cut } from '/engine/cut.js';
export default cut({ title: '담장 위로 눕는 앞모습 종이', seconds: 7, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'f', name: '앞모습', x0: -6, x1: 6, zN: 0, zS: 4, h: 8, wall: '#b0623e', glass: '#4a5560', west: 'building', east: 'building' }],
  rows: [{ id: 'r1', kind: 'wall', x0: -6, x1: 6, zN: -2, zS: -1.5, h: 3, roof: '#4a4c50' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 460, target: [0, 6, 0] } } });
