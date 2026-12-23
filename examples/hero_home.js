// hero_home.js — 동네가 두 번 바뀌는 동안 한옥 한 채가 그대로 남는 장면. README의 첫 영상이다
// 건물과 이름은 실제 장소가 아닌 예제용이다(수는 m). 시기는 셋이다: 한옥 마을, 근대 동네, 지금의 도시
// 사람도 시기를 따라간다: 집 앞의 두 아이 → 두 어른 → 두 어른과 아이. 나무는 도시가 커지면서 줄고 집 옆의 1그루만 남는다
// 겨울이다: 눈이 내리고(snow) 남색 하늘 종이(sky)를 세웠다. 집 앞에 눈사람이 있다
// README의 docs/hero_home.webp는 이 영상에서 앞 28프레임(빈 카드)을 빼고 1.6배속으로 만든 것이다
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0
import { cut } from '/engine/cut.js';
const A = '한옥 마을', B = '근대 동네', C = '지금', TILE = '#383735', GRAY = '#989698';
const hanok = (id, x0, x1, zN, zS, roof, until) => ({ id, name: '한옥', x0, x1, zN, zS, h: 6.5, roof, wall: '#986436', glass: '#ffffff', shop: GRAY, era: A, until });
const block = (id, x0, x1, zN, zS, h, wall, glass, shop, era, until) => ({ id, name: '건물', x0, x1, zN, zS, h, wall, glass, ...(shop ? { shop } : {}), era, ...(until ? { until } : {}) });
export default cut({ title: '남은 한옥 한 채', seconds: 16, scale: 1.8, source: '실제 자료가 아닌 예제 값', eras: [A, B, C],
  snow: true, sky: { color: '#01509d', h: 53 },
  buildings: [
    { id: 'home', name: '우리 집', label: '우리 집', x0: -11, x1: 11, zN: -1, zS: 13, h: 9, roof: 'hipgable', wall: '#e71b24', wallName: '빨강', glass: '#ffc900', shop: GRAY },
    hanok('a1', -45, -31, 1, 13, 'gable', A), hanok('a2', -28, -15, 0, 13, 'hip', A), hanok('a3', 15, 28, 0, 13, 'gable', A), hanok('a4', 31, 45, 1, 13, 'hip', B),
    hanok('a5', -40, -24, -22, -10, 'hip', A), hanok('a6', -9, 9, -24, -11, 'gable', A), hanok('a7', 24, 40, -22, -10, 'gable', A),
    { id: 'b2', name: '시계탑', x0: -30, x1: -14, zN: -1, zS: 13, h: 12, roof: 'hip', roofColor: TILE, wall: '#d07429', wallName: '주황', glass: '#ffffff', shop: '#fddfc8', tower: { w: 6, d: 6, h: 25, dome: true, clock: true, roofColor: '#008a66' }, era: B, until: B },
    block('b1', -46, -33, 0, 13, 10, '#ffc900', '#ffffff', '#e71b24', B, B), block('b3', 14, 28, 0, 13, 12, '#008a66', '#ffffff', '#ffec00', B, B), block('b6', -10, 10, -25, -11, 15, '#80cff0', '#ffffff', 0, B, B),
    block('c1', -46, -32, -1, 13, 22, '#ffc900', '#ffffff', '#e71b24', C), block('c2', -29, -14, -1, 13, 29, '#0083cb', '#fef080', '#ffffff', C), block('c3', 14, 29, -1, 13, 26, '#00a54e', '#ffffff', '#ffc900', C), block('c4', 32, 46, -1, 13, 19, '#f1881d', '#ffffff', '#01509d', C),
    block('c5', -41, -24, -26, -10, 36, '#ec8cb7', '#ffffff', 0, C), block('c6', -10, 10, -27, -10, 42, '#6d2b8a', '#f2bcd3', 0, C), block('c7', 24, 41, -26, -10, 34, '#e71b24', '#ffffff', 0, C) ],
  ground: [{ kind: 'road', x0: -48, x1: 48, zN: 19, zS: 27 }],
  props: [
    { kind: 'person', x: -5, z: 30, color: '#ffc900', size: 1.0, until: A }, { kind: 'person', x: 1, z: 30, size: 1.0, until: A },
    { kind: 'person', x: -5, z: 30, color: '#ffc900', size: 1.5, era: B }, { kind: 'person', x: 1, z: 30, size: 1.5, era: B }, { kind: 'person', x: 6, z: 30, color: '#00a54e', size: 0.9, era: C },
    { kind: 'fir', x: 12.8, z: 15.5, size: 1.1 }, { kind: 'snowman', x: -12.6, z: 16.2, size: 1.15 },
    { kind: 'fir', x: -47, z: 16, until: A }, { kind: 'fir', x: -29.5, z: 16, until: B }, { kind: 'fir', x: 29.5, z: 16, until: B }, { kind: 'fir', x: -16, z: -16, until: A }, { kind: 'fir', x: 16, z: -16, until: A }, { kind: 'fir', x: -46, z: -14, until: A }, { kind: 'fir', x: 46, z: -14, until: B },
    { kind: 'car', x: -27, z: 23, color: '#0083cb', size: 1.3, era: B }, { kind: 'car', x: 24, z: 23, color: '#e71b24', size: 1.3, era: C }, { kind: 'car', x: 40, z: 23, color: '#ffc900', size: 1.3, era: C } ],
  values: { boxStep: 0.06, tail: 0.5, tagSize: 4.2, margin: 6 },
  camera: { from: { fov: 24, az: 14, el: 22, dist: 235, target: [0, 8, 10] }, mid: { fov: 22, az: 10, el: 25, dist: 355, target: [0, 24, 2] }, to: { fov: 22, az: 5, el: 21, dist: 408, target: [0, 41, 0] } } });
