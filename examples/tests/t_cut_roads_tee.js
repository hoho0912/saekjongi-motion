// t_cut_roads_tee.js — 0.19.2 시험 장면(실제 장소가 아닌 시험 값). 거의 직각으로 꺾이는 길(폭 6m)과, 그 꺾이는 점의 바깥쪽 5m에서 시작하는 길(폭 4m).
// 북촌로 남쪽 장면에서 두 길의 띠가 겹친 모양을 옮겼다(앞 판 엔진은 중심선 토막과의 거리로만 검사해 꺾이는 곳의 튀어나온 모서리와 새 띠의 가장자리를 놓쳤다).
// 바라는 결과: 겹침 0, 경고 0. 뒤에 놓는 길은 앞 길의 띠 가장자리 앞에서 끊긴다. 0.19.1 이전 엔진으로 찍으면 두 띠(l0_0, l1_0)가 겹친다
import { cut } from '/engine/cut.js';
export default cut({ title: '꺾이는 길에서 시작하는 길', seconds: 6, scale: 1.4, source: '시험 값',
  buildings: [{ id: 'a', x0: -40, x1: -24, zN: 14, zS: 30, h: 9, wall: '#d9c9a8' }, { id: 'b', x0: 32, x1: 48, zN: -8, zS: 8, h: 12, wall: '#8a5a36' }],
  ground: [{ kind: 'road', line: [[-22.2, -6], [-12.3, -2.6], [-4.7, 1.9], [3.5, -11.1], [25, -21]], width: 6 }, { kind: 'road', line: [[-6.6, 6.5], [11.6, 15.5], [29.6, 29.3]], width: 4 }],
  camera: { from: { fov: 22, az: 16, el: 40, dist: 200, target: [0, 4, 0] }, mid: { fov: 16, az: 10, el: 50, dist: 420, target: [0, 4, 0] }, to: { fov: 16, az: 4, el: 52, dist: 440, target: [0, 4, 0] } } });
