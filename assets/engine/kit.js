// kit.js — 상자 장치. 장치 표본 2번과 2단계 건물이 함께 쓴다.
//
// 납작한 전개도에서 상자가 되는 방식(각도 th 하나가 5장을 모두 정한다)
//   앞 벽   : 바닥의 z=zf 선에 경첩으로 붙어 뒤쪽(-z)으로 누워 있다가 th만큼 일어난다. 누웠을 때 윗면이 선 뒤의 바깥 면이다.
//   지붕    : 앞 벽 윗변에 이어져 늘 수평이다. 앞 벽이 일어나는 만큼 올라오면서 앞으로 온다(평행사변형).
//   옆 벽 2 : 바닥에 경첩으로 붙어 바깥쪽으로 누워 있다가 같은 각도 th로 일어난다. 누웠을 때 윗면이 선 뒤의 안쪽 면이다(바깥 그림은 뒷면).
//   뒤 벽   : 지붕 뒤쪽 밑에 이어져 th만큼 아래로 접힌다.
// 옆 벽을 앞 벽 옆변에 붙이지 않은 까닭: 그렇게 하면 옆 벽의 점 높이가 sin(th)·(b - a·cos(th))가 되어(a는 앞 벽에서 떨어진 거리, b는 바닥에서 높이)
// b < a·cos(th)인 곳이 중간 각도에서 바닥 아래로 내려간다.
// 옆 벽 윗변 높이와 지붕 밑면 높이가 둘 다 sin(th)에 비례하므로, 처마가 옆 벽 위를 지나도 일어나는 동안 닿지 않는다.
import { V, X, Y, frame, hinge, rect, rad } from '/engine/pm.js';

export function makeBox(S, o) {
  const t = o.t ?? 1.2, tr = o.tr ?? 1.8, e = o.e ?? 0, d = 0.15, gs = t + 0.25;
  // sides: 옆 벽을 두는 방식. 'out' 판에 붙여 바깥으로 눕힌다(기본) / 'hang' 지붕 밑 옆변에 매달아 지붕 아래 안쪽으로 접어 둔다(옆에 다른 건물이 붙을 때) / null 두지 않는다
  // 'hang'은 뒤 벽과 같은 식이다: 끝의 높이가 바닥 + 0.25 + (H - 벽 높이)·sin(th)여서 바닥 아래로 내려가지 않는다. 두 장이 지붕 밑에서 겹치지 않으려면 벽 높이 2개가 W보다 짧아야 한다.
  // trim: 'out' 옆 벽의 앞쪽을 줄이는 길이, roofInset: 지붕 판의 왼쪽·오른쪽 끝을 줄이는 길이
  const sd = Object.assign({ L: 'out', R: 'out' }, o.sides || {}), trim = Object.assign({ L: 0, R: 0 }, o.trim || {}), ri = Object.assign({ L: 0, R: 0 }, o.roofInset || {});
  const sidePts = (m, k) => (m === 'hang' ? rect(o.Dp - t - 0.5, o.H - 0.3) : rect(o.Dp + t - trim[k], o.H - 0.5));
  const { cx, W, Dp, H, name } = o, c = o.colors, art = o.art || {};
  const front = S.piece({ name: `${name}_front`, pts: rect(W, H), t, color: c.wall, back: c.inner || c.wall, art: art.front, ppm: o.ppm, outline: o.outline });
  const roof = S.piece({ name: `${name}_roof`, pts: rect(W + 2 * e - ri.L - ri.R, Dp + t + 2 * e), t: tr, color: c.roof, back: c.roof, side: c.roofSide, art: art.roof, ppm: o.ppm });
  const mkSide = (k) => (!sd[k] ? null : sd[k] === 'hang'
    ? S.piece({ name: `${name}_side${k}`, pts: sidePts('hang', k), t, color: c.wall, back: c.inner || c.wall, art: art.side, ppm: o.ppm, outline: o.outline })
    : S.piece({ name: `${name}_side${k}`, pts: sidePts('out', k), t, color: c.inner || c.wall, back: c.wall, artBack: art.side, ppm: o.ppm, outline: o.outline }));
  const sideL = mkSide('L'), sideR = mkSide('R');
  const back = o.back === false ? null : S.piece({ name: `${name}_back`, pts: rect(W - 0.6, H - 1), t, color: c.wall, back: c.inner || c.wall });
  // base: 이 상자가 놓인 면의 높이(y)와 앞뒤로 밀린 거리(z). 돌려주는 값은 이 상자의 지붕 윗면(위에 올릴 상자의 base)
  const set = (th, base = { y: 0, z: 0 }) => {
    const s = Math.sin(rad(th)), k = Math.cos(rad(th)), yb = base.y + 0.05, zf = o.zf + base.z;
    front.set(hinge(V(cx - W / 2, yb, zf), V(0, 0, -1), th));
    const yrb = yb + H * s + t * k + d;      // 지붕 밑면 높이
    const zfr = zf - H * k + t * s + e;      // 지붕 앞 가장자리
    roof.set(frame(V(cx - W / 2 - e + ri.L, yrb, zfr), X, V(0, 0, -1)));
    if (sd.L === 'out') sideL.set(hinge(V(cx - W / 2 - gs, yb, zf + t - trim.L), V(-1, 0, 0), th));
    if (sd.R === 'out') sideR.set(hinge(V(cx + W / 2 + gs, yb, zf - Dp), V(1, 0, 0), th));
    if (sd.L === 'hang') sideL.set(frame(V(cx - W / 2 - 0.25, yrb - 0.05, zfr - e - t - 0.3), V(0, 0, -1), V(k, -s, 0)));
    if (sd.R === 'hang') sideR.set(frame(V(cx + W / 2 + 0.25, yrb - 0.05, zfr - e - Dp + 0.2), V(0, 0, 1), V(-k, -s, 0)));
    if (back) back.set(frame(V(cx + W / 2 - 0.3, yrb - 0.05, zfr - e - t - Dp), V(-1, 0, 0), V(0, -s, -k)));
    return { y: yrb + tr, z: zfr - (o.zf + t + e) };
  };
  return { set, front, roof, sideL, sideR, back, t, tr, e };
}

// 우진각지붕: 수평 지붕 판 위에 누워 있던 경사면 4장(앞·뒤 2장은 윗변이 짧은 네모, 양옆 2장은 세모)이 일어나 가운데 용마루에서 만난다.
// 누웠을 때 서로 겹치므로 층을 달리해 눕힌다(옆 2장이 맨 아래, 앞이 그 위, 뒤가 맨 위).
// 일어나는 차례는 뒤 → 앞 → 옆이다. 같은 각도로 함께 일으키면 앞면과 옆면이 모서리 선(평면에서 45도 선)에서 늘 같은 높이가 되어 서로 뚫는다.
// 앞·뒤를 먼저 다 일으킨 뒤 옆을 일으키면, 옆면 가장자리의 높이가 l·sin(b)/cos(beta)로 앞면의 l·sin(beta)/cos(beta)보다 늘 낮다(b < beta).
export function makeHip(S, o) {
  const t = o.t ?? 1.0, be = rad(o.beta), { cx, W, D, name } = o;
  const s = (D / 2) / Math.cos(be) - 0.4, k = s * Math.cos(be);
  const trap = [[0.5, 0], [W - 0.5, 0], [W - 0.5 - k, s], [0.5 + k, s]], tri = [[0.5, 0], [D - 0.5, 0], [D / 2, s]];
  const mk = (n, pts) => S.piece({ name: `${name}_${n}`, pts, t, color: o.color, back: o.back || o.color });
  const front = mk('front', trap), back = mk('back', trap), left = mk('left', tri), right = mk('right', tri);
  // y: 지붕 판 윗면의 높이, zf: 지붕 판 앞 가장자리의 z. bB, bF, bS: 뒤·앞·옆 경사면의 각도(0～beta)
  const set = (y, zf, bB, bF, bS) => {
    const y1 = y + 0.05, y2 = y1 + t + 0.15, y3 = y2 + t + 0.15;
    left.set(hinge(V(cx - W / 2, y1, zf - D), V(1, 0, 0), bS));
    right.set(hinge(V(cx + W / 2, y1, zf), V(-1, 0, 0), bS));
    front.set(hinge(V(cx - W / 2, y2, zf), V(0, 0, -1), bF));
    back.set(hinge(V(cx + W / 2, y3, zf - D), V(0, 0, 1), bB));
  };
  return { set };
}
