// plan.js — 건물 평면(plan)을 접은 상자(layers.js의 pbox)로 만들 때 쓰는 계산. 좌표는 카드의 mm [x, z](z는 남쪽이 +)다.
// 하는 일:
//   ① 평면의 각도 — 평면을 감싸는 네모 가운데 가장 작은 것의 각도(−45～45도). 그 각도로 되돌리면 평면의 변이 x·z 축과 나란해진다
//   ② 네모로 나누기 — 되돌린 평면을 z 줄마다 잘라 x 구간을 읽고, 같은 구간이 이어지는 줄을 합쳐 네모 부분들로 나눈다(ㄱ자는 2개, ㄷ자는 3개).
//      tol(mm) 안의 차이는 같은 값으로 보고, minW(mm)보다 좁은 줄과 구간은 이웃 줄에 합치거나 minW로 넓힌다
//   ③ 네모 부분들의 둘레 — 부분들을 합친 영역의 둘레 고리(바깥 고리와 안뜰 고리). 안쪽이 왼쪽인 방향(x 오른쪽·z 위로 그린 평면에서 바깥 고리는 반시계)
//   ④ 둘레를 바깥(+)·안(−)으로 옮긴 고리 — 칼집 구멍과 그 안의 카드(섬)
// 이 파일은 그리지 않는다. layers.js의 pbox와 cut.js가 부른다.
export const area2 = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
export const inPoly = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export const segDist = (px, pz, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], L2 = vx * vx + vz * vz || 1e-12, t = Math.max(0, Math.min(1, ((px - a[0]) * vx + (pz - a[1]) * vz) / L2)); return Math.hypot(px - a[0] - t * vx, pz - a[1] - t * vz); };
// 점에서 고리들(영역)까지의 거리. 영역 안이면 음수(경계까지의 거리에 −)
export const ringsDist = (rings, x, z) => { let d = Infinity, ins = false; for (const R of rings) { if (inPoly(R, x, z)) ins = !ins; for (let i = 0; i < R.length; i++) d = Math.min(d, segDist(x, z, R[i], R[(i + 1) % R.length])); } return ins ? -d : d; };
const cross = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); const d1 = o(a, b, c), d2 = o(a, b, d), d3 = o(c, d, a), d4 = o(c, d, b); return d1 * d2 < 0 && d3 * d4 < 0; };
// 두 영역(고리들) 사이의 거리. 겹치거나 맞닿으면 0
export const ringsGap = (A, B) => { for (const ra of A) for (const rb of B) for (let i = 0; i < ra.length; i++) for (let j = 0; j < rb.length; j++) if (cross(ra[i], ra[(i + 1) % ra.length], rb[j], rb[(j + 1) % rb.length])) return 0;
  let d = Infinity; for (const ra of A) for (const p of ra) d = Math.min(d, ringsDist(B, p[0], p[1])); for (const rb of B) for (const p of rb) d = Math.min(d, ringsDist(A, p[0], p[1])); return Math.max(0, d); };
export const bboxOf = (rings) => { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const R of rings) for (const [x, z] of R) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return [x0, z0, x1, z1]; };
// 점을 중심 c에 대해 deg도 돌린다(x 오른쪽·z 위로 그린 평면에서 반시계). layers.js의 pbox가 같은 돌림을 THREE 행렬로 한다
export const rotPt = ([x, z], deg, [cx, cz]) => { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), dx = x - cx, dz = z - cz; return [cx + dx * c - dz * s, cz + dx * s + dz * c]; };

// ① 평면의 각도(도). 변마다 그 변이 x축과 나란해지게 돌려 감싸는 네모의 넓이를 재고 가장 작은 것을 고른다. 0.5도보다 작으면 0
export function planAngle(P) {
  let best = null;
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-6) continue;
    let deg = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; deg = ((deg + 45) % 90 + 90) % 90 - 45;
    const q = P.map((p) => rotPt(p, -deg, [0, 0])), [x0, z0, x1, z1] = bboxOf([q]), A = (x1 - x0) * (z1 - z0);
    if (!best || A < best.A - 1e-9) best = { A, deg }; }
  return best && Math.abs(best.deg) >= 0.5 ? best.deg : 0;
}
const cluster = (vals, tol) => { const s = [...vals].sort((a, b) => a - b), out = []; for (const v of s) { const last = out[out.length - 1]; if (last && v - last.max <= tol) { last.max = v; last.sum += v; last.n++; } else out.push({ min: v, max: v, sum: v, n: 1 }); } return out.map((c) => c.sum / c.n); };
const snap = (v, keys, tol) => { let best = v, bd = tol + 1e-9; for (const k of keys) { const d = Math.abs(k - v); if (d <= bd) { bd = d; best = k; } } return best; };
// ② 축과 나란한 평면 L을 네모 부분들로 나눈다. 돌려주는 것: [{ x0, x1, z0, z1 }]
export function decompose(L, tol, minW) {
  const zs = cluster(L.map((p) => p[1]), tol), xs = cluster(L.map((p) => p[0]), tol);
  let strips = [];
  // 줄의 가운데 높이에서 읽은 구간을 쓴다(위·아래 끝에서 읽은 구간과 겹치는 곳만 쓰면 비스듬한 귀퉁이에서 면적이 크게 줄었다). 좌표는 안쪽으로만 맞춘다
  const ivAt = (z) => { const c = []; for (let k = 0, j = L.length - 1; k < L.length; j = k++) { const a = L[k], b = L[j]; if ((a[1] > z) !== (b[1] > z)) c.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])); }
    c.sort((a, b) => a - b); const out = []; for (let k = 0; k + 1 < c.length; k += 2) out.push([c[k], c[k + 1]]); return out; };
  const meet = (A, B) => { const out = []; for (const a of A) for (const b of B) { const x0 = Math.max(a[0], b[0]), x1 = Math.min(a[1], b[1]); if (x1 > x0 + 1e-6) out.push([x0, x1]); } return out.sort((p, q) => p[0] - q[0]); };
  const snapIn = (v, side) => { let best = v; for (const k of xs) if (Math.abs(k - v) <= tol && (side < 0 ? k >= v - 0.05 : k <= v + 0.05) && Math.abs(k - v) < Math.abs(best - v) + 1e-9) best = k; return best; };
  for (let i = 0; i + 1 < zs.length; i++) { const za = zs[i], zb = zs[i + 1]; if (zb - za < 1e-6) continue; const zm = (za + zb) / 2, dz = Math.min(0.05, (zb - za) / 4);
    const iv = ivAt(zm).map(([x0, x1]) => [snapIn(x0, -1), snapIn(x1, 1)]).filter(([x0, x1]) => x1 > x0);
    const iv2 = []; for (const v of iv) { if (iv2.length && v[0] - iv2[iv2.length - 1][1] <= tol) iv2[iv2.length - 1][1] = v[1]; else iv2.push(v); }   // tol보다 좁은 틈은 메운다
    if (iv2.length) strips.push({ z0: za, z1: zb, iv: iv2 }); }
  // minW보다 얇은 줄은 구간이 가장 많이 겹치는 이웃 줄에 합친다
  const ov = (A, B) => A.reduce((s, a) => s + B.reduce((t, b) => t + Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0])), 0), 0);
  for (let guard = 0; guard < 200; guard++) { const i = strips.findIndex((s) => s.z1 - s.z0 < minW); if (i < 0 || strips.length < 2) break;
    const up = strips[i - 1], dn = strips[i + 1], s = strips[i], adj = (o) => o && Math.abs(o.z1 - s.z0) < 1e-6 || o && Math.abs(o.z0 - s.z1) < 1e-6;
    const cand = [up, dn].filter((o) => o && adj(o)).sort((a, b) => ov(b.iv, s.iv) - ov(a.iv, s.iv))[0];
    if (!cand) { s.z1 = s.z0 + minW; continue; }
    cand.z0 = Math.min(cand.z0, s.z0); cand.z1 = Math.max(cand.z1, s.z1); strips.splice(i, 1); }
  // minW보다 좁은 구간은 가운데를 두고 minW로 넓힌다
  for (const s of strips) for (const v of s.iv) if (v[1] - v[0] < minW) { const m = (v[0] + v[1]) / 2; v[0] = m - minW / 2; v[1] = m + minW / 2; }
  // 구간이 같은(끝이 tol 안) 줄이 이어지면 네모 1개로 합친다
  const same = (A, B) => A.length === B.length && A.every((a, k) => Math.abs(a[0] - B[k][0]) <= tol && Math.abs(a[1] - B[k][1]) <= tol);
  const rects = []; let open = [];
  for (const s of strips) { const next = [];
    for (const v of s.iv) { const o = open.find((r) => Math.abs(r.z1 - s.z0) < 1e-6 && Math.abs(r.x0 - v[0]) <= tol && Math.abs(r.x1 - v[1]) <= tol && same([[r.x0, r.x1]], [v]));
      if (o) { o.z1 = s.z1; next.push(o); } else { const r = { x0: v[0], x1: v[1], z0: s.z0, z1: s.z1 }; rects.push(r); next.push(r); } }
    open = next; }
  return rects;
}
// ③ 네모들을 합친 영역의 둘레 고리. 좌표를 모아 칸으로 나누고, 덮인 칸의 변 가운데 이웃 칸이 덮이지 않은 변을 이어 고리로 만든다.
//    안쪽이 왼쪽인 방향으로 잇는다(x 오른쪽·z 위로 그린 평면에서 바깥 고리 반시계, 안뜰 고리 시계). 한 줄 위의 점은 뺀다
export function unionRects(rects) {
  const ux = [...new Set(rects.flatMap((r) => [r.x0, r.x1]))].sort((a, b) => a - b), uz = [...new Set(rects.flatMap((r) => [r.z0, r.z1]))].sort((a, b) => a - b);
  const nx = ux.length - 1, nz = uz.length - 1, cov = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && C[j * nx + i], C = new Uint8Array(Math.max(0, nx * nz));
  for (const r of rects) { const i0 = ux.indexOf(r.x0), i1 = ux.indexOf(r.x1), j0 = uz.indexOf(r.z0), j1 = uz.indexOf(r.z1); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) C[j * nx + i] = 1; }
  const out = new Map(), key = (i, j) => i * 100003 + j, edges = [];
  const push = (a, b) => { const e = { a, b, used: false }; edges.push(e); const k = key(...a); if (!out.has(k)) out.set(k, []); out.get(k).push(e); };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (!cov(i, j)) continue;
    if (!cov(i, j - 1)) push([i, j], [i + 1, j]); if (!cov(i + 1, j)) push([i + 1, j], [i + 1, j + 1]); if (!cov(i, j + 1)) push([i + 1, j + 1], [i, j + 1]); if (!cov(i - 1, j)) push([i, j + 1], [i, j]); }
  const loops = [];
  for (const e0 of edges) { if (e0.used) continue; const L = []; let e = e0;
    while (e && !e.used) { e.used = true; L.push(e.a); const cand = (out.get(key(...e.b)) || []).filter((x) => !x.used);
      // 한 점에서 갈 길이 둘이면 왼쪽으로 꺾는 길을 고른다(덮인 칸끼리 모서리로만 닿는 곳)
      if (cand.length > 1) { const dx = e.b[0] - e.a[0], dz = e.b[1] - e.a[1]; cand.sort((p, q) => { const t = (x) => { const ex = x.b[0] - x.a[0], ez = x.b[1] - x.a[1]; return dx * ez - dz * ex; }; return t(q) - t(p); }); }
      e = cand[0]; }
    const P = L.map(([i, j]) => [ux[i], uz[j]]), Q = [];
    for (let k = 0; k < P.length; k++) { const a = P[(k + P.length - 1) % P.length], b = P[k], c = P[(k + 1) % P.length]; if (Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) > 1e-9) Q.push(b); }
    if (Q.length >= 3) loops.push(Q); }
  return loops;
}
// ④ 고리를 안쪽이 왼쪽인 방향 기준으로 바깥(d > 0) 또는 안(d < 0)으로 옮긴다(꼭짓점은 두 변의 옮긴 선이 만나는 곳). 방향이 뒤집힌 고리(작은 안뜰이 사라진 것)는 뺀다
export function offsetLoops(loops, d) {
  const res = [];
  for (const P of loops) { const n = P.length, s0 = Math.sign(area2(P)), Q = [];
    for (let k = 0; k < n; k++) { const a = P[(k + n - 1) % n], b = P[k], c = P[(k + 1) % n];
      const n1 = norm(a, b), n2 = norm(b, c), dot = n1[0] * n2[0] + n1[1] * n2[1], f = d / Math.max(0.2, 1 + dot);
      Q.push([b[0] + (n1[0] + n2[0]) * f, b[1] + (n1[1] + n2[1]) * f]); }
    if (Math.sign(area2(Q)) === s0 && Math.abs(area2(Q)) > 0.05) res.push(Q); }
  return res;
}
// 안쪽이 왼쪽인 변 a→b의 바깥쪽 법선(x 오른쪽·z 위로 그린 평면에서 오른쪽)
const norm = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [dz / L, -dx / L]; };
export const outward = norm;
// ⑤ 둘레의 짧은 턱 펴기: 길이 minE보다 짧은 변의 앞뒤 변이 같은 쪽으로 가면(계단 턱), 둘 가운데 넓이가 줄어드는 쪽 변을 다른 변의 줄로 옮겨 턱을 없앤다.
//    이웃과 떼느라 네모 부분의 변을 조금씩 다르게 옮기면 생기는 1mm 안의 턱에서 벽이 너무 짧아지거나 서로 닿는 것을 막는다. 넓이를 늘리지 않으므로 칼집 구멍을 벗어나지 않는다
export function cleanLoops(loops, minE) {
  return loops.map((P0) => { let P = P0.map((p) => p.slice());
    for (let guard = 0; guard < 400; guard++) { const n = P.length; if (n <= 4) break; let did = false;
      for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L >= minE) continue;
        const i0 = (k - 1 + n) % n, i3 = (k + 2) % n, p0 = P[i0], b2 = P[i3], d1 = [a[0] - p0[0], a[1] - p0[1]], d2 = [b2[0] - b[0], b2[1] - b[1]];
        if (d1[0] * d2[0] + d1[1] * d2[1] <= 0) continue;
        const A0 = Math.abs(area2(P)), off1 = [b[0] - a[0], b[1] - a[1]], off2 = [a[0] - b[0], a[1] - b[1]];
        const T1 = P.map((p, i) => (i === i0 || i === k ? [p[0] + off1[0], p[1] + off1[1]] : p)), T2 = P.map((p, i) => (i === (k + 1) % n || i === i3 ? [p[0] + off2[0], p[1] + off2[1]] : p));
        const pick = Math.abs(area2(T1)) <= A0 + 1e-9 ? T1 : Math.abs(area2(T2)) <= A0 + 1e-9 ? T2 : null; if (!pick) continue;
        P = tidy(pick); did = true; break; }
      if (!did) break; }
    return P; }).filter((P) => P.length >= 3 && Math.abs(area2(P)) > 0.05);
}
// 겹친 점과 한 줄 위의 점을 뺀다
const tidy = (P) => { let Q = P.filter((p, i) => Math.hypot(p[0] - P[(i + 1) % P.length][0], p[1] - P[(i + 1) % P.length][1]) > 1e-6), changed = true;
  while (changed && Q.length > 3) { changed = false; for (let i = 0; i < Q.length; i++) { const a = Q[(i + Q.length - 1) % Q.length], b = Q[i], c = Q[(i + 1) % Q.length]; if (Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) < 1e-9) { Q.splice(i, 1); changed = true; break; } } }
  return Q; };
