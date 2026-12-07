// t_plan_shapes.js — 시험 장면(실제 장소가 아닌 시험 값). 평면(plan)으로 받은 ㄱ자(돌리지 않음), ㄷ자(−15도), 안뜰이 있는 ㅁ자 평면은 바깥 고리만 줄 수 없어 ㄷ자 2개로 두지 않고 안뜰 고리를 가진 평면 대신 바깥 둘레로 준 ㅁ자(12도).
// 바라는 결과: 겹침 0, 경고 0. ㄱ자는 네모 부분 2개, ㄷ자는 3개로 나뉘고 둘레마다 벽이 선다
import { cut } from '/engine/cut.js';
const rot = (pts, deg, [cx, cz]) => pts.map(([x, z]) => { const t = deg * Math.PI / 180, dx = x - cx, dz = z - cz; return [+(cx + dx * Math.cos(t) - dz * Math.sin(t)).toFixed(3), +(cz + dx * Math.sin(t) + dz * Math.cos(t)).toFixed(3)]; });
export default cut({ title: 'ㄱ자·ㄷ자·ㅁ자 평면', seconds: 8, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'l', name: 'ㄱ자', label: 'ㄱ자', plan: [[-60, -10], [-38, -10], [-38, 10], [-48, 10], [-48, 0], [-60, 0]], h: 9, wall: '#d9c9a8', glass: '#33393c' },
    { id: 'u', name: 'ㄷ자', label: 'ㄷ자', plan: rot([[-22, -10], [2, -10], [2, 10], [-8, 10], [-8, 0], [-12, 0], [-12, 10], [-22, 10]], -15, [-10, 0]), h: 12, wall: '#a0573a', wallName: '갈색', glass: '#33393c', shop: '#d0302a' },
    { id: 'o', name: 'ㅁ자', label: 'ㅁ자', plan: rot([[18, -12], [44, -12], [44, 12], [18, 12], [18, -12], [24, -6], [24, 6], [38, 6], [38, -6], [24, -6]], 12, [31, 0]), h: 7, wall: '#7a8a96', glass: '#33393c' }],
  camera: { from: { fov: 22, az: 20, el: 34, dist: 280, target: [-20, 6, 0] }, mid: { fov: 18, az: 12, el: 46, dist: 520, target: [-10, 6, 0] }, to: { fov: 18, az: 4, el: 54, dist: 600, target: [-8, 6, 0] } } });
