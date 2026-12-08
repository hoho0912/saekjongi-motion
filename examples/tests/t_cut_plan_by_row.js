// t_cut_plan_by_row.js — 시험 장면(실제 장소가 아닌 시험 값). 평면(plan)으로 받은 기와지붕 건물이 행각 바로 옆(0.4m)에 놓인다.
// 바라는 결과: 모든 프레임 겹침 0, 경고 0. 평면 상자의 변, 벽 색종이, 처마, 이름표가 행각에 닿지 않는다
import { cut } from '/engine/cut.js';
const rot = (pts, deg, [cx, cz]) => pts.map(([x, z]) => { const t = deg * Math.PI / 180, dx = x - cx, dz = z - cz; return [+(cx + dx * Math.cos(t) - dz * Math.sin(t)).toFixed(3), +(cz + dx * Math.sin(t) + dz * Math.cos(t)).toFixed(3)]; });
export default cut({ title: '행각 옆의 평면 건물', seconds: 8, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'p1', name: '평면 건물', label: '옆집', plan: rot([[0, -6], [12, -6], [12, 6], [0, 6]], 3, [6, 0]), h: 7, roof: 'hip', wall: '#7a5632', wallName: '갈색', glass: '#a9805a' }],
  rows: [{ id: 'r1', kind: 'row', x0: 12.4, x1: 14.4, zN: -12, zS: 12, h: 4, wall: '#a0573a', wallName: '갈색', roof: '#4a4c50' },
    { id: 'r2', kind: 'wall', x0: -4, x1: 10, zN: 6.5, zS: 7.1, h: 3, roof: '#4a4c50' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 460, target: [0, 6, 0] } } });
