// t_plan_zone.js — 시험 장면(실제 장소가 아닌 시험 값). 폭 14m 길 구역(한 줄 높이로 깔리는 구역) 옆의 평면(plan) 건물들: 구역 안으로 5m 들어온 돌린 건물 1채,
// 구역 남쪽 끝에서 0.8m 떨어진 건물 1채, 구역 북쪽 끝에서 1m 떨어진 돌린 건물 1채, 북쪽에 떨어져 선 ㄱ자 건물 1채.
// 바라는 결과: 겹침 0, 경고 0. 길 구역의 색종이가 건물 옆에서 끊기지 않고 건물 쪽만 비워 좁아진 채로 이어진다(구역 칸이 건물 둘레 1.6mm에 닿는 곳만 낮은 조각으로 나눈다)
import { cut } from '/engine/cut.js';
const rot = (pts, deg, [cx, cz]) => pts.map(([x, z]) => { const t = deg * Math.PI / 180, dx = x - cx, dz = z - cz; return [+(cx + dx * Math.cos(t) - dz * Math.sin(t)).toFixed(3), +(cz + dx * Math.sin(t) + dz * Math.cos(t)).toFixed(3)]; });
export default cut({ title: '길 구역 옆의 평면 건물', seconds: 8, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'in', name: '들어온 건물', plan: rot([[-30, 2], [-14, 2], [-14, 18], [-30, 18]], 8, [-22, 10]), h: 11, wall: '#d9c9a8', glass: '#33393c', shop: '#d0302a' },
    { id: 's', name: '남쪽 건물', plan: [[-6, 7.8], [8, 7.8], [8, 18], [-6, 18]], h: 9, wall: '#a0573a', wallName: '갈색', glass: '#33393c' },
    { id: 'n', name: '북쪽 건물', plan: rot([[14, -20], [30, -20], [30, -8], [14, -8]], 5, [22, -14]), h: 13, wall: '#e4e2dc', glass: '#4a5560' },
    { id: 'l', name: 'ㄱ자 건물', plan: [[-34, -24], [-16, -24], [-16, -16], [-26, -16], [-26, -9], [-34, -9]], h: 8, wall: '#8a6046', glass: '#4a5560' }],
  ground: [{ kind: 'road', x0: -40, x1: 40, zN: -7, zS: 7, label: '앞길' }],
  camera: { from: { fov: 22, az: 20, el: 34, dist: 260, target: [0, 6, 0] }, mid: { fov: 18, az: 12, el: 46, dist: 420, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 470, target: [0, 6, 0] } } });
