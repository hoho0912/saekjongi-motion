// winter.js — 하늘 종이(sky)와 눈(snow). 장면 파일은 이 파일을 바로 쓰지 않고 cut.js의 sky, snow 칸으로 쓴다
// 정한 것:
//   ① 하늘 종이: 카드 북쪽 가장자리에 세운 흰 종이 1장에 하늘 색 색종이를 붙이고, 그 위에 눈이면 눈 덮인 언덕 2겹과 눈송이, 눈이 아니면 구름을 붙인다. 바탕(카드 밖)은 하양 그대로다
//   ② 내리는 눈: 작게 오린 흰 종이가 뒤집히며 떨어진다. 자리와 도는 각도는 시각 t로만 정해져서 어느 프레임을 먼저 찍어도 같은 그림이다
//      본 영상: 구멍 뚫린 통을 돌려 무대에 눈을 떨어뜨리는 영상 https://www.youtube.com/watch?v=mbR11mBpaI4 (조각이 듬성듬성 고르지 않게 떨어지고, 뒤집히면서 넓게 보였다 가늘게 보였다 한다)
//      눈사람과 색종이 눈송이의 모양은 종이를 오려 찍은 영상 https://www.youtube.com/watch?v=faeFZPAhvKg 를 보고 정했다
//   ③ 쌓인 눈: 기와지붕은 처마 줄만 기와 색을 남기고 윗줄을 하양으로, 평지붕은 지붕 색 위에 가장자리가 고르지 않은 하양 1장을 겹쳐 붙인다
// 무엇을 막는가 · 못 막는가: 하늘 종이는 다른 조각과 같이 겹침 검사를 받는다. 내리는 눈은 종이를 지나가므로 겹침 검사에서 뺀다(건물 속으로 들어간 눈은 벽과 지붕에 가려 보이지 않는다)
import { THREE, V, rect, circle } from '/engine/pm.js';
import { saek } from '/engine/layers.js';
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const hsh = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return ((x >>> 0) % 10007) / 10007; };
// 여섯 갈래 눈송이 1장의 윤곽. L은 가운데에서 끝까지의 길이
export const flakeShape = (cx, cy, L, rot = 0) => { const w = L * 0.085, arm = [[0.24, -w / L], [0.5, -w / L], [0.7, -0.27], [0.8, -0.2], [0.66, -w / L], [1, -w / L], [1, w / L], [0.66, w / L], [0.8, 0.2], [0.7, 0.27], [0.5, w / L], [0.24, w / L]], out = [];
  for (let k = 0; k < 6; k++) { const a = rot + k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a); for (const [u, v] of arm) out.push([cx + L * (u * c - v * s), cy + L * (u * s + v * c)]); } return out; };
// 하늘 종이. W, D: 카드(mm), H: 하늘 종이의 높이(mm), color: 25색 가운데 하나의 색 값
// w: 하늘 종이의 너비(적지 않으면 카드보다 12mm 좁게). 사진과 같은 화면에서는 cut.js가 화면을 덮는 너비를 준다
export function addSky(S, LY, { W, D, H, w = W - 12, color, snow }) {
  const z = -D / 2 + 0.7, R = rng(20_261_224), P = LY.white('sky', rect(w, H, -w / 2, 0)), X0 = -w / 2 + 1, X1 = w / 2 - 1;
  LY.stick(P, 'sheet', rect(w - 2, H - 2, X0, 1), color);
  const hill = (nm, h, amp, ph, c, ply) => { const top = []; for (let i = 0; i <= 24; i++) { const x = X1 - 0.4 - (X1 - X0 - 0.8) * i / 24; top.push([x, h + amp * Math.sin(x * 0.045 + ph) + amp * 0.4 * Math.sin(x * 0.11 + ph * 2)]); }
    LY.stick(P, nm, [[X0 + 0.4, 1.4], [X1 - 0.4, 1.4], ...top], c, { ply }); };
  if (snow) {
    const far = color === saek(17) ? saek(18) : saek(17);
    hill('hill0', H * 0.24, H * 0.05, 0.6, far, 2); hill('hill1', H * 0.15, H * 0.04, 2.4, saek(19), 3);
    // 눈송이(큰 것부터)와 동그란 눈을 서로 닿지 않게 놓는다
    const put = [], lo = H * 0.36; const place = (r) => { for (let k = 0; k < 60; k++) { const x = X0 + r + 1 + R() * (X1 - X0 - 2 * r - 2), y = lo + r + R() * (H - lo - 2 * r - 2.5); if (put.every(([a, b, q]) => Math.hypot(a - x, b - y) > q + r + 2.5)) { put.push([x, y, r]); return [x, y]; } } return null; };
    const n = Math.round(w * H / 1300); for (let i = 0; i < n; i++) { const r = i < n / 3 ? 5.2 : 3.4, p = place(r); if (p) LY.stick(P, `flake${i}`, flakeShape(p[0], p[1], r, R()), saek(19), { ply: 2 }); }
    for (let i = 0; i < n * 3; i++) { const r = 0.6 + 0.5 * R(), p = place(r); if (p) LY.stick(P, `dot${i}`, circle(r, 12, p[0], p[1]), saek(19), { ply: 2 }); }
  } else { const n = Math.max(3, Math.round(w / 45)); for (let i = 0; i < n; i++) { const a = 8 + 5 * R(), x = X0 + a + 3 + (X1 - X0 - 2 * a - 6) * (i + 0.2 + 0.6 * R()) / n, y = H * (0.62 + 0.26 * R()); LY.stick(P, `cloud${i}`, circle(1, 20).map(([u, v]) => [Math.max(X0 + 1, Math.min(X1 - 1, x + u * a)), y + v * a * 0.24]), saek(19), { ply: 2 }); } }
  LY.upright(P, 0, z, { y: 0.65 }); const f = Math.min(w, W - 12) / 2 - 2; LY.ground('sky_ft', -f, z + 0.6, f, z + 2.1, saek(19)); return P;   // 카드에 붙인 부분은 길 띠(높이 0.27mm)보다 낮게 둔다
}
// 내리는 눈. H: 떨어지기 시작하는 높이(mm), n: 장 수
export function makeSnowfall(S, { W, D, H, n }) {
  const R = rng(20_261_225), F = [];
  for (let i = 0; i < n; i++) { const r = 0.75 + 0.6 * R(), k = 5 + Math.floor(R() * 3), a0 = R() * 6.28, pts = Array.from({ length: k }, (_, j) => { const a = a0 + j * 2 * Math.PI / k, q = r * (0.8 + 0.35 * R()); return [q * Math.cos(a), q * Math.sin(a)]; });
    const p = S.piece({ name: `snowfall${i}`, pts, t: 0.12, color: saek(19), nocheck: true });
    F.push({ p, x: (R() - 0.5) * (W - 10), z: (R() - 0.5) * (D - 8), T: 5.5 + 3.5 * R(), ph: R(), sw: 2 + 4 * R(), ws: 0.8 + 0.9 * R(), a: R() * 6.28, rx: (R() < 0.5 ? -1 : 1) * (1.2 + 2.2 * R()), rz: (R() - 0.5) * 3, ax: V(R() - 0.5, 0.3 * (R() - 0.5), R() - 0.5).normalize() }); }
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), hx = W / 2 - 3, hz = D / 2 - 3, cl = (v, h) => Math.max(-h, Math.min(h, v));
  return { n, update(t) { for (const f of F) { const u = (t / f.T + f.ph) % 1, y = H * (1 - u) + 0.8;
    M.makeRotationAxis(f.ax, f.a + f.rx * t).multiply(M2.makeRotationZ(f.rz * t)); M.setPosition(cl(f.x + f.sw * Math.sin(f.ws * t + f.a), hx), y, cl(f.z + f.sw * 0.5 * Math.cos(f.ws * 0.8 * t + f.a), hz)); f.p.mesh.matrix.copy(M); } } };
}
// 기와 1장의 색: 처마 줄은 기와 색이 드문드문 하양, 윗줄은 하양. k는 비탈 이름(팔작의 위쪽 비탈은 u로 끝난다)
export const snowTile = (tile) => (k, r, c) => (r > 0 || /u$/.test(k) || hsh(`${k}_${c}`) < 0.3 ? saek(19) : tile);
// 평지붕에 덮는 눈: 네모 w × d의 가장자리를 0～1.1mm 안으로 고르지 않게 들인 윤곽
export const snowPatch = (w, d, x0, y0, key) => { const P = [], side = (ax, ay, bx, by, nx, ny) => { const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 3.5)); for (let i = 0; i < n; i++) { const u = i / n, q = i === 0 ? 0 : 1.1 * hsh(`${key}${P.length}`); P.push([ax + (bx - ax) * u + nx * q, ay + (by - ay) * u + ny * q]); } };
  const x1 = x0 + w, y1 = y0 + d; side(x0, y0, x1, y0, 0, 1); side(x1, y0, x1, y1, -1, 0); side(x1, y1, x0, y1, 0, -1); side(x0, y1, x0, y0, 1, 0); return P; };
