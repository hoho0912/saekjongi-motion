// t_cut_after_box_lo.js — 0.17.6 시험 장면(실제 장소가 아닌 시험 값). 바뀌는 컷에서 그 터에 서는 건물이 이름표가 있는 기와지붕 상자(낮은 카메라). 바라는 결과: 겹침 0, 「박물관」 이름표는 옛 건물이 흩어지기 전에 보이지 않는다(고치기 전에는 옛 건물의 이름표와 겹침 126).
// 엔진(cut.js, appear.js)을 고친 뒤 이 폴더의 t_cut_*.js를 모두 찍어 본다: shoot.py <파일> --still 0 <가운데> <마지막>
import { cut } from '/engine/cut.js';
export default cut({ title: '그 터에 서는 상자', seconds: 10, scale: 1.6, source: '시험 값',
  buildings: [
    { id: 'old', name: '옛 건물', label: '청사', x0: -20, x1: 20, zN: -14, zS: 0, h: 20, wall: '#b8b8b2', glass: '#33393c', gone: { at: 1.5, why: '헐림' } },
    { id: 'new', name: '새 건물', label: '박물관', x0: -14, x1: 14, zN: -10, zS: -1, h: 9, roof: 'hip', wall: '#7a5632', wallName: '갈색', glass: '#a9805a', after: 'old' },
    { id: 'hall', name: '전각', x0: -16, x1: 16, zN: -46, zS: -30, h: 16, roof: 'hipgable', wall: '#b8473a', wallName: '빨강', glass: '#7a5632' } ],
  rows: [{ id: 'ww', kind: 'wall', name: '서쪽 담장', x0: -41, x1: -38, zN: -50, zS: 4, h: 4 }],
  ground: [{ kind: 'yard', x0: -36, x1: 36, zN: 8, zS: 20, color: '#d9c9a8' }],
  camera: { from: { fov: 22, az: 18, el: 20, dist: 240, target: [0, 10, 0] }, mid: { fov: 16, az: 10, el: 32, dist: 560, target: [0, 12, -14] }, to: { fov: 16, az: 4, el: 34, dist: 580, target: [0, 12, -14] } } });
