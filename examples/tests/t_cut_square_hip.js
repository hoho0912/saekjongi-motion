// t_cut_square_hip.js — 시험 장면(실제 장소가 아닌 시험 값). 우진각 지붕 상자 3채: 바닥이 정사각형(10×10m), 거의 정사각형(10×10.5m), 긴 네모(16×8m).
// 바라는 결과: 겹침 0, 경고 0. 세 지붕 모두 비탈 4장이 보인다(정사각형과 거의 정사각형은 긴 비탈도 세모가 된다).
import { cut } from '/engine/cut.js';
export default cut({ title: '정사각형 우진각 지붕', seconds: 7, scale: 1.6, source: '시험 값',
  buildings: [
    { id: 'sq', name: '정사각형', label: '정사각', x0: -34, x1: -24, zN: -5, zS: 5, h: 8, roof: 'hip', wall: '#d9c9a8', glass: '#33393c', west: 'yard', east: 'yard' },
    { id: 'nsq', name: '거의 정사각형', label: '거의', x0: -5, x1: 5, zN: -5.25, zS: 5.25, h: 8, roof: 'hip', wall: '#a0573a', wallName: '갈색', glass: '#33393c', west: 'yard', east: 'yard' },
    { id: 'rect', name: '긴 네모', label: '긴 네모', x0: 18, x1: 34, zN: -4, zS: 4, h: 8, roof: 'hip', wall: '#d9c9a8', glass: '#33393c', west: 'yard', east: 'yard' }],
  camera: { from: { fov: 22, az: 20, el: 30, dist: 260, target: [0, 6, 0] }, mid: { fov: 18, az: 12, el: 44, dist: 420, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 50, dist: 460, target: [0, 6, 0] } } });
