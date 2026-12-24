// t_drum_gone.js — 둥근 건물이 떼기, 타기, 흩어지기, 내려가기로 없어지고, 내려간 터에 다른 둥근 건물이 선다. 실제 장소가 아니다
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0. 없어진 터에 바닥 색종이가 깔려 있다
import { cut } from '/engine/cut.js';
const ring = (cx, cz, r, n = 36) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i / n * 2 * Math.PI), cz + r * Math.sin(i / n * 2 * Math.PI)]);
const b = (id, cx, wall, gone, drum = {}) => ({ id, h: 15, plan: ring(cx, 0, 11), wall, glass: '#33393c', roofColor: '#989698', gone, drum });
export default cut({ title: '둥근 건물이 없어지는 시험', seconds: 9, scale: 1.8, source: '시험 화면이어서 자료가 없다',
  buildings: [ b('a', -48, '#e71b24', { at: 1, why: '헐림' }), b('b', -16, '#ffc900', { at: 1, why: '불탐' }, { cap: { kind: 'cone', h: 5 } }), b('c', 16, '#0083cb', { at: 1, why: '헐림', how: '흩어지기' }), b('d', 48, '#ec8cb7', { at: 1, why: '헐림', how: '내려가기' }, { fins: 32, lean: 12, terrace: 6, core: { r: 4 } }),
    { id: 'e', h: 20, plan: ring(48, 0, 12), wall: '#ffffff', glass: '#0083cb', roofColor: '#e71b24', after: 'd', drum: { cap: { kind: 'dome', h: 5 } } } ],
  ground: [{ kind: 'road', x0: -62, x1: 62, zN: 20, zS: 28 }],
  camera: { from: { fov: 24, az: 12, el: 22, dist: 420, target: [0, 8, 4] }, mid: { fov: 24, az: 4, el: 26, dist: 520, target: [0, 6, 4] }, to: { fov: 24, az: -6, el: 30, dist: 620, target: [0, 4, 4] } } });
