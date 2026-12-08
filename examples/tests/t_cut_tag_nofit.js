// t_cut_tag_nofit.js — 시험 장면(실제 장소가 아닌 시험 값). 평면(plan)으로 받은 기와지붕 건물이 네 쪽 모두 이웃 건물에 1m 간격으로 둘러싸여 둘레에 이름표를 놓을 곳이 없다.
// 바라는 결과: 엔진 경고 1개(이름표를 놓을 빈 곳이 카드에 없습니다). 겹침 0
import { cut } from '/engine/cut.js';
export default cut({ title: '둘러싸인 평면 건물의 이름표', seconds: 8, scale: 1.4, source: '시험 값',
  buildings: [
    { id: 'c', name: '가운데', label: '가운데 집', plan: [[-5, -5], [5, -5], [5, 5], [-5, 5]], h: 6, roof: 'hip', wall: '#7a5632', wallName: '갈색', glass: '#a9805a' },
    { id: 'n', name: '북', plan: [[-16, -16], [16, -16], [16, -6], [-16, -6]], h: 8, wall: '#cfcac0', glass: '#4a5560' },
    { id: 's', name: '남', plan: [[-16, 6], [16, 6], [16, 16], [-16, 16]], h: 8, wall: '#cfcac0', glass: '#4a5560' },
    { id: 'w', name: '서', plan: [[-16, -5], [-6, -5], [-6, 5], [-16, 5]], h: 8, wall: '#e4e2dc', glass: '#4a5560' },
    { id: 'e', name: '동', plan: [[6, -5], [16, -5], [16, 5], [6, 5]], h: 8, wall: '#e4e2dc', glass: '#4a5560' }],
  camera: { from: { fov: 22, az: 18, el: 34, dist: 240, target: [0, 6, 0] }, mid: { fov: 18, az: 10, el: 46, dist: 400, target: [0, 6, 0] }, to: { fov: 18, az: 6, el: 52, dist: 460, target: [0, 6, 0] } } });
