// p01_paste.js — 색종이를 붙이는 움직임 2가지(4.8초), 0.15.0.
// 유튜브 「표현기법 :: 색종이 콜라주」(https://www.youtube.com/watch?v=CIl05jWnQZY)에서 본 차례를 옮겼다: 풀은 흰 바탕에 넓게 바르고 번들거리는 자국이 남는다 → 조각을 바로 위에서 놓고 누른다
//   → 큰 조각은 모양을 맞춰 오린 1장으로 붙인다 → 작은 조각은 마지막에 덧붙인다 → 작은 조각으로 채울 때는 모양·방향·차례가 제각각이다 → 다 붙은 조각은 반듯하게 맞지 않는다
// ② 놓였다가 눌려 붙기(paste): 색종이 1장이 면 앞에서 조금 기울어진 채 놓이고, 아래쪽이 먼저, 옆쪽이 나중에 눌린다. 붙은 뒤에도 가운데를 축으로 조금 돌아가 있다
// ③ 조각으로 채우기(fill): 폭과 기울기가 제각각인 조각을 고르지 않은 차례와 간격으로 한 장씩 붙인다
// 도구(딱풀, 가위)와 손은 화면에 두지 않는다. 줄과 칸을 같은 간격으로 차례로 훑어 붙이지 않는다. 그림은 실제 건물이 아니다
// 무엇을 막는가 · 못 막는가: 눌리는 동안의 색종이는 겹침 검사에서 뺀다(nocheck). 다 붙은 뒤에는 검사한다. 색종이가 놓이는 길에 다른 종이가 있는지는 검사하지 못하므로 모음 그림에서 본다
import { rect, flat, smooth, seg, THREE } from '/engine/pm.js';
import { makeLayers, paperStage, saek, nearSaek } from '/engine/layers.js';
const ns = (h, q = { noMetal: true }) => saek(nearSaek(h, q));
const C = { wall: ns('#e7c796'), glass: ns('#2c4f86', { gallae: '파랑' }), sign: ns('#d0302a', { gallae: '빨강' }), roof: ns('#959a99'), grass: ns('#7fae5a', { gallae: '초록' }), leaf: ns('#3f8f4a', { gallae: '초록' }), walk: ns('#d9d5cc'), sky: saek(17), snow: saek(19) };
const Tm = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), R = (ax, deg) => new THREE.Matrix4()[`makeRotation${ax}`](deg * Math.PI / 180);
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const b = { cx: 0, zF: 4, w: 64, d: 30, H: 32 }, CAM = [{ fov: 18, az: -20, el: 20, dist: 430, target: [0, 12, 10] }];
export default { title: '색종이를 붙이는 움직임', duration: 4.8, stage: paperStage({ W: 150, D: 110, tableColor: C.sky }), cameras: CAM, shotAt: () => 0,
  build(S) { const LY = makeLayers(S, {}), B = LY.fbox('bd', b.cx, b.zF, b.w, b.d, b.H, { top: 'fly' }), acts = [], pops = [], fills = [], rr = rnd(7), last = () => S.pieces[S.pieces.length - 1], x0 = -b.w / 2, top = b.H - 1;
    // ② 붙는 색종이 1장. [xl, yb, w, h]는 면의 좌표에서 그 색종이의 네모, skew는 다 붙은 뒤에 돌아가 있는 각도의 한도(도)
    const paste = (face, p, [xl, yb, w, h], t0, dur, skew = 0.5) => { const F = B.M0[face], rz = (rr() - 0.5) * 2 * skew, side = rr() < 0.5 ? 1 : -1;
      acts.push({ p, F, Fi: F.clone().invert(), xl: side > 0 ? xl : xl + w, yb, side, rest: Tm(xl + w / 2, yb + h / 2, 0).multiply(R('Z', rz)).multiply(Tm(-xl - w / 2, -yb - h / 2, 0)), t0, dur }); };
    const wins = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) wins.push(rect(6.4, 4.2, x0 + 3.2 + c * 9.8, 7 + r * 6));
    const gl = [x0 + 0.6, 0.6, b.w - 1.2, top - 0.6], wl = [x0 + 0.6, 0.6, b.w - 1.2, top - 0.6], sg = [x0 + 18, 1.2, 28, 4.6], rf = [1.2, 1.2, b.w - 2.4, b.d - 3.2];
    B.add('front', 'glass', rect(gl[2], gl[3], gl[0], gl[1]), C.glass); paste('front', last(), gl, 1.0, 0.75);
    B.add('front', 'wall', [rect(wl[2], wl[3], wl[0], wl[1]), ...wins], C.wall, { ply: 2 }); paste('front', last(), wl, 1.9, 0.85, 0.4);   // 큰 조각: 창을 오린 벽 색종이 1장
    B.add('front', 'sign', rect(sg[2], sg[3], sg[0], sg[1]), C.sign, { ply: 3 }); paste('front', last(), sg, 2.9, 0.55, 1.8);            // 작은 조각: 마지막에 덧붙인다
    B.add('top', 'rf', rect(rf[2], rf[3], rf[0], rf[1]), C.roof); paste('top', last(), rf, 2.4, 0.7, 0.4);
    B.place(); for (const a of acts) a.base = a.p.mesh.matrix.clone();
    LY.field('walk', -70, 70, b.zF + 2.6, 30, 5, 1, C.walk, { seed: 3 });
    // ③ 조각으로 채우기: 풀밭 14장
    { const n = 14, xa = -70, xb = 70, zN = 32, zS = 50, xs = [xa]; for (let i = 1; i < n; i++) xs.push(xa + (xb - xa) * (i + (rr() - 0.5) * 0.7) / n); xs.push(xb);
      const order = [...Array(n).keys()].sort(() => rr() - 0.5); let tt = 3.2;
      for (let i = 0; i < n; i++) { const a = xs[i] + 0.7, c = xs[i + 1] - 0.7, j1 = (rr() - 0.5) * 0.9, j2 = (rr() - 0.5) * 0.9, zt = zN + rr() * 2, zb = zS - rr() * 2;
        const p = S.piece({ name: `gr${i}`, pts: [[a + j1, -zb], [c + j1, -zb], [c + j2, -zt], [a + j2, -zt]], t: 0.2, color: i % 3 ? C.grass : C.leaf }).set(flat(0, 0.05, 0));
        fills.push({ p, zE: zb, base: p.mesh.matrix.clone(), k: order.indexOf(i) }); }
      fills.sort((p, q) => p.k - q.k).forEach((q) => { q.t0 = tt; tt += 0.04 + rr() * 0.08; }); }
    const hide = (p, h) => { p.mesh.visible = !h; p.nocheck = h; };
    return (t) => { let on = 0;
      for (const q of pops) hide(q.p, t < q.t0 || t >= q.t1);
      for (const a of acts) { const u = seg(t, a.t0, a.t0 + a.dur);
        if (u <= 0) { hide(a.p, true); continue; }
        a.p.mesh.visible = true; a.p.nocheck = u < 1; if (u >= 1) on++;
        // 면 앞 5mm에서 기울어진 채 놓이고(앞 45%), 아래쪽이 먼저 눌리고 옆쪽이 나중에 눌린다
        const d = 5 * (1 - smooth(seg(u, 0, 0.45))), e1 = 1 - smooth(seg(u, 0.3, 0.72)), e2 = 1 - smooth(seg(u, 0.5, 1));
        const L = Tm(0, 0, d + 0.7 * e2).multiply(Tm(a.xl, a.yb, 0)).multiply(R('X', 13 * e1)).multiply(R('Y', -9 * a.side * e2)).multiply(Tm(-a.xl, -a.yb, 0));
        a.p.mesh.matrix.copy(a.F.clone().multiply(L).multiply(a.rest).multiply(a.Fi).multiply(a.base)); }
      for (const q of fills) { const u = seg(t, q.t0, q.t0 + 0.3);
        if (u <= 0) { hide(q.p, true); continue; }
        q.p.mesh.visible = true; q.p.nocheck = u < 1;
        const e = 1 - smooth(u); q.p.mesh.matrix.copy(Tm(0, 0.05 + 1.6 * e, q.zE).multiply(R('X', 16 * e)).multiply(Tm(0, -0.05, -q.zE)).multiply(q.base)); }
      return { on: `${on}/${acts.length}` }; }; } };
