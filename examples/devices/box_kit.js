// box_kit.js — 접은 상자를 없애는 움직임 표본(b01～b04)이 함께 쓰는 시험 건물과 마당. 실제 건물이 아니다.
import { rect, circle } from '/engine/pm.js';
import { saek } from '/engine/layers.js';
export const C = { WALL: saek(13), ROOF: saek(7), STONE: saek(20), DARK: saek(21), SAND: saek(16), SNOW: saek(19), LEAF: saek(6), BROWN: saek(12), EARTH: saek(14) };
export const CAM = [{ fov: 18, az: 16, el: 27, dist: 560, target: [0, 12, 2] }, { fov: 20, az: 24, el: 17, dist: 230, target: [0, 12, 10] }];
const ell = (cx, cy, rx, ry, n = 14) => circle(1, n).map(([a, b]) => [cx + a * rx, cy + b * ry]);
// 시험 건물: 벽은 창을 뚫은 색종이 1장, 문과 띠는 그 위에 겹쳐 붙이고, 지붕은 색종이를 칸으로 잘라 붙였다
export function testBox(LY, b, q = {}) {
  const B = LY.fbox('bx', b.cx, b.zF, b.w, b.depth, b.H, q), hw = b.w / 2, wins = (x0, wd, n) => { const o = []; for (let r = 0; r < 2; r++) for (let k = 0; k < n; k++) o.push(rect(4, 5, x0 + (wd - n * 4) / (n + 1) * (k + 1) + k * 4, 5.6 + r * 9)); return o; };
  B.add('front', 'wall', [rect(b.w - 1.4, b.H - 3.4, -hw + 0.7, 2.6), ...wins(-hw, b.w, 7).filter((r) => Math.abs(r[0][0] + 2) > 6)], C.WALL);
  B.add('front', 'base', rect(b.w - 1.4, 1.6, -hw + 0.7, 0.6), C.STONE).add('front', 'door', rect(7, 12, -3.5, 2.8), C.DARK, { ply: 2 }).add('front', 'band', rect(b.w - 3, 2, -hw + 1.5, b.H - 3.6), C.SNOW, { ply: 2 });
  for (const f of ['east', 'west']) B.add(f, 'wall', [rect(b.depth - 2.8, b.H - 3.4, 0.7, 2.6), ...wins(0, b.depth - 1.4, 4)], C.WALL).add(f, 'base', rect(b.depth - 2.8, 1.6, 0.7, 0.6), C.STONE);
  B.add('rear', 'wall', rect(b.w - 1.4, b.H - 3.4, -hw + 0.7, 2.6), C.WALL, { back: true });
  B.tile('top', 'rf', rect(b.w - 2, b.depth - 2.8, 1, 1), 1, b.depth - 1.8, 3, 13, C.ROOF, { ply: 1, lap: false, gap: 0.8 });
  return B;
}
// 마당: 모래 색종이와 나무 2그루(세운 종이). skip: 색종이를 붙이지 않을 네모 [x0, zN, x1, zS]
export function yard(LY, W, D, skip) {
  const [sx0, szN, sx1, szS] = skip;
  LY.field('ya', -W / 2 + 4, W / 2 - 4, -D / 2 + 4, szN - 1, 4, 2, C.SAND, { seed: 3 }); LY.field('yb', -W / 2 + 4, W / 2 - 4, szS + 1, D / 2 - 4, 4, 2, C.SAND, { seed: 7, folds: [5] });
  LY.field('yc', -W / 2 + 4, sx0 - 1, szN, szS, 1, 2, C.SAND, { seed: 11 }); LY.field('yd', sx1 + 1, W / 2 - 4, szN, szS, 1, 2, C.SAND, { seed: 13 });
  [[-W / 2 + 16, D / 2 - 22], [W / 2 - 18, D / 2 - 30]].forEach(([x, z], i) => { const P = LY.white(`tree${i}`, [[-0.8, 0], [0.8, 0], [0.8, 6], ...ell(0, 11.5, 5.6, 6, 16).slice(13), ...ell(0, 11.5, 5.6, 6, 16).slice(0, 12), [-0.8, 6]]);
    LY.stick(P, 'trunk', rect(1, 5.8, -0.5, 0.4), C.BROWN); LY.stick(P, 'leaf', ell(0, 11.5, 4.9, 5.3, 16), C.LEAF); LY.upright(P, x, z, { y: 0.65 }); LY.foot(`tree${i}_ft`, x - 1.6, 3.2, z, { d: 2.4 }); });
}
