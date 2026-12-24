// pm.js — 판 1장 위의 종이 장치를 그리고, 고정 간격 시계로 프레임을 세운다.
// 주소 인자: scene=장면 파일 주소, size=1920x1080, fps=30, flags=flat(그림자와 음영을 끈 색면만)
// window.__pm: ready(Promise), info, seek(n), check, errors
//
// 좌표(mm): x 오른쪽, y 위, z 카메라 쪽. 판 윗면이 y=0, 판 가운데가 원점이다.
// 조각의 로컬 좌표: 외곽선은 (x, y) 평면에 있고 두께는 z 0～t다. z=t 면이 앞면, z=0 면이 뒷면이다.
//
// 가져다 쓴 것: popup-stage-book/assets/engine/card.js의 「ExtrudeGeometry의 뚜껑을 법선 방향으로 앞·뒤·옆 3묶음으로 다시 나누는」 방식.
// 책, 종이 손, 망점 인쇄(print.js), 후처리(입자·비네트) 코드는 가져오지 않았다.
import * as THREE from 'three';
export { THREE };

const Q = new URLSearchParams(location.search);
export const [VW, VH] = (Q.get('size') || '1920x1080').split('x').map(Number);
export const FPS = Number(Q.get('fps') || 30);
export const FLAGS = new Set((Q.get('flags') || '').split(',').filter(Boolean));
const FLAT = FLAGS.has('flat');
const pm = (window.__pm = { errors: [], warnings: [] });
window.addEventListener('error', (e) => pm.errors.push(String(e.message || e)));
window.addEventListener('unhandledrejection', (e) => pm.errors.push(String((e.reason && e.reason.stack) || e.reason)));

// ---------------------------------------------------------------- 작은 도구
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const rad = (d) => d * Math.PI / 180;

// 로컬 x가 xd, 로컬 y가 yd, 두께 방향이 xd × yd인 자리
export function frame(O, xd, yd) {
  const zd = new THREE.Vector3().crossVectors(xd, yd);
  return new THREE.Matrix4().makeBasis(xd, yd, zd).setPosition(O);
}
// 경첩으로 붙은 조각의 자리. O는 경첩 선 위의 점, l은 0도일 때 조각이 눕는 방향(수평 단위 벡터).
// 로컬 x는 경첩 선(l × 위), 로컬 y는 경첩에서 조각 끝 쪽. 0도에서 두께는 위쪽으로 쌓인다. 90도에서 누웠을 때의 윗면은 -l 쪽을 본다.
export function hinge(O, l, deg) {
  const th = rad(deg), a = new THREE.Vector3().crossVectors(l, Y).normalize();
  const u = l.clone().multiplyScalar(Math.cos(th)).add(Y.clone().multiplyScalar(Math.sin(th)));
  return frame(O, a, u);
}
// 수평으로 놓인 조각: 로컬 x가 +X, 로컬 y가 -Z(화면 안쪽), 두께가 위. ry는 y축 둘레로 돌린 각도.
export function flat(x, y, z, ry = 0) {
  const c = Math.cos(rad(ry)), s = Math.sin(rad(ry));
  return frame(V(x, y, z), V(c, 0, -s), V(-s, 0, -c));
}
export const rect = (w, h, x0 = 0, y0 = 0) => [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];
export function circle(r, n = 64, cx = 0, cy = 0, wob = 0, k = 0) {
  const p = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r + wob * Math.cos(k * a); p.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
  return p;
}
export function roundRect(w, h, r, x0 = 0, y0 = 0, n = 6) {
  const p = [], cs = [[x0 + w - r, y0 + r, -90], [x0 + w - r, y0 + h - r, 0], [x0 + r, y0 + h - r, 90], [x0 + r, y0 + r, 180]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = rad(a0 + 90 * i / n); p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return p;
}

// ---------------------------------------------------------------- 조각
function buildGeo(rings, t, box) {
  const shape = new THREE.Shape(rings[0].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of rings.slice(1)) shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  const src = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 1 });
  const g0 = src.index ? src.toNonIndexed() : src;
  g0.computeVertexNormals();
  const pos = g0.getAttribute('position'), nor = g0.getAttribute('normal');
  const buckets = [[], [], []];
  for (let i = 0; i < pos.count; i += 3) {
    const nz = nor.getZ(i);
    buckets[nz > 0.5 ? 0 : nz < -0.5 ? 1 : 2].push(i);
  }
  const P = [], U = [], g = new THREE.BufferGeometry();
  const [x0, y0, w, h] = box;
  let start = 0;
  buckets.forEach((list, k) => {
    for (const i of list) for (let j = 0; j < 3; j++) {
      const x = pos.getX(i + j), y = pos.getY(i + j);
      P.push(x, y, pos.getZ(i + j));
      const u = (x - x0) / w, v = (y - y0) / h;
      U.push(k === 1 ? 1 - u : u, v); // 뒷면은 뒤에서 보았을 때 왼쪽이 그림의 왼쪽이 되게 뒤집는다
    }
    g.addGroup(start, list.length * 3, k); start += list.length * 3;
  });
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.computeVertexNormals();
  src.dispose();
  return g;
}

function bboxOf(rings) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of rings[0]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0, y0, x1 - x0, y1 - y0];
}

function mix(c, k) { // k>0 밝게, k<0 어둡게
  const a = new THREE.Color(c), b = new THREE.Color(k > 0 ? '#ffffff' : '#000000');
  return '#' + a.lerp(b, Math.abs(k)).getHexString();
}

// ---------------------------------------------------------------- 겹침 검사
// 조각은 모두 「외곽선 × 두께」 기둥이다. 조각 A의 속에 2mm 간격의 가로줄·세로줄을 3층(두께의 12%, 50%, 88%)으로 긋고,
// 줄마다 조각 B의 두께 안에 드는 구간을 식으로 구한 다음 그 구간의 점이 B의 외곽선 안인지 본다. A→B, B→A 둘 다 한다.
// 점만 찍지 않고 줄에서 구간을 구하므로, 얇은 판 2장이 비스듬히 엇갈려도 놓치지 않는다.
// 여유: 줄은 A의 가장자리에서 0.15mm 안쪽에서 끝나고, B의 두께는 위아래 0.04mm를 뺀 안쪽만 센다.
const C_STEP0 = 2.0, C_INSET = 0.15, C_M = 0.04; // 작은 조각(글자)은 조각마다 줄 간격을 좁게 준다(spec.step)
function crossings(rings, v, horiz) {
  const out = [];
  for (const r of rings) for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length];
    const a0 = horiz ? a[1] : a[0], b0 = horiz ? b[1] : b[0];
    if ((a0 > v) !== (b0 > v)) { const k = (v - a0) / (b0 - a0); out.push(horiz ? a[0] + k * (b[0] - a[0]) : a[1] + k * (b[1] - a[1])); }
  }
  return out.sort((p, q) => p - q);
}
function prepCheck(p) {
  const [x0, y0, w, h] = p.box, segs = [], C_STEP = p.step || C_STEP0, INS = p.step ? 0.08 : C_INSET;
  for (let y = y0 + 0.31 * C_STEP / 2; y < y0 + h; y += C_STEP) { const c = crossings(p.rings, y, true); for (let i = 0; i + 1 < c.length; i += 2) if (c[i + 1] - c[i] > 2 * INS) segs.push([c[i] + INS, y, c[i + 1] - INS, y]); }
  for (let x = x0 + 0.31 * C_STEP / 2; x < x0 + w; x += C_STEP) { const c = crossings(p.rings, x, false); for (let i = 0; i + 1 < c.length; i += 2) if (c[i + 1] - c[i] > 2 * INS) segs.push([x, c[i] + INS, x, c[i + 1] - INS]); }
  p.segs = segs; p.zs = [0.12 * p.t, 0.5 * p.t, 0.88 * p.t];
}
function inside(rings, x, y) {
  let c = false;
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const a = r[i], b = r[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
const _M = new THREE.Matrix4(), _p0 = new THREE.Vector3(), _p1 = new THREE.Vector3();
function hitsInto(A, B) {
  _M.multiplyMatrices(B.inv, A.mesh.matrix);
  let n = 0;
  for (const z of A.zs) for (const s of A.segs) {
    _p0.set(s[0], s[1], z).applyMatrix4(_M); _p1.set(s[2], s[3], z).applyMatrix4(_M);
    const dz = _p1.z - _p0.z;
    let s0 = 0, s1 = 1;
    if (Math.abs(dz) < 1e-9) { if (!(_p0.z > C_M && _p0.z < B.t - C_M)) continue; }
    else { const a = (C_M - _p0.z) / dz, b = (B.t - C_M - _p0.z) / dz; s0 = Math.max(0, Math.min(a, b)); s1 = Math.min(1, Math.max(a, b)); if (s0 >= s1) continue; }
    const len = _p0.distanceTo(_p1) * (s1 - s0), K = Math.max(2, Math.ceil(len / 1.0)) + 1;
    for (let k = 0; k < K; k++) { const u = s0 + (s1 - s0) * k / (K - 1); if (inside(B.rings, _p0.x + (_p1.x - _p0.x) * u, _p0.y + (_p1.y - _p0.y) * u)) n++; }
  }
  return n;
}
const _c = new THREE.Vector3();
function worldBox(p) {
  const [x0, y0, w, h] = p.box, b = new THREE.Box3();
  for (const x of [x0, x0 + w]) for (const y of [y0, y0 + h]) for (const z of [0, p.t]) b.expandByPoint(_c.set(x, y, z).applyMatrix4(p.mesh.matrix));
  return b;
}
export function checkAll(pieces) {
  // 앞서 검사한 때와 같은 자리에 있는 두 조각의 결과는 그대로 쓴다(kept). 새로 셈하는 것은 하나라도 움직였거나 새로 나타난 짝이다.
  //   조각을 서쪽 끝(x)의 차례로 줄 세워, 동쪽 끝이 닿지 않는 조각부터는 보지 않는다. 고르는 짝과 결과는 모든 짝을 하나씩 볼 때와 같다
  const list = pieces.filter((p) => !p.nocheck), res = [], run = (pieces._run = (pieces._run || 0) + 1), same = (a, b) => { for (let i = 0; i < 16; i++) if (a[i] !== b[i]) return false; return true; };
  list.forEach((p, i) => { p.ci = i; const e = p.mesh.matrix.elements; p.still = p.cRun === run - 1 && p.cE && same(p.cE, e); if (!p.still) { if (!p.segs) prepCheck(p); p.inv = p.mesh.matrix.clone().invert(); p.wb = worldBox(p); p.cE = e.slice(); } p.cRun = run; });
  const kept = (pieces._hits || []).filter((h) => h.A.still && h.B.still && h.A.cRun === run && h.B.cRun === run), hits = kept.slice();
  const ord = list.slice().sort((a, b) => a.wb.min.x - b.wb.min.x);
  for (let i = 0; i < ord.length; i++) { const P = ord[i], mx = P.wb.max.x; for (let j = i + 1; j < ord.length; j++) { const Q2 = ord[j]; if (Q2.wb.min.x > mx) break; if (P.still && Q2.still) continue; if (!P.wb.intersectsBox(Q2.wb)) continue;
    const [A, B] = P.ci < Q2.ci ? [P, Q2] : [Q2, P], n = hitsInto(A, B) + hitsInto(B, A); if (n) hits.push({ A, B, n }); } }
  pieces._hits = hits; hits.sort((p, q) => p.A.ci - q.A.ci || p.B.ci - q.B.ci); for (const h of hits) res.push({ a: h.A.name, b: h.B.name, n: h.n });
  return res;
}

// ---------------------------------------------------------------- 무대
export function makeStage(def = {}) {
  const o = Object.assign({ W: 300, D: 200, BT: 3, boardColor: '#ffffff', tableColor: '#ffffff', key: 2.4, hemi: 1.7, fill: 0.5, keyPos: [300, 400, 250] }, def);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(VW, VH, false);
  renderer.shadowMap.enabled = !FLAT; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(o.tableColor);
  const S = { THREE, scene, renderer, pieces: [], W: o.W, D: o.D, BT: o.BT, def: o, colors: new Set([o.tableColor.toLowerCase(), o.boardColor.toLowerCase()]) };
  const aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());

  // spec: { name, pts 또는 rings, t, color, back, side, art(ctx, w, h), artBack(ctx, w, h), outline: [색, 굵기mm], ppm, nocheck }
  // art는 조각의 테두리 상자 왼쪽 위를 (0,0)으로, 아래로 y가 커지는 mm 좌표에 그린다.
  S.piece = (spec) => {
    const rings = spec.rings || [spec.pts], t = spec.t ?? 1.2, box = bboxOf(rings);
    // 점에 수가 아닌 값(NaN, Infinity)이 있으면 그 종이는 그려지지 않는다. 겹침 검사에도 잡히지 않으므로 엔진 경고로 센다
    if (!rings.every((r) => r.every((p) => Number.isFinite(p[0]) && Number.isFinite(p[1])))) pm.warnings.push(`종이 ${spec.name}: 점에 수가 아닌 값이 있어 그려지지 않습니다`);
    const geo = buildGeo(rings, t, box);
    const tex = (fn, base, mirror) => {
      const ppm = Math.min(spec.ppm || 10, 4096 / Math.max(box[2], box[3]));
      // 캔버스는 CPU로 그린다(willReadFrequently): 페이지를 새로 열어도 글자의 화소가 같게 나온다
      const c = document.createElement('canvas'); c.width = Math.round(box[2] * ppm); c.height = Math.round(box[3] * ppm);
      const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = base; x.fillRect(0, 0, c.width, c.height);
      x.scale(c.width / box[2], c.height / box[3]); x.save(); fn(x, box[2], box[3]); x.restore();
      if (spec.outline) { // 굵은 윤곽: 조각의 외곽선을 따라 안쪽에 긋는다(선 굵기의 절반은 조각 밖이라 잘린다)
        x.strokeStyle = spec.outline[0]; x.lineWidth = spec.outline[1] * 2; x.lineJoin = 'round';
        for (const r of rings) { x.beginPath(); r.forEach(([px, py], i) => { const cx = mirror ? box[2] - (px - box[0]) : px - box[0], cy = box[3] - (py - box[1]); if (i) x.lineTo(cx, cy); else x.moveTo(cx, cy); }); x.closePath(); x.stroke(); }
      }
      const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = aniso; return T;
    };
    const front = spec.color || '#ffffff', back = spec.back || front, side = spec.side || front;
    for (const c of [front, back]) S.colors.add(c.toLowerCase());
    const mat = (color, fn, mirror) => {
      if (!fn && spec.outline && mirror !== undefined) fn = () => {};
      const p = fn ? { map: tex(fn, color, mirror) } : { color };
      return FLAT ? new THREE.MeshBasicMaterial(p) : new THREE.MeshStandardMaterial(Object.assign(p, { roughness: 1, metalness: 0 }));
    };
    const mesh = new THREE.Mesh(geo, [mat(front, spec.art, false), mat(back, spec.artBack, true), mat(side)]);
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.name = spec.name;
    scene.add(mesh);
    const p = { name: spec.name, mesh, rings, t, box, nocheck: !!spec.nocheck, step: spec.step, set(M) { mesh.matrix.copy(M); return p; } };
    S.pieces.push(p);
    return p;
  };

  // 탁자(단색 바탕)와 판
  const table = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), FLAT ? new THREE.MeshBasicMaterial({ color: o.tableColor }) : new THREE.MeshStandardMaterial({ color: o.tableColor, roughness: 1 }));
  table.rotation.x = -Math.PI / 2; table.position.y = -o.BT; table.receiveShadow = true; scene.add(table);
  // 카드 둘레의 옅은 그림자(edgeShade를 준 무대만): 카드와 바탕이 같은 흰색이어서, 주광의 그림자가 지지 않는 오른쪽·앞쪽·뒤쪽 가장자리가 바탕에 묻혔다.
  //   빛과 색은 그대로 두고, 카드가 바탕에 닿는 둘레에 카드 밑에서 번져 나오는 그림자 면 1장을 바탕 위에 깐다(21 검정의 값, 가장자리에서 edgeShade만큼 어둡고 edgeBlur mm에 걸쳐 흐려진다).
  //   종이가 아니어서 조각 목록(겹침 검사)에 넣지 않고, 평평하게 찍는 검사(flat)에서는 깔지 않는다
  if (!FLAT && o.edgeShade > 0) { const m = (o.edgeBlur ?? 5) * 2.4, px = Math.min(6, 4096 / (Math.max(o.W, o.D) + 2 * m)), cv = document.createElement('canvas'); cv.width = Math.ceil((o.W + 2 * m) * px); cv.height = Math.ceil((o.D + 2 * m) * px);
    const g = cv.getContext('2d'); g.shadowColor = `rgba(35, 31, 32, ${Math.min(1, o.edgeShade * 2)})`; g.shadowBlur = (o.edgeBlur ?? 5) * px * 2; g.shadowOffsetX = cv.width * 2; g.fillStyle = '#231f20';
    g.beginPath(); g.roundRect(m * px - cv.width * 2, m * px, o.W * px, o.D * px, 5 * px); g.fill();   // 네모는 캔버스 밖에 그리고 번진 그림자만 캔버스에 남긴다
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(o.W + 2 * m, o.D + 2 * m), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
    halo.rotation.x = -Math.PI / 2; halo.position.y = -o.BT + 0.03; halo.renderOrder = -1; scene.add(halo); }
  // 칼집 구멍: 네모 [x0, zN, x1, zS] 또는 다각형 { pts: [[x, z], …] }(카드 mm). 판의 좌표(x + W/2, D/2 − z)로 옮기고 시계 방향으로 둔다
  const a2 = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  S.makeBoard = (holes = [], isles = [], tag = 'board') => {
    const bHoles = holes.map((h) => { if (Array.isArray(h)) { const [x0, zN, x1, zS] = h; return rect(x1 - x0, zS - zN, x0 + o.W / 2, o.D / 2 - zS).reverse(); }
      const r = h.pts.map(([x, z]) => [x + o.W / 2, o.D / 2 - z]); return a2(r) > 0 ? r.reverse() : r; });
    const bd = S.piece(Object.assign({ name: tag, t: o.BT, color: o.boardColor, side: o.boardColor }, bHoles.length ? { rings: [roundRect(o.W, o.D, 5), ...bHoles] } : { pts: roundRect(o.W, o.D, 5) }));
    bd.set(frame(V(-o.W / 2, -o.BT, o.D / 2), X, V(0, 0, -1)));
    const ps = [bd];
    // 칼집 안에 남기는 카드(섬): 네모 [x0, zN, x1, zS] 또는 { rings: [바깥 고리, 구멍 고리…] }(카드 mm)
    isles.forEach((is, i) => { if (Array.isArray(is)) { const [x0, zN, x1, zS] = is; ps.push(S.piece({ name: `${tag}_isle${i}`, pts: rect(x1 - x0, zS - zN), t: o.BT, color: o.boardColor, side: o.boardColor }).set(frame(V(x0, -o.BT, zS), X, V(0, 0, -1)))); return; }
      const rs = is.rings.map((r, k) => { const u = r.map(([x, z]) => [x, -z]); return (a2(u) > 0) === (k === 0) ? u : u.slice().reverse(); });
      ps.push(S.piece({ name: `${tag}_isle${i}`, rings: rs, t: o.BT, color: o.boardColor, side: o.boardColor }).set(frame(V(0, -o.BT, 0), X, V(0, 0, -1)))); });
    return ps;
  };
  S.boardPieces = S.makeBoard(o.holes || [], o.isles || [], 'board');
  S.board = S.boardPieces[0];

  // 빛: 오른쪽 옆 위에서 오는 주광 1개(그림자)와 약한 보조광
  if (!FLAT) {
    const key = new THREE.DirectionalLight('#ffffff', o.key);
    key.position.set(...o.keyPos); key.target.position.set(0, 0, 0); scene.add(key.target);
    key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
    // 그림자 범위는 카드 크기에 맞춘다(260mm 아래로는 줄이지 않는다). 범위가 260으로 고정이던 때에는 가로 620mm 카드의 모서리 가까이 선 건물의 그림자가 통째로 빠졌다
    const sx = Math.max(260, Math.hypot(o.W, o.D) / 2 + 80);
    Object.assign(key.shadow.camera, { left: -sx, right: sx, top: sx, bottom: -sx, near: 50, far: Math.max(1200, 600 + sx * 1.5) });
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.12; key.shadow.radius = 3;
    scene.add(key);
    scene.add(new THREE.HemisphereLight('#ffffff', '#989698', o.hemi));
    const fill = new THREE.DirectionalLight('#ffffff', o.fill); fill.position.set(-300, 220, 380); scene.add(fill);
  }

  // 띠: 판 위에 놓여 판 가장자리 밖으로 나온다. p(mm)만큼 더 나온다. edge: 'right'(오른쪽 가장자리, at은 z) 또는 'front'(앞 가장자리, at은 x)
  S.strip = (sp) => {
    const q = Object.assign({ edge: 'right', at: 70, len: 100, rest: 22, width: 14, t: 0.6, color: '#ffffff', ink: '#e71b24', name: 'strip' }, sp);
    const L = q.len + q.rest, w = q.width, pts = [[0, 0], [L - w / 2, 0]];
    for (let i = 1; i < 12; i++) { const a = rad(-90 + 180 * i / 12); pts.push([L - w / 2 + (w / 2) * Math.cos(a), w / 2 + (w / 2) * Math.sin(a)]); }
    pts.push([L - w / 2, w], [0, w]);
    S.colors.add(q.ink.toLowerCase());
    const art = (x) => {
      x.fillStyle = q.ink;
      const ax = L - w * 1.5, ay = w / 2, s = w / 14;
      x.beginPath(); x.moveTo(ax - 7 * s, ay - 1.8 * s); x.lineTo(ax, ay - 1.8 * s); x.lineTo(ax, ay - 4.2 * s); x.lineTo(ax + 6 * s, ay); x.lineTo(ax, ay + 4.2 * s); x.lineTo(ax, ay + 1.8 * s); x.lineTo(ax - 7 * s, ay + 1.8 * s); x.closePath(); x.fill();
      for (let k = 10; k < L - w * 2.4; k += 10) x.fillRect(k - 0.5, w * 0.3, 1.0, w * 0.4); // 10mm마다 눈금: 띠가 미끄러지는 것이 보인다
    };
    const pc = S.piece({ name: q.name, pts, t: q.t, color: q.color, art });
    const y0 = 0.05;
    const st = { piece: pc, q, pull: 0 };
    st.set = (p) => {
      st.pull = p;
      if (q.edge === 'right') pc.set(frame(V(S.W / 2 - q.len + p, y0, q.at + w / 2), X, V(0, 0, -1)));
      else pc.set(frame(V(q.at - w / 2, y0, S.D / 2 - q.len + p), Z, X));
    };
    // 띠를 누르는 고리: 발 2개와 다리 1개. 판 가장자리에서 9mm 안쪽
    const ft = q.t + 0.2, bw = 6, mk = (name, lw, lh, t, y, off) => {
      const g = S.piece({ name: `${q.name}_${name}`, pts: rect(lw, lh), t, color: q.color });
      if (q.edge === 'right') g.set(frame(V(S.W / 2 - 9 - bw, y, q.at + off + lh), X, V(0, 0, -1)));
      else g.set(frame(V(q.at + off, y, S.D / 2 - 9 - bw), Z, X));
      return g;
    };
    if (q.edge === 'right') { mk('foot0', bw, 4, ft, y0, -w / 2 - 5); mk('foot1', bw, 4, ft, y0, w / 2 + 1); mk('bridge', bw, w + 10, 0.6, y0 + ft + 0.05, -w / 2 - 5); }
    else { mk('foot0', bw, 4, ft, y0, -w / 2 - 5); mk('foot1', bw, 4, ft, y0, w / 2 + 1); mk('bridge', bw, w + 10, 0.6, y0 + ft + 0.05, -w / 2 - 5); }
    st.set(0);
    return st;
  };

  // 글자를 윤곽으로 바꾼다: CPU 캔버스에 글자를 1mm당 14화소로 그리고, 칠해진 화소와 빈 화소 사이의 변을 따라가 닫힌 선을 만든 뒤
  // 꺾인 점을 줄인다(허용 오차 0.6화소). 바깥 선마다 그 안의 구멍 선을 묶어 조각 1개의 외곽선으로 돌려준다. 좌표는 mm, y는 위쪽.
  S.traceText = (text, size) => {
    const ppm = 14, pad = 1.5 * ppm, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    const font = `800 ${size * ppm}px ${S.font}`; x.font = font;
    const W = Math.ceil(x.measureText(text).width + pad * 2), H = Math.ceil(size * ppm * 1.3 + pad * 2);
    c.width = W; c.height = H; x.font = font; x.fillStyle = '#000'; x.textBaseline = 'alphabetic'; x.fillText(text, pad, H - pad - size * ppm * 0.22);
    const d = x.getImageData(0, 0, W, H).data, on = (i, j) => i >= 0 && j >= 0 && i < W && j < H && d[(j * W + i) * 4 + 3] > 127;
    const out = new Map(), key = (i, j) => i * 100000 + j, add = (a, b, e, f) => { const k = key(a, b); if (!out.has(k)) out.set(k, []); out.get(k).push([a, b, e, f, false]); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (on(i, j)) {
      if (!on(i, j - 1)) add(i, j, i + 1, j); if (!on(i + 1, j)) add(i + 1, j, i + 1, j + 1);
      if (!on(i, j + 1)) add(i + 1, j + 1, i, j + 1); if (!on(i - 1, j)) add(i, j + 1, i, j);
    }
    const loops = [];
    for (const list of out.values()) for (const e0 of list) {
      if (e0[4]) continue;
      const pts = []; let e = e0;
      while (!e[4]) {
        e[4] = true; pts.push([e[0], e[1]]);
        const cand = (out.get(key(e[2], e[3])) || []).filter((q) => !q[4]); if (!cand.length) break;
        const dx = e[2] - e[0], dy = e[3] - e[1];
        cand.sort((p, q) => (dx * (q[3] - q[1]) - dy * (q[2] - q[0])) - (dx * (p[3] - p[1]) - dy * (p[2] - p[0]))); // 화면에서 오른쪽으로 꺾는 변을 먼저
        e = cand[0];
      }
      loops.push(pts);
    }
    const dp = (p, tol) => { // 꺾인 점 줄이기
      const keep = new Array(p.length).fill(false), st = [[0, p.length - 1]]; keep[0] = keep[p.length - 1] = true;
      while (st.length) { const [a, b] = st.pop(); let m = -1, md = tol; const ax = p[a][0], ay = p[a][1], bx = p[b][0] - ax, by = p[b][1] - ay, L = Math.hypot(bx, by) || 1;
        for (let k = a + 1; k < b; k++) { const dd = Math.abs((p[k][0] - ax) * by - (p[k][1] - ay) * bx) / L; if (dd > md) { md = dd; m = k; } }
        if (m >= 0) { keep[m] = true; st.push([a, m], [m, b]); } }
      return p.filter((_, k) => keep[k]);
    };
    const area = (r) => { let a = 0; for (let k = 0; k < r.length; k++) { const p = r[k], q = r[(k + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
    const rings = loops.map((l) => { const h = Math.floor(l.length / 2); return [...dp(l.slice(0, h + 1), 0.6), ...dp(l.slice(h), 0.6).slice(1, -1)].map(([i, j]) => [i / ppm, (H - j) / ppm]).reverse(); }).filter((r) => r.length >= 3); // 뒤집어서 글자 획의 선이 반시계 방향(넓이가 양수)이 되게 한다
    const outer = rings.filter((r) => area(r) > 0.15).map((r) => [r]), holes = rings.filter((r) => area(r) < -0.05);
    for (const h of holes) { const g = outer.find((g) => inside([g[0]], h[0][0], h[0][1])); if (g) g.push(h); }
    return { w: W / ppm, h: H / ppm, groups: outer, holes: holes.length };
  };
  // 오린 글자 조각: 글자의 바깥 선마다 두께가 있는 조각 1개. set(M)으로 모두 같은 자리 행렬을 준다. mirror: 뒷면에 붙여 뒤에서 읽게 할 때
  S.letters = (name, text, size, o = {}) => {
    const tr = S.traceText(text, size), t = o.t ?? 0.7;
    const ps = tr.groups.map((g, k) => S.piece({ name: `${name}_${k}`, rings: o.mirror ? g.map((r) => r.map(([x, y]) => [tr.w - x, y])) : g, t, color: o.color || '#231f20', step: 0.5 }));
    return { w: tr.w, h: tr.h, t, n: ps.length, holes: tr.holes, set: (M) => { for (const p of ps) p.set(M); } };
  };

  S.makeCam = (C) => {
    const c = Object.assign({ fov: 22, az: 18, el: 38, dist: 640, target: [0, 6, 6] }, C);
    const cam = new THREE.PerspectiveCamera(c.fov, VW / VH, c.near || 10, 6000), tg = V(...c.target), a = rad(c.az), e = rad(c.el);
    cam.position.set(tg.x + c.dist * Math.sin(a) * Math.cos(e), tg.y + c.dist * Math.sin(e), tg.z + c.dist * Math.cos(a) * Math.cos(e));
    cam.lookAt(tg); cam.updateMatrixWorld(true); cam.userData.C = c;
    if (c.rise) cam.setViewOffset(VW, VH, 0, -c.rise * VH, VW, VH);   // 카메라를 눕히지 않고 화면만 위로 옮긴다(건물의 세로선이 나란한 사진)
    return cam;
  };
  return S;
}

// 세계 좌표의 점이 화면의 어느 화소인가
export function project(cam, v) { const p = v.clone().project(cam); return [(p.x + 1) / 2 * VW, (1 - p.y) / 2 * VH]; }

async function boot() {
  const url = Q.get('scene'); if (!url) throw new Error('scene= 인자가 없습니다');
  const mod = (await import(url)).default;
  // 맥의 서체 뒤에 다른 운영체제의 한글 서체를 이었다.
  const FONT = '"Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", "NanumGothic"';
  try { await document.fonts.load(`800 20px ${FONT}`, '흥례문 1995'); } catch (e) { /* 설치된 서체는 load가 필요 없다 */ }
  const fc = document.createElement('canvas').getContext('2d');
  fc.font = `800 20px ${FONT}, monospace`; const wa = fc.measureText('흥례문 조선총독부 청사').width;
  fc.font = '800 20px monospace'; const wb = fc.measureText('흥례문 조선총독부 청사').width;
  const S = makeStage(mod.stage || {});
  S.font = FONT;
  const update = mod.build(S);
  const cams = (mod.cameras || [{}]).map(S.makeCam);
  const shotAt = mod.shotAt || (() => 0);
  const frames = Math.round(mod.duration * FPS);
  let cur = { n: -1, cam: cams[0] };
  const apply = (n) => { const t = n / FPS; const st = update(t) || {}; cur = { n, t, st, cam: cams[shotAt(t)], shot: shotAt(t) }; };
  const render = () => S.renderer.render(S.scene, cur.cam);
  apply(0); S.renderer.compile(S.scene, cams[0]); render();
  pm.info = () => ({ title: mod.title || '', frames, fps: FPS, duration: mod.duration, width: VW, height: VH, flat: FLAT, fontOk: Math.abs(wa - wb) > 0.5, font: FONT,
    pieces: S.pieces.map((p) => p.name), colors: [...S.colors], cameras: cams.map((c) => c.userData.C), notes: mod.notes || {} });
  pm.seek = async (n) => { apply(n); render(); return true; };
  pm.state = () => cur.st;
  pm.check = () => checkAll(S.pieces);
  // 화면에서 mm가 몇 화소인가: 판 위의 점 v에서 d 방향으로 len만큼 떨어진 점까지
  pm.px = (v, d, len) => { const a = project(cur.cam, V(...v)), b = project(cur.cam, V(...v).add(V(...d).multiplyScalar(len))); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  pm._S = S;
  return true;
}
pm.ready = boot().catch((e) => { pm.errors.push(String((e && e.stack) || e)); throw e; });
