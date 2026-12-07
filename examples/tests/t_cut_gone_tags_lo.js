// t_cut_gone_tags_lo.js — 0.17.6 시험 장면(실제 장소가 아닌 시험 값). 바뀌는 컷(낮은 카메라). 없어지는 건물 3채에 세우는 이름표, 헐리는 건물에 우진각 지붕. 바라는 결과: 겹침 0, 이름표가 건물과 함께 흩어지고 타고 떼어져 올라간다, 헐린 기와집의 지붕이 카드에 남지 않는다.
// 엔진(cut.js, appear.js)을 고친 뒤 이 폴더의 t_cut_*.js를 모두 찍어 본다: shoot.py <파일> --still 0 <가운데> <마지막>
// cut_change.js — 바뀌는 컷의 본보기(cut.js). 없어지는 건물(gone)이나 그 터에 서는 건물(after)이 있으면 엔진은 그 컷을 바뀌는 컷으로 본다:
//   나머지 건물과 행각·담장은 처음부터 색이 붙은 채 서 있고, 없어지는 건물이 없어진 뒤 그 터에 서는 건물만 흰 종이로 나타나 색이 붙는다.
// 건물과 낱말은 실제 장소가 아닌 시험 화면이다(수는 m). 한 카드에서 엔진이 고르는 것을 보이려고 섞었다:
//   옛 건물(그 터에 다음 건물이 선다 → 흩어져 없어지기), 그 터에 서는 2단 기와지붕 문(hall2, 양옆이 행각에 맞닿아 앞모습 종이), 불탄 건물(타서 없어지기),
//   헐리고 터만 남는 건물(붙인 색종이 떼기 → 칼집으로 내려보내기), 처음부터 서 있는 전각(팔작), 좌우 행각(row)과 앞뒤로 긴 담장(wall)
import { cut } from '/engine/cut.js';
export default cut({ title: '바뀌는 컷 본보기', seconds: 10, scale: 1.6,
  source: '실제 자료가 아닌 시험 값',
  buildings: [
    { id: 'old', name: '옛 건물', label: '청사', x0: -20, x1: 20, zN: -14, zS: 0, h: 20, wall: '#b8b8b2', glass: '#33393c', shop: '#8f8f8a', gone: { at: 1.5, why: '헐림' } },
    { id: 'gate', name: '문', label: '정문', x0: -21, x1: 21, zN: 3, zS: 9, h: 18, roof: 'hall2', bays: 3, wall: '#b8473a', wallName: '빨강', glass: '#7a5632', west: 'row', east: 'row', after: 'old' },
    { id: 'hall', name: '전각', x0: -16, x1: 16, zN: -46, zS: -30, h: 16, roof: 'hipgable', wall: '#b8473a', wallName: '빨강', glass: '#7a5632', shop: '#a8a49c' },
    { id: 'burnt', name: '불탄 건물', label: '창고', x0: 24, x1: 34, zN: -30, zS: -22, h: 7, roof: 'gable', wall: '#7a5632', wallName: '갈색', glass: '#a9805a', gone: { at: 1.0, why: '불탐' } },
    { id: 'annex', name: '헐린 건물', label: '별채', x0: -34, x1: -24, zN: -30, zS: -20, h: 9, roof: 'hip', wall: '#d9c9a8', glass: '#33393c', gone: { at: 4.0, why: '헐림' } },
  ],
  rows: [
    { id: 'rw', kind: 'row', name: '서쪽 행각', x0: -37, x1: -21, zN: 6, zS: 9, h: 6, wall: '#b8473a', wallName: '빨강' },
    { id: 're', kind: 'row', name: '동쪽 행각', x0: 21, x1: 37, zN: 6, zS: 9, h: 6, wall: '#b8473a', wallName: '빨강' },
    { id: 'ww', kind: 'wall', name: '서쪽 담장', x0: -41, x1: -38, zN: -50, zS: 4, h: 4 },
    { id: 'we', kind: 'wall', name: '동쪽 담장', x0: 38, x1: 41, zN: -50, zS: 4, h: 4 },
  ],
  ground: [{ kind: 'yard', x0: -36, x1: 36, zN: 16, zS: 28, color: '#d9c9a8' }],
  props: [{ kind: 'person', x: -8, z: 22 }, { kind: 'person', x: 12, z: 24, color: '#2c5aa0' }, { kind: 'tree', x: -30, z: -40 }],
  camera: { from: { fov: 22, az: 18, el: 20, dist: 240, target: [0, 10, 0] }, mid: { fov: 16, az: 10, el: 32, dist: 560, target: [0, 12, -14] }, to: { fov: 16, az: 4, el: 34, dist: 580, target: [0, 12, -14] } } });
