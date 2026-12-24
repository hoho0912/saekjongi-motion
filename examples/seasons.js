// seasons.js — 한옥과 둥근 도서관이 있는 마을. when만 바꾸면 같은 마을의 계절과 때, 날씨가 바뀐다. README의 docs/seasons.webp는 이 장면을 네 번 찍어 이은 것이다
//   python scripts/shoot.py examples/seasons.js                               이 컴퓨터의 날짜와 시각대로
//   python scripts/shoot.py examples/seasons.js --when "spring morning"       장면 파일을 고치지 않고 골라서
//   python scripts/shoot.py examples/seasons.js --when now --date 10-20T18:00
// 건물과 이름은 실제 장소가 아닌 예제용이다(수는 m)
// 바라는 결과: 어느 계절, 때, 날씨로 찍어도 겹침 0, 25색 밖의 색 0, 경고 0
import { cut } from '/engine/cut.js';
const GRAY = '#989698', ring = (cx, cz, r, n = 32) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i / n * 2 * Math.PI), cz + r * Math.sin(i / n * 2 * Math.PI)]);
export default cut({ title: '마을의 네 계절', seconds: 9, scale: 1.8, source: '실제 자료가 아닌 예제 값', when: 'now',
  buildings: [
    { id: 'home', name: '우리 집', label: '우리 집', x0: -13, x1: 11, zN: -4, zS: 10, h: 9, roof: 'hipgable', wall: '#d07429', wallName: '주황', glass: '#ffffff', shop: GRAY },
    { id: 'han2', name: '한옥', x0: -42, x1: -23, zN: -8, zS: 5, h: 7.5, roof: 'gable', wall: '#986436', glass: '#ffffff', shop: GRAY },
    { id: 'shop', name: '가게', x0: 23, x1: 38, zN: 0, zS: 9, h: 10, wall: '#ec8cb7', glass: '#80cff0', shop: '#ffec00' },
    { id: 'lib', name: '둥근 도서관', h: 21, plan: ring(24, -24, 13), wall: '#986436', wallName: '갈색', glass: '#ffffff', shop: '#fddfc8', roofColor: '#008a66', drum: { cap: { kind: 'dome', h: 6 } } },
    { id: 'apt', name: '뒤쪽 건물', x0: -20, x1: 1, zN: -36, zS: -23, h: 21, wall: '#ffffff', glass: '#008a66', shop: '#e71b24' } ],
  ground: [{ kind: 'road', x0: -48, x1: 48, zN: 27, zS: 36 }, { kind: 'grass', x0: -48, x1: -16, zN: 11, zS: 24 }, { kind: 'grass', x0: 16, x1: 48, zN: 13, zS: 24 }, { kind: 'yard', x0: -15, x1: 15, zN: 14, zS: 25 }, { kind: 'mark', line: [[-48, 31.5], [48, 31.5]], width: 0.4, dash: [3, 3] }],
  props: [ ...[[-44, 16], [-30, 15], [-20, 20], [20, 19], [31, 16], [44, 18], [-19, -14], [-40, -16], [-31, -28]].map(([x, z], i) => ({ kind: 'tree', x, z, size: [1.25, 1, 1.15, 1.1, 1.25, 1, 1.2, 1.1, 1.3][i] })),
    ...[[-37, 20], [-26, 21], [26, 20.5], [38, 20]].map(([x, z]) => ({ kind: 'flower', x, z })), { kind: 'lamp', x: -14, z: 26 }, { kind: 'lamp', x: 14, z: 26 },
    { kind: 'person', x: -5, z: 21, color: '#e71b24', size: 1.2 }, { kind: 'person', x: 1, z: 21.5, color: '#ffc900', size: 0.9 }, { kind: 'person', x: 8, z: 18, color: '#0083cb', size: 1.2 }, { kind: 'car', x: -26, z: 33.5, color: '#0083cb' }, { kind: 'bus', x: 26, z: 33.5, color: '#00a54e' } ],
  camera: { from: { fov: 24, az: 14, el: 15, dist: 250, target: [0, 14, 14] }, mid: { fov: 24, az: 6, el: 18, dist: 310, target: [0, 18, 6] }, to: { fov: 24, az: -7, el: 21, dist: 352, target: [0, 20, 6] } } });
