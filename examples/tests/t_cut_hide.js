// t_cut_hide.js — 이름 가리기(hideNames, 간판의 hide)의 시험 장면
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0. a, c의 간판과 b의 세로 간판은 글자 없이 네모 색종이만 붙고, a의 이름표가 없고, 표지판은 빈 판이다.
// 이름을 가리지 않은 d의 「전광판」, b의 「서점」과 이름표 「나」, 길 이름 「큰길」은 그대로 읽힌다
import { cut } from '/engine/cut.js';
const p = (x0, x1, zN, zS) => [[x0, zN], [x1, zN], [x1, zS], [x0, zS]];
export default cut({ title: '이름 가리기', seconds: 10, scale: 1.5, source: '실제 자료가 아닌 시험 값', hideNames: ['a', 'c', 'board'],
  buildings: [
    { id: 'a', label: '가', x0: -62, x1: -42, zN: -12, zS: 6, h: 26, wall: '#bdbec0', glass: '#0083cb', signs: [{ side: 'south', at: 0.5, y: 23.6, h: 2.6, text: '우체국', color: '#e71b24' }] },
    { id: 'b', label: '나', x0: -36, x1: -14, zN: -10, zS: 6, h: 20, front: 'small', wall: '#ca952e', glass: '#33393c', signs: [{ side: 'south', at: 0.9, y: 12, h: 9, w: 2.2, text: '미술관', vertical: true, hide: true }, { side: 'south', at: 0.2, y: 3.4, h: 2.4, text: '서점', color: '#008a66' }] },
    { id: 'c', plan: p(-4, 18, -12, 6), h: 30, wall: '#ffffff', glass: '#80cff0', front: 'small', signs: [{ side: 'south', at: 0.3, y: 27.6, h: 2.4, text: '흰 벽', color: '#ffffff', ink: '#0083cb' }, { side: 'south', at: 0.75, y: 3.6, h: 2.4, text: '글자만', ink: '#e71b24' }, { side: 'east', at: 0.5, y: 20, h: 3, text: '동쪽', color: '#ffc900', ink: '#231f20' }, { side: 'roof', at: 0.5, h: 6, w: 14, color: '#00a54e', text: '옥상', back: 3 }] },
    { id: 'd', plan: p(28, 50, -12, 6), h: 16, wall: '#986436', glass: '#fef080', signs: [{ side: 'roof', at: 0.5, h: 8, w: 15, color: '#ffec00', ink: '#231f20', text: '전광판', back: 3 }] }],
  ground: [{ kind: 'road', x0: -66, x1: 56, zN: 16, zS: 30, label: '큰길' }],
  props: [{ kind: 'board', x: 23, z: 11, text: '종로' }, { kind: 'tree', x: -66, z: 11 }],
  camera: { from: { fov: 24, az: 14, el: 12, dist: 260, target: [0, 20, 6] }, mid: { fov: 22, az: 10, el: 16, dist: 380, target: [0, 20, 4] }, to: { fov: 22, az: 10, el: 22, dist: 520, target: [0, 18, 4] } } });
