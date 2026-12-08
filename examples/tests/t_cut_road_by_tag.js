// t_cut_road_by_tag.js — 시험 장면(실제 장소가 아닌 시험 값). 건물 앞에 세우는 이름표가 그 앞 도로 구역의 북쪽 가장자리에 걸린다.
// 바라는 결과: 도로가 이름표 앞에서 두 토막으로 끊기지 않고, 이름표에 닿는 높이만 비운 채 좁아져 이어진다. 모든 프레임 겹침 0, 경고 0
import { cut } from '/engine/cut.js';
export default cut({ title: '이름표 앞에서 이어지는 도로', seconds: 6, scale: 1.6, source: '시험 값',
  buildings: [
    { id: 'a', name: '건물', label: '본관', x0: -12, x1: 12, zN: -12, zS: 4, h: 20, wall: '#d9c9a8', glass: '#33393c' },
    { id: 'b', name: '옆 건물', x0: 20, x1: 36, zN: -12, zS: 4, h: 12, wall: '#a0573a', wallName: '갈색', glass: '#33393c' }],
  ground: [{ kind: 'road', x0: -44, x1: 44, zN: 12, zS: 26, label: '큰길' }],
  camera: { from: { fov: 22, az: 18, el: 18, dist: 240, target: [0, 8, 8] }, mid: { fov: 18, az: 10, el: 28, dist: 420, target: [0, 8, 6] }, to: { fov: 18, az: 6, el: 34, dist: 480, target: [0, 8, 6] } } });
