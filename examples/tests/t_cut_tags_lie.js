// t_cut_tags_lie.js — 시험 장면(실제 장소가 아닌 시험 값). 앞모습 종이가 눕는 곳에 이름이 있는 구역(마당)과 이름이 있는 꺾은선 길이 있다.
// 바라는 결과: 모든 프레임 겹침 0. 구역 이름표와 길 이름표는 앞 종이가 다 일어난 뒤에 놓인다.
//   엔진 경고 1개: 구역(마당)이 끝 카메라에서 서 있는 종이 뒤에 다 가려, 구역 안에 이름표를 옮길 곳이 없다
import { cut } from '/engine/cut.js';
export default cut({ title: '눕는 종이 밑의 구역·길 이름표', seconds: 7, scale: 1.4, source: '시험 값',
  buildings: [{ id: 'p', name: '앞 종이', x0: -10, x1: 10, zN: -2, zS: 4, h: 16, wall: '#b0623e', glass: '#4a5560', west: 'building', east: 'building' }],
  ground: [{ kind: 'yard', x0: -10, x1: 10, zN: -8, zS: -3, label: '마당' }, { kind: 'road', line: [[-30, -11], [30, -11]], width: 4, label: '뒷길' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 520, target: [0, 6, 0] } } });
