// t_plan_rot.js — 시험 장면(실제 장소가 아닌 시험 값). 평면(plan)으로 받은 돌린 평지붕 건물 1채(20도)와, 그 동쪽 1m 안에 붙어 선 축과 나란한 기존 건물 1채(평면 상자 쪽 변을 엔진이 2.65mm까지 떼야 한다).
// 바라는 결과: 겹침 0, 경고 0. 돌린 건물이 칼집에서 올라오고 네 벽에 색종이가 붙는다
import { cut } from '/engine/cut.js';
const rot = (pts, deg, [cx, cz]) => pts.map(([x, z]) => { const t = deg * Math.PI / 180, dx = x - cx, dz = z - cz; return [+(cx + dx * Math.cos(t) - dz * Math.sin(t)).toFixed(3), +(cz + dx * Math.sin(t) + dz * Math.cos(t)).toFixed(3)]; });
export default cut({ title: '돌린 건물', seconds: 7, scale: 1.6, source: '시험 값',
  buildings: [
    { id: 'r', name: '돌린 건물', label: '돌린', plan: rot([[-14, -6], [2, -6], [2, 6], [-14, 6]], 20, [-6, 0]), h: 12, wall: '#d9c9a8', glass: '#33393c', shop: '#d0302a' },
    { id: 'a', name: '네모 건물', label: '네모', x0: 4, x1: 18, zN: -5, zS: 5, h: 9, wall: '#a0573a', wallName: '갈색', glass: '#33393c', west: 'yard', east: 'yard' }],
  camera: { from: { fov: 22, az: 20, el: 30, dist: 240, target: [0, 8, 0] }, mid: { fov: 18, az: 12, el: 42, dist: 400, target: [0, 8, 0] }, to: { fov: 18, az: 6, el: 48, dist: 440, target: [0, 8, 0] } } });
