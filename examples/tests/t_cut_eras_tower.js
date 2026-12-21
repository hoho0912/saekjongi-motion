// 시험 장면: 여러 시기(eras)에 걸친 건물·회랑의 등장과 철거, 중앙 시계탑(tower)과 지붕 색(roofColor).
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0. 첫 시기의 시계탑 본관은 끝까지 남고, 뒤쪽 병동과 회랑은 헐린 뒤 새 평면 건물이 선다.
import { cut } from '/engine/cut.js';

export default cut({
  title: '시험 — 다중 시기와 시계탑',
  seconds: 18,
  scale: 1.0,
  source: '시험용 가상 치수(시계탑 본관과 시기별 병동 교체 검증)',
  eras: ['초기', '확장', '현재'],
  buildings: [
    { id: 'main', name: '시계탑 본관', label: '본관', x0: -22, x1: 22, zN: 10, zS: 25, h: 14, roof: 'hip', roofColor: '#383735',
      wall: '#9a5c44', wallName: '갈색', glass: '#33393c', shop: '#e8e1d9',
      tower: { w: 6, d: 6, h: 29, dome: true, clock: true, roofColor: '#383735' } },
    { id: 'ward_w', name: '서쪽 병실', label: '병실', x0: -28, x1: -8, zN: -18, zS: -8, h: 6.5, roof: 'hip', roofColor: '#4a4c50',
      wall: '#9a5c44', wallName: '갈색', era: '초기', until: '확장' },
    { id: 'ward_e', name: '동쪽 병실', x0: 8, x1: 28, zN: -18, zS: -8, h: 6.5, roof: 'hip', roofColor: '#4a4c50',
      wall: '#9a5c44', wallName: '갈색', era: '초기', until: '초기' },
    { id: 'annex', name: '확장 별관', label: '별관', x0: 10, x1: 30, zN: -22, zS: -6, h: 12, roof: 'flat',
      wall: '#625540', wallName: '갈색', era: '확장', until: '확장' },
    { id: 'pav', name: '동남 부속사', x0: 28, x1: 40, zN: 10, zS: 22, h: 6, roof: 'hip', roofColor: '#4a4c50',
      wall: '#9a5c44', wallName: '갈색', era: '초기', until: '확장' },
    { id: 'modern', name: '새 병원', label: '새 병원',
      plan: [[-30, -32], [30, -32], [30, -10], [8, -10], [8, -2], [-8, -2], [-8, -10], [-30, -10]],
      h: 32, roof: 'flat', wall: '#bdcacb', glass: '#29424b', era: '현재' },
    { id: 'site_old', name: '옛 병실 터', label: '병실 터', x0: -28, x1: -10, zN: -8, zS: 2, wall: '#c9c5bc', flat: true, era: '현재' },
  ],
  rows: [
    { id: 'corridor', kind: 'row', name: '연결 복도', x0: -2, x1: 2, zN: -16, zS: 8, h: 4.2, wall: '#9a5c44', wallName: '갈색', roof: '#4a4c50', era: '초기', until: '확장' },
  ],
  ground: [
    { kind: 'road', line: [[-42, 34], [42, 34]], width: 7 },
  ],
  props: [
    { kind: 'tree', x: -34, z: 22 },
    { kind: 'person', x: 0, z: 31 },
  ],
  camera: {
    from: { fov: 24, az: 18, el: 18, dist: 155, target: [0, 12, 16] },
    mid: { fov: 26, az: 24, el: 34, dist: 280, target: [0, 10, 0] },
    to: { fov: 26, az: 22, el: 44, dist: 380, target: [0, 6, 2] },
  },
});
