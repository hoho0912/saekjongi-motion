// t_cut_paper_over_box.js — 0.17.6 시험 장면(실제 장소가 아닌 시험 값). 앞모습 종이가 눕는 곳에 평지붕 상자. 바라는 결과: 찍기 전에 「앞모습 종이 p1가 눕는 곳에 접은 상자 bk가 있습니다」로 멈춘다
// 엔진(cut.js, appear.js)을 고친 뒤 이 폴더의 t_cut_*.js를 모두 찍어 본다: shoot.py <파일> --still 0 <가운데> <마지막>
import { cut } from '/engine/cut.js';
export default cut({ title: '앞모습 종이 뒤의 평지붕 상자', seconds: 9, scale: 1.6, source: '시험 값',
  buildings: [
    { id: 'p1', name: '줄 1', x0: -20, x1: -6, zN: -8, zS: 4, h: 16, wall: '#a0573a', glass: '#33393c', west: 'building', east: 'building' },
    { id: 'p2', name: '줄 2', x0: -6, x1: 8, zN: -8, zS: 4, h: 14, wall: '#2c5aa0', glass: '#e8e0d0', west: 'building', east: 'building' },
    { id: 'w', name: '서쪽', x0: -34, x1: -20, zN: -8, zS: 4, h: 12, wall: '#d9c9a8', glass: '#33393c', east: 'building' },
    { id: 'e', name: '동쪽', x0: 8, x1: 22, zN: -8, zS: 4, h: 12, wall: '#d9c9a8', glass: '#33393c', west: 'building' },
    { id: 'bk', name: '뒤 상자', x0: -12, x1: 2, zN: -18, zS: -10, h: 6, wall: '#8f8f8a', glass: '#33393c' } ],
  ground: [{ kind: 'road', x0: -40, x1: 30, zN: 8, zS: 18 }],
  camera: { from: { fov: 22, az: 20, el: 16, dist: 220, target: [0, 8, 0] }, mid: { fov: 16, az: 12, el: 30, dist: 480, target: [0, 10, -6] }, to: { fov: 16, az: 4, el: 34, dist: 500, target: [0, 10, -6] } } });
