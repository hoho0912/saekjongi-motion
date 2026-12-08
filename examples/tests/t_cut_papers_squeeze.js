// t_cut_papers_squeeze.js — 시험 장면(실제 장소가 아닌 시험 값). 양옆이 맞닿은 건물 8채가 한 줄로 서고(가운데 6채가 앞모습 종이), 컷 길이가 제 간격(0.3초)으로 일어나기에는 짧다.
// 바라는 결과: 멈추지 않고 종이와 상자의 간격을 같은 비로 줄여 찍는다. 모든 프레임 겹침 0, 경고 0
import { cut } from '/engine/cut.js';
export default cut({ title: '간격을 줄여 일어나는 앞모습 종이', seconds: 6.2, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'p1', name: '줄 1', x0: -40, x1: -30, zN: -8, zS: 4, h: 12, wall: '#a0573a', glass: '#33393c', west: 'road', east: 'building' },
    { id: 'p2', name: '줄 2', x0: -30, x1: -20, zN: -8, zS: 4, h: 15, wall: '#e8e0d0', glass: '#33393c', west: 'building', east: 'building' },
    { id: 'p3', name: '줄 3', x0: -20, x1: -10, zN: -8, zS: 4, h: 18, wall: '#8f8f8a', glass: '#33393c', west: 'building', east: 'building' },
    { id: 'p4', name: '줄 4', x0: -10, x1: 0, zN: -8, zS: 4, h: 12, wall: '#c4b89c', glass: '#33393c', west: 'building', east: 'building' },
    { id: 'p5', name: '줄 5', x0: 0, x1: 10, zN: -8, zS: 4, h: 15, wall: '#a0573a', glass: '#33393c', west: 'building', east: 'building' },
    { id: 'p6', name: '줄 6', x0: 10, x1: 20, zN: -8, zS: 4, h: 18, wall: '#e8e0d0', glass: '#33393c', west: 'building', east: 'building' },
    { id: 'p7', name: '줄 7', x0: 20, x1: 30, zN: -8, zS: 4, h: 12, wall: '#8f8f8a', glass: '#33393c', west: 'building', east: 'building' },
    { id: 'p8', name: '줄 8', x0: 30, x1: 40, zN: -8, zS: 4, h: 15, wall: '#c4b89c', glass: '#33393c', west: 'building', east: 'road' }],
  camera: { from: { fov: 22, az: 18, el: 30, dist: 260, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 40, dist: 520, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 46, dist: 640, target: [0, 6, 0] } } });
