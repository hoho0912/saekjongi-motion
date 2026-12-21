// t_cut_gone_how.js — 시험 장면(실제 장소가 아닌 시험 값). 없어지는 방식 4가지를 gone.how로 골라 한 화면에서 비교한다.
// 왼쪽부터 타기, 떼기, 흩어지기, 내려가기. 뒤쪽 2채는 고르지 않은 것이다: 그 터에 다음 건물이 서는 건물(내려가기가 된다)과 빈 터로 남는 건물(떼기가 된다)
// 바라는 결과: 모든 프레임 겹침 0, 경고 0. 출력의 「없어지는 건물」에 건마다의 방식이 적힌다
import { cut } from '/engine/cut.js';
const b = (id, x0, x1, wall, how) => ({ id, name: how, label: how, x0, x1, zN: 0, zS: 13, h: 13, wall, glass: '#ffffff', shop: '#33393c', gone: { at: 1.2, why: '헐림', how } });
export default cut({ title: '없어지는 방식 4가지', seconds: 8, scale: 1.5, source: '시험 값',
  buildings: [b('g1', -46, -32, '#e71b24', '타기'), b('g2', -20, -6, '#ffc900', '떼기'), b('g3', 6, 20, '#0083cb', '흩어지기'), b('g4', 32, 46, '#00a54e', '내려가기'),
    { id: 'o1', name: '옛 건물', x0: -26, x1: -8, zN: -30, zS: -16, h: 10, roof: 'hip', wall: '#986436', glass: '#ffffff', gone: { at: 1.2, why: '헐림' } },
    { id: 'n1', name: '새 건물', label: '새 건물', x0: -26, x1: -8, zN: -31, zS: -16, h: 24, wall: '#6d2b8a', glass: '#ffffff', after: 'o1' },
    { id: 'o2', name: '빈 터로 남는 건물', x0: 10, x1: 28, zN: -30, zS: -16, h: 9, roof: 'gable', wall: '#986436', glass: '#ffffff', gone: { at: 1.2, why: '헐림' } }],
  ground: [{ kind: 'road', x0: -50, x1: 50, zN: 21, zS: 29 }],
  camera: { from: { fov: 20, az: 8, el: 24, dist: 400, target: [0, 14, 0] }, mid: { fov: 20, az: 6, el: 26, dist: 410, target: [0, 14, 0] }, to: { fov: 20, az: 4, el: 28, dist: 420, target: [0, 12, 0] } } });
