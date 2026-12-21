// t_cut_eras_how.js — 시험 장면(실제 장소가 아닌 시험 값). 여러 시기 컷에서 untilHow로 없어지는 방식을 고른다. 네 건물의 터에 모두 다음 시기의 건물이 선다.
// 왼쪽부터 타기, 떼기, 흩어지기, 내려가기. 가운데 뒤의 행각은 흩어지기, 오른쪽 행각은 고르지 않아 내려간다
// 바라는 결과: 모든 프레임 겹침 0, 경고 0
import { cut } from '/engine/cut.js';
const a = (id, x0, x1, untilHow, roof) => ({ id, name: untilHow, x0, x1, zN: 0, zS: 13, h: 8, roof, wall: '#986436', glass: '#ffffff', shop: '#989698', era: '옛날', until: '옛날', untilHow });
const n = (id, x0, x1, h, wall) => ({ id, name: '새 건물', x0, x1, zN: -1, zS: 13, h, wall, glass: '#ffffff', era: '지금' });
export default cut({ title: '시기가 바뀔 때 없어지는 방식', seconds: 12, scale: 1.5, source: '시험 값', eras: ['옛날', '지금'],
  buildings: [a('a1', -46, -30, '타기', 'hip'), a('a2', -21, -5, '떼기', 'gable'), a('a3', 5, 21, '흩어지기', 'hip'), a('a4', 30, 46, '내려가기', 'hipgable'),
    n('n1', -46, -30, 16, '#e71b24'), n('n2', -21, -5, 22, '#ffc900'), n('n3', 5, 21, 19, '#0083cb'), n('n4', 30, 46, 24, '#00a54e')],
  rows: [{ id: 'r1', kind: 'row', name: '행각 1', x0: -14, x1: 2, zN: -24, zS: -21, h: 7, wall: '#b8473a', wallName: '빨강', until: '옛날', untilHow: '흩어지기' }, { id: 'r2', kind: 'row', name: '행각 2', x0: 12, x1: 28, zN: -24, zS: -21, h: 7, wall: '#b8473a', wallName: '빨강', until: '옛날' }],
  ground: [{ kind: 'road', x0: -50, x1: 50, zN: 21, zS: 29 }],
  camera: { from: { fov: 20, az: 8, el: 24, dist: 400, target: [0, 12, 0] }, mid: { fov: 20, az: 6, el: 26, dist: 410, target: [0, 12, 0] }, to: { fov: 20, az: 4, el: 28, dist: 420, target: [0, 12, 0] } } });
