// drum.js — 둥근 건물(drum). 장면 파일은 이 파일을 바로 쓰지 않고 cut.js의 건물 칸 drum으로 쓴다
// 정한 것:
//   ① 벽은 2가지다. 기본은 창이 층마다 줄지은 벽: 둘레를 칸 너비(bay)로 나눠 평평한 흰 종이를 이어 세우고, 네모 건물과 같은 겉면(cut.js의 face)을 칸마다 붙인다.
//      fins를 적으면 기운 판과 유리가 번갈아 도는 벽: 둘레를 fins개 모듈로 나누고, 모듈마다 판 1장과 유리 1장을 세운다. 위 끝이 아래 끝보다 lean도 돌아가 있고, cover는 판이 모듈에서 차지하는 폭의 비 [땅, 벽 윗선]다.
//      이 벽에는 색종이를 붙이지 않은 흰 띠(band), 띠 아래의 아랫벽(plinth)과 문(doors)을 둘 수 있다
//   ② 지붕: 두꺼운 흰 종이 원판에 지붕 색 조각을 돌려 붙이고, 그 위에 원뿔(cone)이나 돔(dome)을 얹거나, 옥상(terrace)과 살을 두른 낮은 원통(core)을 둔다
//   ③ 나타나는 움직임은 접은 상자와 같다: 색을 붙이지 않은 채 카드의 구멍에서 올라오고, 다 올라온 뒤 색종이가 붙는다. 처마가 벽보다 넓어 좁은 칼집으로는 나올 수 없으므로
//      구멍은 지붕만 하게 뚫고, 올라오는 동안에만 연다(cut.js가 그 밖의 때에는 구멍을 메운 카드를 보인다)
// 무엇을 막는가 · 못 막는가: 조각은 모두 겹침 검사를 받는다. 이웃한 종이가 닿지 않게 종이를 조금씩 줄인다. 없어질 때는 접은 상자와 같은 네 방식을 쓴다. 떼기는 색종이를 뗀 뒤 구멍을 다시 열어 내려보낸다
// 방향: 각도(도)는 카드 남쪽이 0이고 동쪽(오른쪽)이 90, 서쪽이 −90이다. 바깥에서 남쪽 벽을 보면 각도가 커지는 쪽이 오른쪽이다
import { THREE, V, Y, rad, frame, flat, rect, circle } from '/engine/pm.js';

const at = (r, deg, y, c) => V(c[0] + r * Math.sin(rad(deg)), y, c[1] + r * Math.cos(rad(deg)));
const norm180 = (d) => ((d % 360) + 540) % 360 - 180;
// [[각도, 높이], …]를 둘레를 따라 읽는다. 점 사이는 오르내림이 새로 생기지 않는 3차 곡선으로 잇는다(점마다 평평해지지 않게 이웃한 점의 기울기를 쓴다)
export const ringCurve = (pts) => { const P = pts.map(([d, h]) => [norm180(d), h]).sort((a, b) => a[0] - b[0]), n = P.length; if (n < 3) return n === 1 ? () => P[0][1] : (deg) => { const d = norm180(deg), w = ((P[1][0] - P[0][0]) % 360 + 360) % 360, u = ((d - P[0][0]) % 360 + 360) % 360, k = u <= w ? u / w : 1 - (u - w) / (360 - w); return P[0][1] + (P[1][1] - P[0][1]) * k; };
  const gap = (i) => ((P[(i + 1) % n][0] - P[i][0]) % 360 + 360) % 360 || 360, sl = P.map((p, i) => (P[(i + 1) % n][1] - p[1]) / gap(i)), m = P.map((_, i) => { const a = sl[(i + n - 1) % n], b = sl[i]; return a * b <= 0 ? 0 : 2 * a * b / (a + b); });
  return (deg) => { const d = norm180(deg); let i = P.findIndex((p) => p[0] > d) - 1; if (i < 0) i = n - 1; const g = gap(i), u = (((d - P[i][0]) % 360 + 360) % 360) / g, j = (i + 1) % n, u2 = u * u, u3 = u2 * u;
    return Math.max(0, (2 * u3 - 3 * u2 + 1) * P[i][1] + (u3 - 2 * u2 + u) * g * m[i] + (3 * u2 - 2 * u3) * P[j][1] + (u3 - u2) * g * m[j]); }; };
// 볼록 다각형을 a·x + b·y ≥ c 쪽만 남긴다
const half = (P, a, b, c) => { const out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c; if (dp >= 0) out.push(p); if ((dp >= 0) !== (dq >= 0)) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return out; };
const areaOf = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
// 볼록 다각형(반시계)을 변마다 d씩 안으로 줄인다
const inset = (P, d) => { let R = P; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1e-6) continue; const nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L; R = half(R, nx, ny, nx * p[0] + ny * p[1] + d); if (R.length < 3) return []; } return R; };
// 아주 가까운 점을 합친다
const tidy = (P) => P.filter((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05; });
// 다각형의 가장 좁은 폭(변마다 가장 먼 점까지의 거리 가운데 가장 작은 것)
const widthOf = (P) => { let w = Infinity; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1e-6) continue; w = Math.min(w, Math.max(...P.map((r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / L))); } return w; };

// 둥근 건물 1채. D: { c [x, z] 가운데(mm), R 위 반지름, Rb 땅에서의 반지름, H 벽 높이, cells 창이 있는 벽의 칸 수, face(add, W, H, i) 칸 1개의 겉면을 붙이는 함수, cap { kind 'cone'·'dome', h } 지붕, fins, lean, cover, band(각도 → mm), bandW 띠의 폭, plinth(각도 → mm), doors [{ at, w, h }](w는 도, h는 mm),
//   terrace 옥상 반지름, core { r, h }, C: 색 { panel, glass, low, lowGlass, plinth: [..], door, roof, terrace, core, coreRoof }, metal 판이 금속인가 }
export function drumBox(S, LY, name, D) {
  const y0 = 0.65, { c, R, Rb, H, fins: n = 0, lean = 0 } = D, al = 360 / (n || 1), TB = LY.o.TB, parts = [], whites = [];
  const put = (p, M, top = false) => { parts.push({ p, M, top }); whites.push(p); p.set(M); return p; };
  const seam = 0.1, edge = 0.3;   // 종이끼리 닿지 않게 흰 종이를 줄이는 폭, 색종이 둘레에 남기는 흰 테두리(mm)
  const [q0, q1] = D.cover || [0.5, 0.5];   // 판이 모듈에서 차지하는 폭의 비(땅, 벽 윗선)
  // 벽 위의 점: s는 땅에서의 각도, y는 높이. 땅의 점과 lean만큼 돌아간 윗선의 점을 곧은 선으로 잇는다
  const wall = (s, y) => at(Rb, s, y0, c).lerp(at(R, s + lean, y0 + H, c), y / H);
  let count = 0;
  // 가운데가 각도 a인 종이 1장. 아래 너비와 위 너비가 다를 수 있다(아래 반지름 ra, 높이 ya에서 위 반지름 rb, 높이 yb까지). 종이 좌표는 아랫변의 가운데가 (0, 0)
  const facet = (nm, a, st, ra, ya, rb, yb, top) => { const wa = 2 * ra * Math.tan(rad(st / 2)) - 0.24, wb = Math.max(0.05, 2 * rb * Math.tan(rad(st / 2)) - 0.24), b = at(ra, a, ya, c), t = at(rb, a, yb, c), L = b.distanceTo(t); return { W: LY.white(nm, wb < 0.3 ? [[-wa / 2, 0], [wa / 2, 0], [0, L]] : [[-wa / 2, 0], [wa / 2, 0], [wb / 2, L], [-wb / 2, L]]), M: frame(b, V(Math.cos(rad(a)), 0, -Math.sin(rad(a))), t.sub(b).normalize()), wa, wb, L, top }; };
  if (!n) { const k = D.cells, st = 360 / k; for (let i = 0; i < k; i++) { const F = facet(`${name}_w${i}`, i * st, st, Rb, y0, R, y0 + H, false), g = (v) => (F.wa + (F.wb - F.wa) * v / F.L) / Math.max(F.wa, F.wb), sh = (P) => (Array.isArray(P[0][0]) ? P.map(sh) : P.map(([u, v]) => [u * g(v), v]));
      D.face((nm, pts, col, ply) => { LY.stick(F.W, nm, sh(pts), col, { ply }); count++; }, Math.max(F.wa, F.wb), F.L, i); put(F.W, F.M); } }
  for (let i = 0; i < n; i++) for (const kind of ['panel', 'glass']) {
    const a = i * al, [b0, b1, t0, t1] = kind === 'panel' ? [0, q0, 0, q1] : [q0, 1, q1, 1], mid = a + al * (b0 + b1 + t0 + t1) / 4;
    const T3 = [[a + b0 * al, 0], [a + b1 * al, 0], [a + lean + t1 * al, H], [a + lean + t0 * al, H]];   // (각도, 높이). 바깥에서 보아 반시계
    // 네 귀가 한 평면에 있지 않으므로 네 귀에 가장 가까운 평면 1장으로 세운다. 이웃한 종이와 귀에서 0.5mm 안팎 어긋나 판이 조금씩 겹쳐 선 것처럼 보인다
    const P3 = T3.map(([d, y]) => wall(d - lean * y / H, y)), O = P3.reduce((v, p) => v.add(p), V(0, 0, 0)).multiplyScalar(0.25), N = new THREE.Vector3().crossVectors(P3[2].clone().sub(P3[0]), P3[3].clone().sub(P3[1])).normalize(), X0 = P3[1].clone().sub(P3[0]).add(P3[2].clone().sub(P3[3])), X1 = X0.sub(N.clone().multiplyScalar(X0.dot(N))).normalize(), Y1 = new THREE.Vector3().crossVectors(N, X1);
    // (각도, 높이) → 종이 좌표
    const toUV = ([d, y]) => { const q = wall(d - lean * y / H, y).sub(O); return [q.dot(X1), q.dot(Y1)]; }, uv = T3.map(toUV);
    const W = LY.white(`${name}_w${i}${kind === 'panel' ? 'a' : 'b'}`, tidy(inset(uv, seam)));
    // 띠와 아랫벽의 윗선이 이 종이와 만나는 높이를 찾아 직선으로 자른다
    const cross = (f) => { let y = Math.max(0, f(a)); for (let k = 0; k < 12; k++) y = 0.5 * y + 0.5 * Math.max(0, Math.min(H, f(mid + lean * y / H - lean / 2))); const d = mid + lean * y / H - lean / 2, sl = (f(d + 1) - f(d - 1)) / 2; return { d, y, sl }; };
    const above = (P, L, o) => half(P, -L.sl, 1, L.y - L.sl * L.d + o), below = (P, L, o) => half(P, L.sl, -1, -(L.y - L.sl * L.d - o));
    const stick = (nm, P, col, o = {}) => { if (P.length < 3) return; const q = tidy(inset(P.map(toUV), edge)); if (q.length < 3 || areaOf(q) < 0.6 || widthOf(q) < 0.4) return; LY.stick(W, nm, q, col, o); count++; };
    const B = cross(D.band), Q = cross(D.plinth), hw = D.bandW / 2, hasBand = B.y > hw, metal = D.metal && kind === 'panel' ? { metal: { metalness: 0.45, roughness: 0.55 } } : {};
    const up = hasBand ? above(T3, B, hw) : T3; stick('fn0', up, kind === 'panel' ? D.C.panel : D.C.glass, metal);
    if (hasBand) { const lo = below(T3, B, hw);
      if (Q.y > 0.8) { const br = Q.y >= B.y - hw ? lo : below(lo, Q, 0), door = D.doors.find((e) => Math.abs(norm180(a + al / 2 - e.at)) <= e.w / 2);
        if (door) { const dl = { d: 0, y: door.h, sl: 0 }; stick('fn2', below(br, dl, 0), D.C.door); stick('fn3', above(br, dl, 0), D.C.plinth[0]); }
        else { const m = D.C.plinth.length, k = (i * 7 + (kind === 'panel' ? 3 : 0)) % 5, col = D.C.plinth[k % m], cut = { d: 0, y: Q.y * (0.42 + 0.1 * (i % 3)), sl: 0 }; if (Q.y > 7) { stick('fn2', below(br, cut, 0), col); stick('fn3', above(br, cut, 0), D.C.plinth[(k + 1) % m]); } else stick('fn2', br, col); }
        if (Q.y < B.y - hw - 0.8) stick('fn1', above(lo, Q, 0), kind === 'panel' ? D.C.low : D.C.lowGlass, metal); }
      else stick('fn1', lo, kind === 'panel' ? D.C.low : D.C.lowGlass, metal); }
    put(W, frame(O, X1, Y1)); }
  // 속벽: 종이 사이의 틈으로 건너편이 비쳐 보이지 않게, 안쪽에 흰 종이로 곧은 벽을 한 겹 더 세운다. 비틀린 벽은 가운데 높이에서 안으로 들어가므로 그만큼 더 안에 둔다
  if (n) { const k = 36, st = 360 / k, off = R * (1 - Math.cos(rad(lean / 2))) + R * (1 - Math.cos(rad(st / 2))) + TB + 0.9, rb = Rb - off, rt = R - off, wb = 2 * rb * Math.tan(rad(st / 2)) - 0.3, wt = 2 * rt * Math.tan(rad(st / 2)) - 0.3, L = Math.hypot(H - 0.4, rt - rb);
    for (let i = 0; i < k; i++) { const a = i * st, b = at(rb, a, y0, c), t = at(rt, a, y0 + H - 0.4, c); put(LY.white(`${name}_in${i}`, [[-wb / 2, 0], [wb / 2, 0], [wt / 2, L], [-wt / 2, L]]), frame(b, V(Math.cos(rad(a)), 0, -Math.sin(rad(a))), t.sub(b).normalize())); } }
  // 지붕: 두꺼운 흰 원판(벽보다 0.9mm 넓다), 지붕 색 고리, 옥상 바닥
  //   지붕 색종이는 둘레를 따라 여러 조각으로 나눠 붙인다. 고리 1장으로 두면 눌려 붙기 전에 기울어 뜬 원판이 건물보다 크게 보인다
  const yR = y0 + H + 0.12, tR = 1.5, m = n ? Math.min(96, n) : D.cells, disc = (r, k = m) => circle(r, k); let sn = 0;
  const sectors = (W, r0, r1, k, col) => { const g0 = 0.3 / Math.max(r0, 1), g1 = 0.3 / r1; for (let i = 0; i < k; i++) { const a0 = i / k * 2 * Math.PI, a1 = (i + 1) / k * 2 * Math.PI, P = []; for (let j = 0; j <= 6; j++) { const a = a0 + g1 + (a1 - a0 - 2 * g1) * j / 6; P.push([r1 * Math.cos(a), r1 * Math.sin(a)]); } for (let j = 6; j >= 0; j--) { const a = a0 + g0 + (a1 - a0 - 2 * g0) * j / 6; P.push([r0 * Math.cos(a), r0 * Math.sin(a)]); } LY.stick(W, `rf_p${sn++}`, P, col); } };
  const roof = LY.white(`${name}_top`, disc(R + 0.9), tR);
  if (D.cap) { // 원뿔은 3단, 돔은 4단. 단마다 평평한 종이를 둘러 세우고 지붕 색을 붙인다. 눈이 오면 맨 아랫단만 지붕 색을 남긴다
    const h = D.cap.h, k = 24, st = 360 / k, r = R + 0.4, y = yR + tR + 0.08, P = D.cap.kind === 'cone' ? [[r, 0], [r * 0.68, h * 0.32], [r * 0.35, h * 0.65], [0.02, h]] : [[r, 0], [r * 0.93, h * 0.37], [r * 0.72, h * 0.7], [r * 0.4, h * 0.92], [0.02, h]];
    for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i < k; i++) { const F = facet(`${name}_k${j}n${i}`, i * st, st, P[j][0], y + P[j][1], P[j + 1][0], y + P[j + 1][1], true), q = tidy(inset(F.wb < 0.3 ? [[-F.wa / 2, 0], [F.wa / 2, 0], [0, F.L]] : [[-F.wa / 2, 0], [F.wa / 2, 0], [F.wb / 2, F.L], [-F.wb / 2, F.L]], 0.26)); if (q.length > 2 && widthOf(q) > 0.4) { LY.stick(F.W, 'rf_p0', q, j && D.C.snowCap ? D.C.snowCap : D.C.roof); count++; } put(F.W, F.M, true); } }
  else if (!D.core && !D.terrace) { sectors(roof, R * 0.5 + 0.2, R * 0.94, 28, D.C.roof); sectors(roof, R * 0.12, R * 0.5 - 0.2, 14, D.C.roof); LY.stick(roof, 'rf_1', disc(R * 0.12 - 0.4, 24), D.C.roof); }
  else { sectors(roof, D.terrace + 0.4, R * 0.95, 32, D.C.roof); if (D.core) sectors(roof, D.core.r + 2.4, D.terrace - 0.4, 24, D.C.terrace); else LY.stick(roof, 'rf_1', disc(D.terrace - 0.4, 48), D.C.terrace); }
  put(roof, flat(c[0], yR, c[1]), true);
  if (D.core) { const { r, h } = D.core, k = 28, yC = yR + tR + 0.05, st = 360 / k, w = 2 * r * Math.tan(rad(st / 2)) - 0.24;
    for (let i = 0; i < k; i++) { const a = i * st, W = LY.white(`${name}_c${i}`, rect(w, h, -w / 2, 0)), bars = Math.max(1, Math.round(w / 2)), pitch = (w - 0.4) / bars;   // 살을 두른 벽: 세로로 가는 색종이를 나란히 붙인다
      for (let j = 0; j < bars; j++) LY.stick(W, `fn${j}`, rect(pitch - 0.45, h - 0.7, -w / 2 + 0.2 + j * pitch + 0.22, 0.35), D.C.core); put(W, frame(at(r, a, yC, c), V(Math.cos(rad(a)), 0, -Math.sin(rad(a))), Y), true); }
    const rt = r - 1.6, lid = LY.white(`${name}_ct`, disc(rt, 40), 1.0); sectors(lid, rt * 0.42, rt * 0.9, 16, D.C.coreRoof); LY.stick(lid, 'rf_3', disc(rt * 0.36, 32), D.C.roof); put(lid, flat(c[0], yC + h * 0.62, c[1]), true); }
  const drop = y0 + H + 7 + (D.core ? D.core.h + 3 : 0) + (D.cap ? D.cap.h + 2 : 0), FLY = 300, st = { sink: 0, t: 0, peel: 0 }, Tm = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), sg = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
  const show = (p, on) => { p.mesh.visible = on; p.nocheck = !on; }; let kids = null;
  const kidsOf = () => { if (!kids) { kids = S.pieces.filter((p) => p.name.startsWith(`${name}_`) && !whites.includes(p)).map((p) => ({ p, q: parts.filter((w) => p.name.startsWith(`${w.p.name}_`)).sort((a, b) => b.p.name.length - a.p.name.length)[0] })).filter((k) => k.q);
    for (const k of kids) { const [x, y, w, h] = k.p.box; k.y = new THREE.Vector3(x + w / 2, y + h / 2, 0).applyMatrix4(k.q.M).y; k.n = new THREE.Vector3().setFromMatrixColumn(k.q.M, 2); } kids.slice().sort((a, b) => b.y - a.y).forEach((k, i, L) => { k.k = L.length > 1 ? i / (L.length - 1) : 0; }); } return kids; };
  const B = { name, H, center: c, count: () => count, pieces: () => [...whites, ...kidsOf().map((k) => k.p)], faces: () => [...whites],
    // sink 구멍으로 내려간 정도, t 지붕과 옥상 원통이 떼어져 올라간 정도, peel 붙인 색종이가 떼어져 올라간 정도(모두 0～1. 접은 상자의 pose와 같다)
    pose(p = {}) { Object.assign(st, p); const down = Tm(0, -drop * st.sink, 0), e = st.t * st.t, up = Tm(0.14 * FLY * e, FLY * e + 6 * sg(st.t, 0, 0.12), 0);
      for (const q of parts) { q.now = (q.top && st.t > 0 ? up : down).clone().multiply(q.M); q.p.set(q.now); show(q.p, !(q.top && st.t >= 1)); }
      if (st.peel > 0) { const out = 3 * sg(st.peel, 0, 0.2); for (const k of kidsOf()) { const f = st.peel > 0.2 ? sg(st.peel, 0.2 + 0.5 * k.k, 0.5 + 0.5 * k.k) ** 2 : 0; k.p.mesh.matrix.premultiply(Tm(k.n.x * out + 0.1 * FLY * f, k.n.y * out + FLY * f, k.n.z * out)); show(k.p, f < 1 && !(k.q.top && st.t >= 1)); } } else if (kids && 'peel' in p) for (const k of kids) show(k.p, true);
      return B; },
    place() { return B.pose({ sink: 0, t: 0, peel: 0 }); } };
  return B;
}

// 둥근 건물 둘레의 바닥 고리: 벽 밑(반지름 r0)에서 바닥 칸이 시작하는 곳(r1)까지를 조각으로 나눠 깐다. 구멍이 메워진 뒤에 놓인다
export function drumApron(LY, name, c, r0, r1, color, k = 72, free = () => true) { const out = [], g = 0.5 / ((r0 + r1) / 2) * 180 / Math.PI / 2;
  for (let i = 0; i < k; i++) { const a0 = i * 360 / k + g, a1 = (i + 1) * 360 / k - g, P = []; for (let j = 0; j <= 4; j++) { const a = a0 + (a1 - a0) * j / 4; P.push([c[0] + r1 * Math.sin(rad(a)), c[1] + r1 * Math.cos(rad(a))]); } for (let j = 4; j >= 0; j--) { const a = a0 + (a1 - a0) * j / 4; P.push([c[0] + r0 * Math.sin(rad(a)), c[1] + r0 * Math.cos(rad(a))]); }
    if (P.every(([x, z]) => free(x, z))) out.push(LY.groundPoly(`${name}${i}`, P, color)); }
  return out; }

// 네모 바닥 색종이 [xa, za, xb, zb]에서 원들(discs: { c 가운데, r 반지름 }) 안을 오려 낸 다각형들. 닿는 원이 없으면 null. 원 둘레의 바닥이 계단처럼 보이지 않게 한다
export function rectMinusDisc(xa, za, xb, zb, discs) {
  const L = discs.filter(({ c, r }) => Math.hypot(Math.max(xa - c[0], 0, c[0] - xb), Math.max(za - c[1], 0, c[1] - zb)) < r); if (!L.length) return null;
  const out = [], n = Math.max(2, Math.ceil((xb - xa) / 0.8)); let top = [], bot = [];
  const flush = () => { if (top.length >= 2 && top[top.length - 1][0] - top[0][0] > 1.2) out.push([...top, ...bot.reverse()]); top = []; bot = []; };
  for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n; let a = za, b = zb;
    for (const { c, r } of L) { const h2 = r * r - (x - c[0]) ** 2; if (h2 <= 0) continue; const h = Math.sqrt(h2); if ((za + zb) / 2 < c[1]) b = Math.min(b, c[1] - h); else a = Math.max(a, c[1] + h); }
    if (b - a < 0.9) { flush(); continue; } top.push([x, a]); bot.push([x, b]); }
  flush(); return out;
}
