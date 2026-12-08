// t_cut_flat_tag_lie.js — 시험 장면(실제 장소가 아닌 시험 값). 앞모습 종이가 눕는 곳에, 이름표가 있고 높이(h)를 적지 않은 바닥 표시 건물(flat)이 있다. 그 건물의 area는 놓인 면적보다 크다.
// 바라는 결과: 모든 프레임 겹침 0, 경고 0. h가 없어도 찍힌다. 이름표는 앞 종이가 다 일어난 뒤에 놓인다. 출력의 「자료 면적의 85%보다 작게 놓인 건물」이 1이다
import { cut } from '/engine/cut.js';
export default cut({ title: '눕는 종이 밑의 바닥 표시 건물 이름표', seconds: 7, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'p', name: '앞 종이', x0: -10, x1: 10, zN: -2, zS: 4, h: 12, wall: '#b0623e', glass: '#4a5560', west: 'building', east: 'building' },
    { id: 'f', name: '뒤 바닥', label: '뒤채', flat: true, x0: -8, x1: 8, zN: -10, zS: -3, area: 500, wall: '#7a5632', wallName: '갈색' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 520, target: [0, 6, 0] } } });
