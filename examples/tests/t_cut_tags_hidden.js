// t_cut_tags_hidden.js — 시험 장면(실제 장소가 아닌 시험 값). 이름이 있는 구역(마당)과 이름이 있는 꺾은선 길의 가운데가 끝 카메라에서 앞 건물에 가린다.
// 바라는 결과: 구역 이름표는 구역 안에서, 길 이름표는 길 위에서 건물에 가리지 않는 곳으로 옮겨 놓인다. 끝 화면에서 「마당」과 「뒷길」이 다 읽힌다. 모든 프레임 겹침 0, 경고 0
import { cut } from '/engine/cut.js';
export default cut({ title: '건물에 가리지 않게 옮기는 구역·길 이름표', seconds: 6, scale: 1.4, source: '시험 값',
  buildings: [{ id: 'a', name: '앞 건물', x0: -9, x1: 9, zN: 2, zS: 12, h: 22, wall: '#cfcac0', glass: '#4a5560' }],
  ground: [{ kind: 'yard', x0: -34, x1: 34, zN: -10, zS: -2, label: '마당' }, { kind: 'road', line: [[-36, -16], [36, -16]], width: 5, label: '뒷길' }],
  camera: { from: { fov: 22, az: 18, el: 26, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 32, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 36, dist: 480, target: [0, 6, 0] } } });
