// t_cut_bad_frame.js — 0.17.6 시험 장면. 끝 카메라가 너무 가까워 카드 모서리가 화면 밖이다. 바라는 결과: 찍기 전에 「camera.to(카드 전체 화면)에 카드 모서리 …곳이 화면 밖입니다」로 멈춘다(고치기 전에는 오류 없이 찍었다).
// 엔진(cut.js, appear.js)을 고친 뒤 이 폴더의 t_cut_*.js를 모두 찍어 본다: shoot.py <파일> --still 0 <가운데> <마지막>
import { cut } from '/engine/cut.js';
export default cut({ title: '건물 1채', seconds: 7, scale: 1.6, source: '시험 값',
  buildings: [{ id: 'a', name: '한 채', label: '본관', x0: -10, x1: 10, zN: -8, zS: 6, h: 20, wall: '#d9c9a8', glass: '#33393c', shop: '#d0302a' }],
  camera: { from: { fov: 22, az: 20, el: 18, dist: 200, target: [0, 10, 0] }, mid: { fov: 16, az: 12, el: 30, dist: 420, target: [0, 12, 0] }, to: { fov: 16, az: 4, el: 34, dist: 120, target: [0, 12, 0] } } });
