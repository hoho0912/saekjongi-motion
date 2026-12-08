// t_cut_mid_top.js — 시험 장면(실제 장소가 아닌 시험 값). 끝 카메라(to)에는 높은 건물이 다 들어오지만, 카메라가 mid를 지나는 동안에는 꼭대기가 화면 위로 나간다.
// 바라는 결과: 엔진 경고 1개(카메라가 mid를 지나는 동안 건물 꼭대기가 화면 밖). 겹침 0
import { cut } from '/engine/cut.js';
export default cut({ title: 'mid 화면에서 꼭대기가 잘리는 높은 건물', seconds: 6, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'a', name: '높은 건물', x0: -5, x1: 5, zN: -5, zS: 5, h: 80, wall: '#cfcac0', glass: '#4a5560' },
    { id: 'b', name: '낮은 건물', x0: 9, x1: 19, zN: -5, zS: 5, h: 8, wall: '#b0623e', glass: '#4a5560' }],
  camera: { from: { fov: 22, az: 18, el: 24, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 18, dist: 300, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 24, dist: 760, target: [0, 50, 0] } } });
