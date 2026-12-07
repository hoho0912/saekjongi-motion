// t_plan_gone.js — 시험 장면(실제 장소가 아닌 시험 값). 바뀌는 컷에서 평면(plan)으로 받은 건물이 없어지고 선다:
// 헐리는 ㄱ자 평지붕(붙인 색종이 떼기 → 칼집으로 내려가기), 헐리는 돌린 우진각지붕(윗면 떼어 올리기 → 내려가기), 불타는 ㄷ자, 흩어져 없어지는 돌린 건물과 그 터에 서는 ㄱ자.
// 바라는 결과: 모든 프레임 겹침 0, 경고 0
import { cut } from '/engine/cut.js';
const rot = (pts, deg, [cx, cz]) => pts.map(([x, z]) => { const t = deg * Math.PI / 180, dx = x - cx, dz = z - cz; return [+(cx + dx * Math.cos(t) - dz * Math.sin(t)).toFixed(3), +(cz + dx * Math.sin(t) + dz * Math.cos(t)).toFixed(3)]; });
export default cut({ title: '평면 건물이 없어지고 서는 컷', seconds: 9, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'g1', name: '헐리는 ㄱ자', label: '헐림', plan: [[-62, -8], [-44, -8], [-44, 8], [-52, 8], [-52, 0], [-62, 0]], h: 9, wall: '#cfcac0', glass: '#4a5560', gone: { at: 1.0, why: '헐림' } },
    { id: 'g2', name: '헐리는 우진각', plan: rot([[-36, -8], [-22, -8], [-22, 6], [-36, 6]], 14, [-29, -1]), h: 7, roof: 'hip', wall: '#d9c9a8', glass: '#33393c', gone: { at: 2.0, why: '헐림' } },
    { id: 'g3', name: '불탄 ㄷ자', label: '불탐', plan: rot([[-12, -8], [8, -8], [8, 8], [2, 8], [2, 0], [-6, 0], [-6, 8], [-12, 8]], -10, [-2, 0]), h: 8, wall: '#8a6046', glass: '#4a5560', gone: { at: 1.5, why: '불탐' } },
    { id: 'old', name: '옛 건물', plan: rot([[18, -8], [34, -8], [34, 8], [18, 8]], 8, [26, 0]), h: 6, roof: 'gable', wall: '#7a5632', wallName: '갈색', glass: '#a9805a', gone: { at: 1.0, why: '헐림' } },
    { id: 'new', name: '새 건물', label: '새 ㄱ자', plan: rot([[18, -8], [34, -8], [34, 8], [27, 8], [27, 0], [18, 0]], 8, [26, 0]), h: 11, wall: '#e4e2dc', glass: '#4a5560', shop: '#d0302a', after: 'old' }],
  camera: { from: { fov: 20, az: 16, el: 40, dist: 480, target: [-14, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 520, target: [-14, 6, 0] }, to: { fov: 18, az: 6, el: 50, dist: 560, target: [-14, 6, 0] } } });
