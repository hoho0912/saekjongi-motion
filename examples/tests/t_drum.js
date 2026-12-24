// t_drum.js — 둥근 건물(drum) 시험 화면. 실제 장소가 아니다
// 보는 것: 창이 줄지은 곧은 원통(기본), 원뿔 지붕, 돔 지붕, 가로 띠 창과 아래가 좁은 벽, 기운 판이 도는 벽(띠, 아랫벽, 문, 옥상 원통), 둥근 건물에 맞닿은 평면 건물
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0
import { cut } from '/engine/cut.js';
const ring = (cx, cz, r, n = 36) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i / n * 2 * Math.PI), cz + r * Math.sin(i / n * 2 * Math.PI)]);
export default cut({ title: '둥근 건물 시험', seconds: 9, scale: 1.8, source: '시험 화면이어서 자료가 없다',
  buildings: [
    { id: 'a', label: '둥근 집', h: 17, plan: ring(-48, 6, 12), wall: '#e71b24', glass: '#ffffff', shop: '#fddfc8', drum: {} },
    { id: 'b', h: 22, plan: ring(-18, 8, 9), wall: '#ffc900', glass: '#0083cb', roofColor: '#e71b24', drum: { cap: { kind: 'cone', h: 8 } } },
    { id: 'c', h: 15, plan: ring(10, 6, 12), wall: '#ffffff', glass: '#008a66', shop: '#986436', roofColor: '#0083cb', drum: { cap: { kind: 'dome', h: 5 } } },
    { id: 'd', h: 13, plan: ring(42, 8, 13), wall: '#ec8cb7', glass: '#ffffff', front: 'bands', drum: { base: 0.85 } },
    { id: 'e', h: 20, plan: ring(-34, -34, 17), wall: '#00a54e', glass: '#ffffff', roofColor: '#989698', drum: { rim: 16, base: 0.9, fins: 44, lean: 15, band: [[-160, 5], [-40, 5], [0, 8], [40, 3], [60, 0], [150, 0]], plinth: [[-160, 4], [-40, 4], [-5, 0], [150, 0]], stones: ['#c5936e', '#ffdfb6'], doors: [{ at: -25, w: 14, h: 3 }], terrace: 10, core: { r: 6 } } },
    { id: 'f', h: 8, wall: '#80cff0', glass: '#33393c', front: 'bands', plan: [[-24, -56], [6, -56], [6, -24], [-14, -26], [-18, -44]] },
  ],
  ground: [{ kind: 'road', x0: -62, x1: 60, zN: 28, zS: 36 }, { kind: 'grass', x0: 14, x1: 60, zN: -50, zS: -12 }],
  camera: { from: { fov: 24, az: 16, el: 14, dist: 330, target: [0, 14, 10] }, mid: { fov: 25, az: 5, el: 20, dist: 430, target: [0, 12, 4] }, to: { fov: 26, az: -8, el: 27, dist: 540, target: [0, 8, 4] } } });
