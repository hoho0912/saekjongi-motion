// t_cut_bad_line.js — 0.18.0 시험 장면(잘못된 자료). 꺾은선 길에 폭(width)이 없다. 바라는 결과: 찍기 전에 멈춘다(「line에는 길의 폭 width(m)를 적습니다」).
import { cut } from '/engine/cut.js';
export default cut({ title: '폭이 없는 길', seconds: 7, scale: 1.6, source: '시험 값',
  buildings: [{ id: 'a', x0: -10, x1: 10, zN: -8, zS: 6, h: 20, wall: '#d9c9a8' }],
  ground: [{ kind: 'road', line: [[-20, 10], [20, 12]] }],
  camera: { from: { fov: 22, az: 20, el: 18, dist: 200, target: [0, 10, 0] }, mid: { fov: 16, az: 12, el: 30, dist: 420, target: [0, 12, 0] }, to: { fov: 16, az: 4, el: 34, dist: 440, target: [0, 12, 0] } } });
