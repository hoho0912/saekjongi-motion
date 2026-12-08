// t_cut_flat.js — 시험 장면(실제 장소가 아닌 시험 값). 세우는 건물 3채 뒤에, 세우지 않고 바닥에 표시하는 건물(flat) 3채가 있다(네모 1채, 돌려 놓인 ㄱ자 평면 1채, 세우는 상자에 0.5m로 붙은 네모 1채).
// 바라는 결과: 모든 프레임 겹침 0, 경고 0. 바닥에 표시한 건물의 터가 빈 흰 카드나 보도 칸으로 남지 않고 그 건물의 색 띠로 덮인다. 세우는 상자의 칼집에 닿는 곳은 띠가 비어 있다
import { cut } from '/engine/cut.js';
const rot = (pts, deg, [cx, cz]) => pts.map(([x, z]) => { const t = deg * Math.PI / 180, dx = x - cx, dz = z - cz; return [+(cx + dx * Math.cos(t) - dz * Math.sin(t)).toFixed(3), +(cz + dx * Math.sin(t) + dz * Math.cos(t)).toFixed(3)]; });
export default cut({ title: '바닥에 표시하는 건물', seconds: 8, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'a', name: '앞 1', x0: -30, x1: -12, zN: 0, zS: 10, h: 12, wall: '#cfcac0', glass: '#4a5560' },
    { id: 'b', name: '앞 2', x0: -8, x1: 10, zN: 0, zS: 10, h: 16, wall: '#b0623e', glass: '#4a5560' },
    { id: 'c', name: '앞 3', x0: 14, x1: 30, zN: 0, zS: 10, h: 9, wall: '#e4e2dc', glass: '#4a5560' },
    { id: 'f1', name: '뒤 네모', label: '뒤채', flat: true, x0: -30, x1: -14, zN: -20, zS: -6, h: 6, wall: '#7a5632', wallName: '갈색' },
    { id: 'f2', name: '뒤 ㄱ자', flat: true, plan: rot([[-8, -24], [10, -24], [10, -16], [0, -16], [0, -6], [-8, -6]], 7, [1, -15]), h: 6 },
    { id: 'f3', name: '붙은 네모', flat: true, x0: 14, x1: 30, zN: -12, zS: -0.5, h: 6, wall: '#d24b8a', wallName: '분홍' }],
  ground: [{ kind: 'road', x0: -34, x1: 34, zN: 13, zS: 20 }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 260, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 420, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 480, target: [0, 6, 0] } } });
