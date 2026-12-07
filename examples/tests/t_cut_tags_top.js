// t_cut_tags_top.js — 0.17.6 시험 장면(실제 장소가 아닌 시험 값). 끝 카메라가 위에서 보는(높이각 50도) 건물이 나타나는 컷. 앞모습 종이 앞의 바닥 이름표, 지붕 위 이름표. 바라는 결과: 겹침 0, 바닥 이름표는 그 건물의 색이 붙은 뒤에 붙인 부분 밖에 평평하게 놓인다
// 엔진(cut.js, appear.js)을 고친 뒤 이 폴더의 t_cut_*.js를 모두 찍어 본다: shoot.py <파일> --still 0 <가운데> <마지막>
// cut_block.js — 컷 자료 층(cut.js)의 본보기. 새 컷의 장면 파일은 이 모양으로 쓴다: 그곳에 있는 것만 적고, 만드는 법과 움직임은 적지 않는다.
// 건물과 낱말은 실제 장소가 아닌 시험 화면이다(수는 m). 엔진이 정하는 것을 한 카드에서 보이려고 건물의 종류를 섞었다:
//   옆면이 드러난 건물(접은 상자), 양옆이 이웃에 맞닿은 건물 3채(앞모습 종이), 높은 건물(아래부터 쌓아 붙이기), 창이 많은 건물(창 조각 덧붙이기),
//   기와지붕 3가지(hip 우진각, gable 맞배, hipgable 팔작). 없어지는 건물과 그 터에 서는 건물은 cut_change.js에 있다
import { cut } from '/engine/cut.js';
export default cut({ title: '컷 자료 본보기', seconds: 9, scale: 1.6,
  source: '실제 자료가 아닌 시험 값',
  buildings: [
    { id: 't1', name: '높은 건물', label: '본관', x0: -60, x1: -36, zN: -20, zS: 4, h: 70, wall: '#d9c9a8', glass: '#33393c', shop: '#4a4a48' },
    { id: 'r1', name: '줄 1', x0: -30, x1: -18, zN: -8, zS: 4, h: 14, wall: '#a0573a', wallName: '갈색', glass: '#33393c', west: 'road', east: 'building' },
    { id: 'r2', name: '줄 2', label: '가게', x0: -18, x1: -6, zN: -8, zS: 4, h: 18, wall: '#e8e0d0', glass: '#33393c', shop: '#d0302a', west: 'building', east: 'building' },
    { id: 'r3', name: '줄 3', label: '은행', x0: -6, x1: 8, zN: -8, zS: 4, h: 12, wall: '#2c5aa0', wallName: '파랑', glass: '#e8e0d0', west: 'building', east: 'building' },
    { id: 'r4', name: '줄 4', label: '별관', x0: 8, x1: 24, zN: -8, zS: 4, h: 16, wall: '#8f8f8a', glass: '#33393c', west: 'building', east: 'building' },
    { id: 'r5', name: '줄 5', x0: 24, x1: 44, zN: -8, zS: 4, h: 22, wall: '#c4b89c', glass: '#33393c', shop: '#2e8b57', west: 'building', east: 'yard' },
    { id: 'h1', name: '우진각', x0: -58, x1: -40, zN: -44, zS: -30, h: 9, roof: 'hip', wall: '#7a5632', wallName: '갈색', glass: '#a9805a', shop: '#a8a49c' },
    { id: 'h2', name: '맞배', x0: -32, x1: -18, zN: -42, zS: -30, h: 8, roof: 'gable', wall: '#7a5632', wallName: '갈색', glass: '#a9805a', shop: '#a8a49c' },
    { id: 'h3', name: '팔작', x0: -10, x1: 10, zN: -46, zS: -30, h: 10, roof: 'hipgable', wall: '#b8473a', wallName: '빨강', glass: '#a9805a', shop: '#a8a49c' },
    { id: 'g1', name: '낮은 건물', x0: 20, x1: 36, zN: -44, zS: -30, h: 15, wall: '#8f8f8a', glass: '#33393c' },
    { id: 'g2', name: '맞배 2', x0: 44, x1: 58, zN: -44, zS: -30, h: 9, roof: 'gable', wall: '#7a5632', wallName: '갈색', glass: '#a9805a' },
  ],
  ground: [{ kind: 'road', x0: -66, x1: 64, zN: 12, zS: 26, label: '큰길' }, { kind: 'grass', x0: 48, x1: 62, zN: -12, zS: 4 }],
  props: [{ kind: 'car', x: -20, z: 19, color: '#f0c020' }, { kind: 'car', x: 30, z: 20, color: '#2c5aa0', size: 1.6 }, { kind: 'tree', x: 55, z: -4 }, { kind: 'person', x: 0, z: 34 }, { kind: 'person', x: -44, z: 33, color: '#2e8b57' }],
  camera: { from: { fov: 22, az: 20, el: 16, dist: 260, target: [10, 8, 6] }, mid: { fov: 16, az: 12, el: 30, dist: 620, target: [0, 20, -10] }, to: { fov: 16, az: 4, el: 50, dist: 640, target: [0, 20, -10] } } });
