// t_plan_touch.js — 시험 장면(실제 장소가 아닌 시험 값). 평면(plan)이 서로 맞닿은 건물들: 각도가 다른 평지붕 건물 4채가 담을 맞대고 한 줄로 서 있고,
// 뒤에는 팔작지붕 ㄱ자 한옥, 맞배지붕 한옥, 우진각지붕 돌린 건물이 서로 맞닿아 있다.
// 바라는 결과: 겹침 0, 경고 0. 맞닿은 변은 엔진이 0.7mm만 떼고(출력의 「이웃과 떼느라 옮긴 변」), 맞닿은 벽에는 색종이가 없다
import { cut } from '/engine/cut.js';
const rot = (pts, deg, [cx, cz]) => pts.map(([x, z]) => { const t = deg * Math.PI / 180, dx = x - cx, dz = z - cz; return [+(cx + dx * Math.cos(t) - dz * Math.sin(t)).toFixed(3), +(cz + dx * Math.sin(t) + dz * Math.cos(t)).toFixed(3)]; });
const hanok = { wall: '#7a5632', wallName: '갈색', glass: '#a9805a', shop: '#a8a49c' };
export default cut({ title: '맞닿은 평면', seconds: 9, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'p1', name: '1', label: '가', plan: [[-40, 2], [-28, 2], [-28, 14], [-40, 14]], h: 10, wall: '#cfcac0', glass: '#4a5560' },
    { id: 'p2', name: '2', plan: rot([[-28, 2], [-16, 2], [-16, 14], [-28, 14]], 6, [-22, 8]), h: 8, wall: '#b0623e', glass: '#4a5560' },
    { id: 'p3', name: '3', plan: rot([[-16, 2], [-2, 2], [-2, 13], [-16, 13]], -7, [-9, 8]), h: 14, wall: '#e4e2dc', glass: '#4a5560', shop: '#d0302a' },
    { id: 'p4', name: '4', label: '라', plan: rot([[-2, 3], [10, 3], [10, 14], [-2, 14]], 3, [4, 8]), h: 7, wall: '#8a6046', glass: '#4a5560' },
    { id: 'h1', name: 'ㄱ자 한옥', label: 'ㄱ자 한옥', plan: rot([[-40, -22], [-16, -22], [-16, -12], [-30, -12], [-30, 0], [-40, 0]], 4, [-30, -12]), h: 6, roof: 'hipgable', ...hanok },
    { id: 'h2', name: '맞배 한옥', plan: rot([[-16, -20], [-4, -20], [-4, -10], [-16, -10]], -5, [-10, -15]), h: 5.5, roof: 'gable', ...hanok },
    { id: 'h3', name: '우진각', label: '우진각', plan: rot([[-4, -20], [10, -20], [10, -6], [-4, -6]], 10, [3, -13]), h: 7, roof: 'hip', wall: '#d9c9a8', glass: '#33393c' }],
  ground: [{ kind: 'road', x0: -46, x1: 16, zN: 16, zS: 24, label: '앞길' }],
  camera: { from: { fov: 22, az: 20, el: 34, dist: 260, target: [-15, 6, 0] }, mid: { fov: 18, az: 12, el: 46, dist: 420, target: [-15, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 470, target: [-15, 6, 0] } } });
