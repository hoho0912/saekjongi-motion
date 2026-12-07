// 금속 색종이 확인 장면. 실제 건물이 아닌 시험 화면이다.
// 흰 종이 2장을 나란히 세운다. 두 종이 모두 왼쪽부터 24 금색, 25 은색, 1 밝은빨강을 붙였다. 왼쪽 종이는 stick의 { metal: true }를 켰고(금색, 은색만), 오른쪽 종이는 껐다.
// 종이가 60도에서 90도로 일어나는 동안 금속 종이에 비친 빛이 바뀌는지 본다.
import { V, rect, hinge, smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage, saek } from '/engine/layers.js';
export default {
  title: '금속 색종이 켠 것과 끈 것', duration: 3, stage: paperStage({ W: 200, D: 140 }),
  cameras: [{ fov: 22, az: 14, el: 16, dist: 230, target: [0, 20, 0] }],
  build(S) {
    const LY = makeLayers(S);
    const mk = (name, x0, metal) => {
      const L = LY.white(name, rect(80, 42, 0, 0));
      LY.stick(L, 'gold', rect(22, 30, 3, 6), saek(24), metal ? { metal: true } : {});
      LY.stick(L, 'silver', rect(22, 30, 29, 6), saek(25), metal ? { metal: true } : {});
      LY.stick(L, 'red', rect(22, 30, 55, 6), saek(1));
      LY.tab(`${name}_tab`, [x0, 0], V(0, 0, -1), 3, 74);
      return (th) => L.set(hinge(V(x0, 0.65, 0), V(0, 0, -1), th));
    };
    const A = mk('metal_on', -88, true), B = mk('metal_off', 8, false);
    return (t) => { const th = 60 + 30 * smooth(seg(t, 0.3, 2.3)); A(th); B(th); return { angle: +th.toFixed(1) }; };
  },
};
