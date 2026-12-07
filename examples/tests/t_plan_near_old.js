// t_plan_near_old.js — 시험 장면(실제 장소가 아닌 시험 값). 평면(plan)으로 받은 돌린 건물과 ㄱ자 건물이 기존 앞모습 종이(양옆이 이웃에 맞닿은 건물)와 행각 가까이 놓인다.
// ㄱ자는 앞모습 종이가 누웠다가 일어나는 자리(높이만큼 뒤) 밖에 둔다(그 자리에 상자가 있으면 엔진이 멈춘다).
// 바라는 결과: 모든 프레임 겹침 0, 경고 0. 평면 상자 쪽 변을 엔진이 기존 건물에서 2.65mm까지 뗀다
import { cut } from '/engine/cut.js';
const rot = (pts, deg, [cx, cz]) => pts.map(([x, z]) => { const t = deg * Math.PI / 180, dx = x - cx, dz = z - cz; return [+(cx + dx * Math.cos(t) - dz * Math.sin(t)).toFixed(3), +(cz + dx * Math.sin(t) + dz * Math.cos(t)).toFixed(3)]; });
export default cut({ title: '기존 건물 옆의 평면 건물', seconds: 9, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'f1', name: '앞모습 1', x0: -30, x1: -18, zN: -4, zS: 4, h: 9, wall: '#cfcac0', glass: '#4a5560', west: 'building', east: 'building' },
    { id: 'f2', name: '앞모습 2', x0: -18, x1: -6, zN: -4, zS: 4, h: 11, wall: '#b0623e', glass: '#4a5560', west: 'building', east: 'building' },
    { id: 'p1', name: '돌린 건물', label: '돌린', plan: rot([[-4, -6], [8, -6], [8, 4], [-4, 4]], 8, [2, -1]), h: 10, wall: '#e4e2dc', glass: '#4a5560' },
    { id: 'p2', name: 'ㄱ자', label: 'ㄱ자', plan: rot([[-30, -32], [-12, -32], [-12, -24], [-20, -24], [-20, -18], [-30, -18]], -6, [-21, -25]), h: 6, roof: 'hipgable', wall: '#7a5632', wallName: '갈색', glass: '#a9805a' }],
  rows: [{ id: 'r1', kind: 'row', x0: -34, x1: -32, zN: -32, zS: 4, h: 4, wall: '#a0573a', wallName: '갈색', roof: '#4a4c50' }],
  camera: { from: { fov: 22, az: 20, el: 34, dist: 260, target: [-12, 6, -6] }, mid: { fov: 18, az: 12, el: 46, dist: 420, target: [-12, 6, -6] }, to: { fov: 18, az: 6, el: 52, dist: 460, target: [-12, 6, -6] } } });
