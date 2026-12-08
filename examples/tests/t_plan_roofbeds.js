// t_plan_roofbeds.js — 0.19.3 시험 장면(실제 장소가 아닌 시험 값). 낮은 맞배 한옥 3채와, 네모 부분이 많은 ㄷ자 평면의 높은 팔작 한옥 1채(돌린 각 12도).
// 높은 건물은 엔진이 「아래부터 쌓아 붙이기」로 붙이고, 네모 부분마다 기와 바탕 색종이가 1장씩이어서 바탕이 많다.
// 바라는 결과: 겹침 0, 경고 0. 기와 바탕이 기와보다 먼저 다 붙는다. 0.19.2 이전 엔진은 바탕을 0.08초 간격으로 붙여 바탕이 5장을 넘으면 기와가 바탕보다 먼저 붙었다
import { cut } from '/engine/cut.js';
const rot = (pts, deg, [cx, cz]) => pts.map(([x, z]) => { const t = deg * Math.PI / 180, dx = x - cx, dz = z - cz; return [+(cx + dx * Math.cos(t) - dz * Math.sin(t)).toFixed(3), +(cz + dx * Math.sin(t) + dz * Math.cos(t)).toFixed(3)]; });
const hanok = { wall: '#7a5632', wallName: '갈색', glass: '#a9805a', shop: '#a8a49c' };
export default cut({ title: '바탕이 많은 기와지붕', seconds: 8, scale: 1.6, source: '시험 값',
  buildings: [
    { id: 'u', name: 'ㄷ자 한옥', plan: rot([[-14, -14], [14, -14], [14, 14], [5, 14], [5, 2], [1, 2], [1, 9], [-1, 9], [-1, 2], [-5, 2], [-5, 14], [-14, 14]], 12, [0, 0]), h: 12, roof: 'hipgable', ...hanok },
    { id: 'a', name: '맞배 1', plan: [[-40, -10], [-26, -10], [-26, 0], [-40, 0]], h: 5, roof: 'gable', ...hanok },
    { id: 'b', name: '맞배 2', plan: [[24, -12], [38, -12], [38, -2], [24, -2]], h: 5, roof: 'gable', ...hanok },
    { id: 'c', name: '맞배 3', plan: [[24, 6], [38, 6], [38, 16], [24, 16]], h: 5.5, roof: 'gable', ...hanok }],
  camera: { from: { fov: 22, az: 18, el: 36, dist: 230, target: [0, 6, 0] }, mid: { fov: 18, az: 12, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 440, target: [0, 6, 0] } } });
