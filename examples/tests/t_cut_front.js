// t_cut_front.js — 건물 앞모습(front)과 층마다 다른 색(zones), 간판(signs), 작은 종이(버스, 차의 앞모습, 잎이 진 나무, 표지판)의 시험 장면
// 둥근 지붕(vault), 창이 없는 벽(plain), 소나무(pine)도 함께 본다
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0. 간판 글자가 뒤집히지 않고 바로 읽힌다(평면 상자 c, 네모 상자 a, 앞모습 종이 b2)
import { cut } from '/engine/cut.js';
const p = (x0, x1, zN, zS) => [[x0, zN], [x1, zN], [x1, zS], [x0, zS]];
export default cut({ title: '앞모습과 간판', seconds: 10, scale: 1.5, source: '실제 자료가 아닌 시험 값', sky: { h: 46 },
  buildings: [
    { id: 'a', x0: -62, x1: -44, zN: -12, zS: 6, h: 26, front: 'bands', wall: '#bdbec0', glass: '#0083cb', shop: '#33393c', signs: [{ side: 'south', at: 0.5, y: 23.6, h: 2.6, text: '우체국', color: '#e71b24' }] },
    { id: 'b1', x0: -40, x1: -26, zN: -10, zS: 6, h: 30, front: 'fins', wall: '#ffffff', glass: '#33393c' }, { id: 'b2', x0: -26, x1: -12, zN: -10, zS: 6, h: 14, front: 'small', wall: '#ca952e', glass: '#33393c', signs: [{ side: 'south', at: 0.9, y: 8, h: 9, w: 2.2, text: '미술관', vertical: true }] }, { id: 'b3', x0: -12, x1: 2, zN: -10, zS: 6, h: 22, front: 'curtain', wall: '#ffffff', glass: '#80cff0' },
    { id: 'c', plan: p(8, 28, -12, 6), h: 36, wall: '#d07429', glass: '#fddfc8', front: 'small', zones: [{ h: 12, wall: '#33393c', glass: '#ca952e' }, { h: 26 }, { wall: '#ffffff', glass: '#80cff0', front: 'curtain' }], signs: [{ side: 'south', at: 0.08, y: 4.2, h: 2.4, text: '서점', color: '#008a66' }, { side: 'east', at: 0.5, y: 20, h: 3, text: '동쪽', color: '#ffc900', ink: '#231f20' }] },
    { id: 'd', plan: p(34, 54, -12, 6), h: 16, wall: '#986436', glass: '#fef080', zones: [{ h: 12 }, { front: 'plain' }], signs: [{ side: 'roof', at: 0.5, h: 8, w: 15, colors: ['#ffec00', '#00a54e'], text: '전광판', back: 3 }] },
    { id: 'e', x0: 60, x1: 80, zN: -12, zS: 6, h: 18, roof: 'vault', roofColor: '#008a66', wall: '#008a66', glass: '#80cff0', front: 'curtain' }],
  ground: [{ kind: 'road', x0: -66, x1: 82, zN: 16, zS: 30 }],
  props: [{ kind: 'bus', x: -40, z: 22 }, { kind: 'bus', x: -14, z: 22, view: 'front', color: '#00a54e' }, { kind: 'car', x: 0, z: 24, view: 'front', color: '#ffc900' }, { kind: 'car', x: 14, z: 22 }, { kind: 'baretree', x: 31, z: 12 }, { kind: 'baretree', x: -65, z: 12, color: '#33393c' }, { kind: 'pine', x: 57, z: 11 }, { kind: 'board', x: 5, z: 11, text: '종로' }, { kind: 'board', x: 46, z: 22, color: '#00a54e' }],
  camera: { from: { fov: 24, az: 10, el: 12, dist: 260, target: [0, 20, 6] }, mid: { fov: 22, az: 8, el: 16, dist: 420, target: [0, 22, 4] }, to: { fov: 22, az: 8, el: 18, dist: 580, target: [0, 24, 4] } } });
