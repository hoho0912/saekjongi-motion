// t_drum_eras.js — 여러 시기 장면에서 둥근 건물이 나타나고 없어진다. 실제 장소가 아니다
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0
import { cut } from '/engine/cut.js';
const ring = (cx, cz, r, n = 36) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i / n * 2 * Math.PI), cz + r * Math.sin(i / n * 2 * Math.PI)]);
export default cut({ title: '둥근 건물의 여러 시기', seconds: 16, scale: 1.8, source: '시험 화면이어서 자료가 없다', eras: ['처음', '다음', '지금'],
  buildings: [
    { id: 'keep', label: '남은 집', x0: -46, x1: -26, zN: -8, zS: 6, h: 9, roof: 'hip', wall: '#d07429', glass: '#ffffff' },
    { id: 'gas', h: 13, plan: ring(8, -2, 12), wall: '#989698', glass: '#33393c', era: '처음', until: '처음', untilWhy: '헐림', drum: { fins: 30, cover: [0.6, 0.6] } },
    { id: 'hall', h: 18, plan: ring(10, -2, 15), wall: '#ffc900', glass: '#ffffff', roofColor: '#e71b24', era: '다음', until: '다음', untilWhy: '헐림', drum: { cap: { kind: 'cone', h: 6 } } },
    { id: 'new', h: 26, x0: -2, x1: 22, zN: -14, zS: 6, wall: '#00a54e', glass: '#ffffff', era: '지금' },
    { id: 'dome', h: 12, plan: ring(42, 0, 9), wall: '#ec8cb7', glass: '#ffffff', era: '다음', drum: {} } ],
  ground: [{ kind: 'road', x0: -54, x1: 54, zN: 20, zS: 28 }],
  camera: { from: { fov: 24, az: 12, el: 22, dist: 380, target: [0, 8, 4] }, mid: { fov: 24, az: 4, el: 26, dist: 460, target: [0, 10, 4] }, to: { fov: 24, az: -6, el: 30, dist: 540, target: [0, 8, 4] } } });
