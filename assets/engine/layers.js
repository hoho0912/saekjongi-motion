// layers.js — 색종이. 흰 카드 위에 세우는 납작한 정면 종이를 만든다.
//
// 종이 1장 = 흰 바탕 조각 1장 + 그 앞면에 띄워 붙인 색종이 조각들 + 카드에 붙인 부분 1장.
// 종이는 카드에 붙인 부분과 만나는 아랫변(접힌 선)을 축으로 누웠다가 일어난다. 각도 0이면 눕고 90이면 일어난다.
// 누운 종이끼리 포개질 때는 층(level)을 달리한다. 층 1개의 높이가 LAY이고, 종이는 누울수록 level × LAY × cos²(각도)만큼 높아진다.
// 다 일어나면 그 높이가 0이 되어 카드에 붙인 부분 바로 위에 온다(회전에 작은 오르내림이 섞인 움직임이다).
//
// 막는 것: 종이와 색종이와 카드에 붙인 부분이 서로 뚫는 것은 pm.js의 겹침 검사가 본다. 이 파일은 조각을 만들고 놓기만 한다.
// 못 막는 것: 층과 일어나는 차례를 잘못 주면 종이가 서로 뚫는다. 「위에 포개진 종이가 먼저 일어난다」는 장면 파일이 지켜야 한다.
import { V, Y, frame, hinge, flat, rect, rad, THREE, FLAGS } from '/engine/pm.js';
import { inPoly as inPoly2 } from '/engine/plan.js';
import { RoomEnvironment } from '/three/examples/jsm/environments/RoomEnvironment.js';

const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
// 금속 종이의 재질. 반사할 둘레는 처음 쓸 때 1번 만들어 무대에 둔다. 무대 전체(scene.environment)에는 붙이지 않아 다른 조각의 화소는 그대로다.
// m: true면 기본값, 객체면 { metalness, roughness, envMapIntensity }를 바꾼다
const metalMat = (S, color, m) => {
  if (!S._metalEnv) { const pg = new THREE.PMREMGenerator(S.renderer); S._metalEnv = pg.fromScene(new RoomEnvironment(), 0.04).texture; pg.dispose(); }
  const q = Object.assign({ metalness: 0.85, roughness: 0.32, envMapIntensity: 1.0 }, m === true ? {} : m);
  return new THREE.MeshStandardMaterial({ color, metalness: q.metalness, roughness: q.roughness, envMap: S._metalEnv, envMapIntensity: q.envMapIntensity });
};

// 흰 카드와 밝은 바탕, 빛. 장면 파일의 stage에 준다(카드 크기 W, D는 o로 더한다)
// edgeShade, edgeBlur: 카드 둘레 바탕에 까는 옅은 그림자의 진하기(0～1)와 번지는 폭(mm). 카드와 바탕이 같은 하양이어서 이것이 없으면 그림자가 지지 않는 쪽의 카드 가장자리가 보이지 않는다
export const paperStage = (o = {}) => Object.assign({ boardColor: '#ffffff', tableColor: '#ffffff', key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330], edgeShade: 0.16, edgeBlur: 5 }, o);
// 색종이 색 목록: 종이나라 「같은색 단면색종이」 25색의 번호와 이름과 색 값.
// 색 값은 종이나라 웹사이트 제품 쪽(jongienara.co.kr/product/view/PLAY/942) 상세 설명 그림의 「같은색 단면색종이 25가지 색 견본」에서 동그라미마다 뽑은 화소 값이다.
// 24 금색과 25 은색은 실제로는 빛을 반사하는 종이지만, 옵션 없이 붙이면 견본의 색 그대로 평평한 색으로 칠하고, stick(…, { metal: true })로 붙이면 빛을 반사하게 칠한다.
export const SAEK = {
  1: ['밝은빨강', '#e71b24'], 2: ['밝은주황', '#f1881d'], 3: ['진한노랑', '#ffc900'], 4: ['노랑', '#ffec00'], 5: ['연한녹연두', '#afcd33'],
  6: ['밝은초록', '#00a54e'], 7: ['청록', '#008a66'], 8: ['선명한파랑', '#0083cb'], 9: ['밝은남색', '#01509d'], 10: ['보라', '#6d2b8a'],
  11: ['선명한자주', '#c01587'], 12: ['탁한갈색', '#986436'], 13: ['탁한주황', '#d07429'], 14: ['밝은황갈색', '#ca952e'], 15: ['연노랑', '#fef080'],
  16: ['밝은회분홍', '#fddfc8'], 17: ['연파랑', '#80cff0'], 18: ['밝은파랑', '#19a8e7'], 19: ['하양', '#ffffff'], 20: ['밝은회색', '#989698'],
  21: ['검정', '#231f20'], 22: ['연한자줏빛분홍', '#f2bcd3'], 23: ['자줏빛분홍', '#ec8cb7'], 24: ['금색', '#d0bc89'], 25: ['은색', '#bdbec0'],
};
export const saek = (n) => SAEK[n][1];
// 가장 비슷한 색: 자료 사진에서 정한 색(#rrggbb)을 받아 25색 가운데 색 차이(CIELAB ΔE)가 가장 작은 번호를 돌려준다. 컷의 색은 이 번호로 정한다
const _lab = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92));
  const X = (0.4124 * v[0] + 0.3576 * v[1] + 0.1805 * v[2]) / 0.95047, Yv = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2], Z = (0.0193 * v[0] + 0.1192 * v[1] + 0.9505 * v[2]) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); return [116 * f(Yv) - 16, 500 * (f(X) - f(Yv)), 200 * (f(Yv) - f(Z))]; };
export const saekDiff = (h1, h2) => { const a = _lab(h1), b = _lab(h2); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
// 색 갈래: 25색 번호마다 색 이름의 갈래. nearSaek의 둘째 인자 { gallae: '빨강' }로 그 갈래 안에서만 고른다
export const GALLAE = { '빨강': [1], '주황': [2, 13], '노랑': [3, 4, 15], '초록': [5, 6, 7], '파랑': [8, 9, 17, 18], '보라': [10, 11],
  '분홍': [16, 22, 23], '갈색': [12, 14], '무채색': [19, 20, 21], '금속': [24, 25] };
export const gallaeOf = (n) => Object.keys(GALLAE).find((g) => GALLAE[g].includes(+n));
// q가 없으면 25색 모두에서 고른다. q.gallae: 그 갈래 안에서만, q.noMetal: 24 금색과 25 은색을 빼고 고른다
export const nearSaek = (hex, q) => {
  let keys = Object.keys(SAEK);
  if (q && q.gallae) { if (!GALLAE[q.gallae]) throw new Error(`nearSaek: 갈래 「${q.gallae}」가 없습니다`); keys = keys.filter((n) => GALLAE[q.gallae].includes(+n)); }
  if (q && q.noMetal) keys = keys.filter((n) => !GALLAE['금속'].includes(+n));
  if (!keys.length) throw new Error('nearSaek: 고를 번호가 없습니다');
  let best = +keys[0], bd = Infinity; for (const n of keys) { const dd = saekDiff(hex, SAEK[n][1]); if (dd < bd) { bd = dd; best = +n; } } return best; };

// 오려 붙인 숫자: 0～9를 3칸 × 5칸의 굵은 획으로 짜고, 칠한 칸의 둘레를 따라 외곽선을 만든다(가위로 오린 색종이 숫자).
// digitShape(글자, 높이) → [바깥 선, 구멍, …]. 구멍이 없는 숫자도 이 모양으로 돌려준다. 원점은 왼쪽 아래, 폭은 높이의 3/5, 획의 굵기는 높이의 1/5
// numberShape(글자열, 높이, 사이) → 숫자마다 [바깥 선, 구멍, …] 1개씩의 목록(오른쪽으로 사이만큼 띄워 놓음). 조각 1개는 바깥 선을 1개만 받으므로
//   숫자마다 stick(…)을 따로 부른다: numberShape('1995', 20, 3).forEach((r, i) => LY.stick(base, `num${i}`, r, color))
const DIGIT = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'],
  4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '001', '001', '001'],
  8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };
export function digitShape(ch, h) {
  const rows = DIGIT[ch]; if (!rows) throw new Error(`digitShape: 「${ch}」는 0～9가 아닙니다`);
  const u = h / 5, on = (i, j) => i >= 0 && i < 3 && j >= 0 && j < 5 && rows[4 - j][i] === '1', E = new Map(), key = (x, y) => `${x},${y}`;
  const add = (a, b, c, d) => { const k = key(a, b); if (!E.has(k)) E.set(k, []); E.get(k).push([a, b, c, d]); };
  for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (on(i, j)) { // 칠한 칸이 왼쪽에 오게 둘레를 돈다(바깥 선은 반시계, 구멍은 시계)
    if (!on(i, j - 1)) add(i, j, i + 1, j); if (!on(i + 1, j)) add(i + 1, j, i + 1, j + 1); if (!on(i, j + 1)) add(i + 1, j + 1, i, j + 1); if (!on(i - 1, j)) add(i, j + 1, i, j); }
  const loops = [];
  for (const list of E.values()) for (const e0 of list) { if (e0.used) continue; const p = []; let e = e0;
    while (e && !e.used) { e.used = true; p.push([e[0], e[1]]); e = (E.get(key(e[2], e[3])) || []).find((q) => !q.used); }
    const s = p.filter((P, k) => { const A = p[(k - 1 + p.length) % p.length], B = p[(k + 1) % p.length]; return (P[0] - A[0]) * (B[1] - P[1]) - (P[1] - A[1]) * (B[0] - P[0]) !== 0; }); // 곧게 이어지는 점은 뺀다
    loops.push(s.map(([x, y]) => [x * u, y * u])); }
  const area = (r) => r.reduce((a, P, k) => { const Q = r[(k + 1) % r.length]; return a + P[0] * Q[1] - Q[0] * P[1]; }, 0);
  return [loops.find((r) => area(r) > 0), ...loops.filter((r) => area(r) < 0)];
}
export const numberShape = (text, h, gap = h * 0.15) => [...String(text)].map((ch, k) => digitShape(ch, h).map((r) => r.map(([x, y]) => [x + k * (h * 0.6 + gap), y])));
// 본보기가 쓰는 색. WHITE와 SKY는 흰 종이와 바탕이다.
export const PAL = { WHITE: '#ffffff', SKY: '#ffffff', BRICK: saek(12) /* #b5523b */, OCHRE: saek(14) /* #d9a441 */, TEAL: saek(7) /* #4f7d6d */, BLUE: saek(20) /* #5a6470 */, INK: saek(21) /* #3d3a3a */, SAND: saek(16) /* #cdbfa6. 금속이 아닌 곳이어서 nearSaek(색, { noMetal: true }) → 16(앞 번호 24) */ };

// ---------------------------------------------------------------- 외곽선을 만드는 도구
export const mirror = (right) => [...right, ...right.slice().reverse().map(([x, y]) => [-x, y])]; // 오른쪽 윤곽(아래에서 위로)을 좌우로 펴 닫힌 외곽선으로
export const arcPts = (cx, cy, r, a0, a1, n = 14) => { const p = []; for (let i = 0; i <= n; i++) { const a = rad(a0 + (a1 - a0) * i / n); p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; };
export const archPts = (cx, y0, w, h) => { const p = [[cx - w / 2, y0], [cx + w / 2, y0]]; for (let i = 0; i <= 10; i++) { const a = rad(180 * i / 10); p.push([cx + (w / 2) * Math.cos(a), y0 + h - w / 2 + (w / 2) * Math.sin(a)]); } return p; }; // 위가 둥근 문(홍예)
// 창의 줄과 칸: (x0, y0)에서 폭 W, 높이 H인 벽 안에 rows줄 cols칸의 창(ww × wh)을 고르게 놓는다
export const grid = (x0, y0, W, H, rows, cols, ww, wh) => { const o = [], gx = (W - cols * ww) / (cols + 1), gy = (H - rows * wh) / (rows + 1); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) o.push(rect(ww, wh, x0 + gx + c * (ww + gx), y0 + gy + r * (wh + gy))); return o; };
// 처마 끝이 올라간 기와지붕. 아랫변은 가운데가 낮고 끝이 up만큼 높다. 윗변은 처마 끝에서 용마루 끝(top)까지 휘어 올라간다. m은 흰 종이에 두는 여백
export const tileRoof = (yb, half, top, thick, up, m = 0) => {
  const H = half + m, yt = yb + up + 1.4 + m, bottom = (x) => yb - m + up * Math.pow(Math.abs(x) / H, 2.4), topc = [];
  for (let k = 1; k <= 6; k++) { const s = k / 6; topc.push([H + ((top + m) - H) * s, yt + ((yb + thick + m) - yt) * Math.pow(s, 1.4)]); }
  return { H, yt, bottom, topc };
};
export const roofPoly = (r) => { const p = []; for (let i = 0; i <= 16; i++) { const x = -r.H + 2 * r.H * i / 16; p.push([x, r.bottom(x)]); } p.push([r.H, r.yt]); for (const q of r.topc) p.push(q); for (let k = r.topc.length - 1; k >= 0; k--) p.push([-r.topc[k][0], r.topc[k][1]]); p.push([-r.H, r.yt]); return p; };
export const roofRight = (r, x0) => { const p = []; for (let i = 0; i <= 8; i++) { const x = x0 + (r.H - x0) * i / 8; p.push([x, r.bottom(x)]); } p.push([r.H, r.yt]); for (const q of r.topc) p.push(q); return p; };
// 건물 1채의 흰 종이 외곽선. roof: flat 평지붕, gable 박공, parapet 가운데가 높은 난간, pent 옥탑
export const bldOutline = (x, w, h, roofT) => {
  if (roofT === 'gable') return [[x, 0], [x + w, 0], [x + w, h], [x + w / 2, h + w * 0.32], [x, h]];
  if (roofT === 'parapet') return [[x, 0], [x + w, 0], [x + w, h], [x + w * 0.74, h], [x + w * 0.74, h + 3.4], [x + w * 0.26, h + 3.4], [x + w * 0.26, h], [x, h]];
  if (roofT === 'pent') return [[x, 0], [x + w, 0], [x + w, h], [x + w * 0.82, h], [x + w * 0.82, h + 7.5], [x + w * 0.44, h + 7.5], [x + w * 0.44, h], [x, h]];
  return rect(w, h, x, 0);
};

// ---------------------------------------------------------------- 종이를 만드는 묶음
// opt: TB 흰 종이 두께, TA 색종이 두께, GAP 색종이를 흰 종이에서 띄우는 틈, LAY 누웠을 때 한 층의 높이, plyGap 겹쳐 붙인 색종이 사이의 틈,
//      white 흰 종이 색, tab 카드에 붙인 부분 색, edge 흰 종이의 옆면 색, crease [접힌 선의 줄의 색, 카드에 붙인 부분 뒤쪽 변에서 떨어진 거리, 폭], darken 색종이 옆면을 어둡게 하는 정도,
//      tabInset 카드에 붙인 부분를 종이의 양 끝에서 들이는 길이, tabMin 카드에 붙인 부분의 가장 짧은 폭, window 창 조각의 색, base 아랫단 조각의 색
//      cut 가위로 오린 모서리 { corner 꼭짓점을 안쪽으로 옮기는 가장 큰 거리(mm), turn 이 각도(도)보다 크게 꺾인 점만 옮긴다 }. false면 끈다
export function makeLayers(S, opt = {}) {
  const o = Object.assign({ TB: 0.6, TA: 0.2, GAP: 0.35, LAY: 1.9, plyGap: 0.1, white: '#ffffff', tab: '#ffffff', edge: '#ffffff',
    crease: ['#989698', 1.3, 0.9], darken: 0, tabInset: 3, tabMin: 0, window: PAL.INK, base: PAL.SAND, cut: { corner: 0.25, turn: 25 } }, opt);
  const dark = (c) => '#' + new THREE.Color(c).lerp(new THREE.Color('#000000'), o.darken).getHexString();
  // 접힌 선을 줄로 그리지 않는다(crease의 색은 막대 rod의 양 끝 접힌 선에만 쓴다). 대신 카드에 붙인 부분과 세운 종이 사이를 꺾인 띠로 잇는다(bendStrips)
  // 꺾인 곳: 붙인 부분의 끝에서 종이 밑변까지, 종이 안쪽 면을 따라 이어지는 곡선 위에 좁은 띠 n장을 놓는다. 띠의 두께는 꺾이는 바깥쪽으로 쌓는다.
  // 곡선은 붙인 부분의 윗면 끝(접힌 선에서 g만큼 떨어진 곳, 높이 0.55, 접힌 선 쪽을 향함)과 종이 안쪽 면의 밑변(종이가 뻗는 쪽을 향함)을 잇는 3차 곡선이다.
  // 섰을 때는 꺾인 곳이 반지름 r인 1/4 원에 가깝고(back, front는 종이를 raise만큼 올려 그 틈을 만든다), 누웠을 때는 붙인 부분에서 종이까지 비탈로 이어진다.
  const BEND = Object.assign({ n: 6, t: 0.3, r: 1.0, raise: 0.9 }, o.bend || {});
  const bendStrips = (name, O3, e, w) => { // O3: 접힌 선 위의 띠 한 끝(y = 0), e: 붙인 부분에서 접힌 선 쪽으로 가는 수평 단위 벡터, w: 띠의 폭(O3에서 e × 위 쪽으로)
    const xa = new THREE.Vector3().crossVectors(e, Y).normalize(), pcs = [];
    for (let i = 0; i < BEND.n; i++) pcs.push(S.piece({ name: `${name}_bend${i}`, pts: rect(w, 1), t: BEND.t, color: o.tab, back: o.tab, side: o.edge }));
    const P3 = (q, y) => O3.clone().addScaledVector(e, q).setY(y), SC = new THREE.Matrix4();
    return (g, M, tp) => {
      const u3 = new THREE.Vector3().setFromMatrixColumn(M, 1), z3 = new THREE.Vector3().setFromMatrixColumn(M, 2), o3 = new THREE.Vector3().setFromMatrixPosition(M);
      const dq = u3.dot(e), dy = u3.y, left = e.clone().multiplyScalar(-dy).addScaledVector(Y, dq); // 곡선이 꺾이는 안쪽
      const B3 = o3.clone().addScaledVector(z3, z3.dot(left) > 0 ? tp : 0), A = [-g, 0.55], B = [B3.clone().sub(O3).dot(e), B3.y];
      let k = 0.55 * Math.hypot(B[0] - A[0], B[1] - A[1]); if (dy > 1e-6) k = Math.min(k, 0.999 * (B[1] - A[1]) / dy);
      if (1 + dq > 1e-6) k = Math.min(k, (B[0] - A[0]) / (1 + dq)); // 두 조절점이 엇갈려 곡선이 되돌아가지 않게
      k = Math.max(k, 0);
      const C = [A, [A[0] + k, A[1]], [B[0] - k * dq, B[1] - k * dy], B], pt = (s) => { const m = 1 - s; return [0, 1].map((j) => m * m * m * C[0][j] + 3 * m * m * s * C[1][j] + 3 * m * s * s * C[2][j] + s * s * s * C[3][j]); };
      const P = []; for (let i = 0; i <= BEND.n; i++) P.push(pt(i / BEND.n));
      const dir = P.slice(0, -1).map((a, i) => { const b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L, L]; });
      // 띠의 두께는 곡선의 오른쪽(꺾이는 바깥쪽)에 쌓인다. 곡선이 시계 방향으로 꺾이는 이음(누운 종이로 올라가는 비탈의 위쪽)에서는 두께 쪽이 안쪽이 되어
      // 이웃 띠나 종이를 파고드므로, 그 이음에 닿는 두 끝을 두께 × tan(꺾인 각의 반)만큼 줄인다
      const cut = (u, v) => { const cr = u[0] * v[1] - u[1] * v[0], dt = Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])); return cr < 0 ? BEND.t * Math.tan(Math.acos(dt) / 2) + 0.02 : 0.02; };
      const last = [dq, dy], cutEnd = (u, v) => { const cr = u[0] * v[1] - u[1] * v[0], dt = Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]));
        return cr < 0 ? BEND.t * Math.tan(Math.min(Math.acos(dt), rad(88))) + 0.02 : 0.02; }; // 종이와 만나는 끝: 종이의 밑변 면을 넘지 않게 두께 × tan(꺾인 각)만큼 줄인다
      for (let i = 0; i < BEND.n; i++) {
        const [ux, uy, L] = dir[i], e0 = i === 0 ? 0.02 : cut(dir[i - 1], dir[i]), e1 = i === BEND.n - 1 ? cutEnd(dir[i], last) : cut(dir[i], dir[i + 1]);
        const d3 = e.clone().multiplyScalar(ux).addScaledVector(Y, uy), n3 = new THREE.Vector3().crossVectors(xa, d3);
        const org = P3(P[i][0], P[i][1]).addScaledVector(d3, e0).addScaledVector(n3, -BEND.t);
        pcs[i].set(frame(org, xa, d3).multiply(SC.makeScale(1, Math.max(L - e0 - e1, 0.005), 1)));
      }
    };
  };
  // 가위로 오린 모서리: 크게 꺾인 꼭짓점만 색종이 안쪽으로 0～corner mm 옮긴다. 옮기는 거리는 조각 이름으로 정해지는 수다(난수가 아니어서 언제 찍어도 같다).
  // 안쪽으로만 옮기므로 색종이는 원래 윤곽보다 커지지 않고, 맞닿게 놓은 옆 조각과 겹치지 않는다. 구멍(창)은 구멍이 커지는 쪽으로 옮긴다.
  const hashS = (str) => { let h = 2166136261; for (const ch of str) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rnd = (seed) => { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
  const area2 = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const [x0, y0] = r[i], [x1, y1] = r[(i + 1) % r.length]; a += x0 * y1 - x1 * y0; } return a; };
  const cutRings = (rings, key) => {
    if (!o.cut || !o.cut.corner) return rings;
    const R = rnd(hashS(key)), cosT = Math.cos(rad(o.cut.turn ?? 25));
    return rings.map((ring, ri) => { const n = ring.length, sg = Math.sign(area2(ring)) * (ri === 0 ? 1 : -1);
      return ring.map((P, i) => { const A = ring[(i - 1 + n) % n], B = ring[(i + 1) % n];
        const ax = P[0] - A[0], ay = P[1] - A[1], bx = B[0] - P[0], by = B[1] - P[1], la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1, d = R() * o.cut.corner;
        if ((ax * bx + ay * by) / (la * lb) > cosT) return P;
        let nx = -ay / la - by / lb, ny = ax / la + bx / lb; const ln = Math.hypot(nx, ny); if (ln < 1e-6) return P; // 왼쪽 법선의 합 = 반시계 고리의 안쪽
        const m = Math.min(d, 0.3 * Math.min(la, lb)); return [P[0] + sg * m * nx / ln, P[1] + sg * m * ny / ln]; }); });
  };
  // 색종이 1장. 단면 색종이여서 색은 한 면에만 있고 뒷면은 흰색이다. flip이면 흰 면이 조각의 앞(+z)이고 색 면이 뒤(-z)다
  // (앞으로 눕는 종이와 뒷면에 붙이는 색종이처럼 카메라가 조각의 뒤를 보는 것, 접힌 귀퉁이). noCut이면 모서리를 옮기지 않는다
  const mkApp = (name, nm, pts, color, flip = false, noCut = false) => { const r0 = Array.isArray(pts[0][0]) ? pts : [pts], rings = noCut ? r0 : cutRings(r0, `${name}_${nm}`);
    return S.piece({ name: `${name}_${nm}`, rings, t: o.TA, color: flip ? o.white : color, back: flip ? color : o.white, side: dark(color), step: 1 }); };

  // 뒤로 눕는 종이. 외곽선의 x는 카드의 x 그대로, y는 접힌 선에서 위로. zh는 접힌 선의 z, level은 누웠을 때의 층(0이 맨 아래)
  // 누웠을 때 앞면이 위를 본다(색종이가 보인다). 일어나면 앞면이 카메라 쪽을 본다.
  // tabD: 카드에 붙인 부분이 접힌 선에서 앞으로 나오는 길이(mm). 바로 앞에 다른 앞모습 종이가 가까이 서 있으면 cut.js가 줄여서 준다
  const back = (name, outline, zh, level = 0, tabD = 8) => {
    const xs = outline.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
    const card = S.piece({ name, pts: outline, t: o.TB, color: o.white, back: o.white, side: o.edge });
    const tw = Math.max(o.tabMin, x1 - x0 - 2 * o.tabInset), gB = o.TB + BEND.r; // 붙인 부분은 꺾인 곳이 차지하는 만큼 접힌 선 쪽을 줄인다(앞쪽 끝은 그대로)
    S.piece({ name: `${name}_tab`, pts: rect(tw, tabD - gB), t: 0.5, color: o.tab, side: o.edge }).set(flat(x0 + o.tabInset, 0.05, zh + tabD));
    const bendSet = bendStrips(name, V(x0 + o.tabInset, 0, zh), V(0, 0, -1), tw);
    const apps = [];
    const L = { name, x0, x1, zh, level, delay: 0,
      // 색종이 1조각. pts는 점 목록이거나 [바깥 선, 구멍, 구멍 …](창을 뚫은 벽). ply 2는 색종이 위에 한 장 더 올릴 때
      add: (nm, pts, color, ply = 1) => { apps.push({ p: mkApp(name, nm, pts, color), ply }); return L; },
      // 접힌 귀퉁이: 네모 색종이 [x, y, 폭, 높이]의 한 귀퉁이를 대각선으로 접어 넘긴다. 접힌 세모는 색 면 위에 한 장 높이로 놓이고 흰 뒷면이 보인다.
      // corner: 'tr' 오른쪽 위, 'tl' 왼쪽 위, 'br' 오른쪽 아래, 'bl' 왼쪽 아래. size는 접힌 세모의 짧은 변(mm). 이 두 조각은 가위 모서리를 쓰지 않는다
      fold: (nm, [x, y, w, h], color, corner = 'tr', size = 4, ply = 1) => {
        const sx = corner[1] === 'r' ? 1 : -1, sy = corner[0] === 't' ? 1 : -1, cx = sx > 0 ? x + w : x, cy = sy > 0 ? y + h : y;
        const P = [cx - sx * size, cy], Q = [cx, cy - sy * size], C = [cx - sx * size, cy - sy * size];
        const body = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([px, py]) => (px === cx && py === cy ? null : [px, py]));
        const k = body.indexOf(null), main = [...body.slice(0, k), ...(sx * sy > 0 ? [Q, P] : [P, Q]), ...body.slice(k + 1)];
        apps.push({ p: mkApp(name, nm, main, color, false, true), ply });
        apps.push({ p: mkApp(name, `${nm}_fold`, sx * sy > 0 ? [P, C, Q] : [Q, C, P], color, true, true), ply: ply + 1 });
        return L; },
      set: (th) => { const c = Math.cos(rad(th)), s = Math.sin(rad(th)), yh = 0.65 + BEND.raise * s * s + level * o.LAY * c * c; // 섰을 때 꺾인 곳의 틈만큼 올린다
        const M = hinge(V(0, yh, zh), V(0, 0, -1), th); card.set(M); bendSet(gB, M, o.TB);
        for (const a of apps) a.p.set(M.clone().multiply(T(0, 0, o.TB + o.GAP + (a.ply - 1) * (o.TA + o.plyGap)))); return th; } };
    return L;
  };
  // 앞으로 눕는 낮은 종이(가로수, 가로등처럼 건물 줄 앞에 두는 것). 외곽선은 가운데가 x = 0이고 좌우가 같아야 한다. cx는 카드에서의 x
  // 색종이는 뒷면에 붙는다. 누운 동안은 흰 바탕만 보이고, 일어나면 색종이가 카메라 쪽을 본다.
  const front = (name, cx, outline, zh) => {
    const xs = outline.map((p) => p[0]), w = Math.max(...xs) - Math.min(...xs), tw = Math.max(6, w - 2);
    const card = S.piece({ name, pts: outline, t: o.TB, color: o.white, back: o.white, side: o.edge });
    const gF = BEND.r; // 앞으로 눕는 종이는 안쪽 면이 접힌 선 위에 있다
    S.piece({ name: `${name}_tab`, pts: rect(tw, 7 - gF), t: 0.5, color: o.tab, side: o.edge }).set(flat(cx - tw / 2, 0.05, zh + 7));
    const bendSet = bendStrips(name, V(cx - tw / 2, 0, zh), V(0, 0, -1), tw);
    const apps = [];
    const L = { name, x0: cx - w / 2, x1: cx + w / 2, zh, delay: 0,
      add: (nm, pts, color) => { apps.push(mkApp(name, nm, pts, color, true)); return L; },
      set: (th) => { const c = Math.cos(rad(th)), s = Math.sin(rad(th)), yh = 0.65 + BEND.raise * s * s + (o.GAP + o.TA + 0.15) * c * c;
        const M = hinge(V(cx, yh, zh), V(0, 0, 1), th); card.set(M); bendSet(gF, M, o.TB); const Ma = M.clone().multiply(T(0, 0, -(o.GAP + o.TA))); for (const a of apps) a.set(Ma); return th; } };
    return L;
  };
  // 건물 1채를 값 1줄로. d: { x 왼쪽 끝, w 폭, h 벽 높이, roof, wall 벽 색(없으면 흰 벽), rows·cols 창의 줄과 칸, ww·wh 창 크기,
  //                          base 아랫단 높이, baseColor, roofColor }
  // wall이 있으면 그 색 벽 조각에 창을 뚫는다(창으로 뒤의 흰 종이가 보인다). 없으면 흰 바탕에 창 조각을 붙인다.
  const building = (name, zh, level, d) => {
    const { x, w, h } = d, m = 1.3, L = back(name, bldOutline(x, w, h, d.roof), zh, level), b = d.base || 0;
    const fx = x + m, fy = 0.9 + b, fw = w - 2 * m, fh = h - m - fy;
    if (b) L.add('base', rect(fw, b - 0.3, fx, 0.9), d.baseColor || o.base);
    const wins = grid(fx, fy, fw, fh, d.rows, d.cols, d.ww, d.wh);
    if (d.wall) L.add('wall', [rect(fw, fh, fx, fy), ...wins], d.wall); else wins.forEach((r, i) => L.add(`win${i}`, r, o.window));
    if (d.roof === 'gable') L.add('roof', [[x + m, h + 0.4], [x + w - m, h + 0.4], [x + w / 2, h + w * 0.32 - m * 1.2]], d.roofColor || o.window);
    if (d.roof === 'parapet') L.add('roof', rect(w * 0.48 - 2 * m, 2.6, x + w * 0.26 + m, h - 0.2), d.roofColor || o.window);
    if (d.roof === 'pent') L.add('roof', rect(w * 0.38 - 2 * m, 5.6, x + w * 0.44 + m, h + 0.6), d.roofColor || o.window);
    L.wallBox = [fx, fy, fw, fh]; L.windows = wins;
    return L;
  };
  // 기와지붕 2단의 문이나 전각 1채. d: { s 크기, bw 몸의 반 폭, w2 위층의 반 폭, r1half·r1top·r2half·r2top 지붕의 반 폭과 용마루 반 길이, cols 기둥의 x,
  //   base0 몸이 놓이는 높이, pre 몸보다 넓은 아랫단(월대)의 오른쪽 윤곽, podium 아랫단 조각 [[반 폭, 높이 시작, 높이] …] }
  // C: { stone, red, brown, teal, slate } 색종이 색. 치수는 s를 곱하기 전의 값이다.
  const tiledHall = (name, zh, level, d, C) => {
    const s = d.s, k = (v) => v * s, b0 = d.base0 || 0;
    const r1 = tileRoof(b0 + k(22), k(d.r1half), k(d.r1top), k(9), k(3)), r2 = tileRoof(b0 + k(40.2), k(d.r2half), k(d.r2top), k(10), k(3));
    const r1m = tileRoof(b0 + k(22), k(d.r1half), k(d.r1top), k(9), k(3), 0.9), r2m = tileRoof(b0 + k(40.2), k(d.r2half), k(d.r2top), k(10), k(3), 0.9);
    const bw = k(d.bw), w2 = k(d.w2);
    const L = back(name, mirror([...(d.pre || [[bw + 0.9, 0]]), ...roofRight(r1m, bw + 0.9), [w2 + 0.9, r1m.topc[5][1]], ...roofRight(r2m, w2 + 0.9)]), zh, level);
    (d.podium || []).forEach(([hw, y0, h], i) => L.add(`podium${i}`, rect(2 * hw, h, -hw, y0), C.stone));
    L.add('base', rect(2 * bw, k(3.6), -bw, b0 + 0.9), C.stone);
    // 문을 먼저 붙이고 기둥을 문 가장자리 위에 한 장 더 겹쳐 붙인다(0.6mm씩). 2층의 띠도 벽 윗변 위에 겹쳐 붙인다(0.6mm).
    for (let i = 0; i + 1 < d.cols.length; i++) { const a = k(d.cols[i]) + k(1.5) - 0.6, b = k(d.cols[i + 1]) - k(1.5) + 0.6; L.add(`door${i}`, rect(b - a, k(10.4), a, b0 + 0.9 + k(3.8)), C.brown); }
    d.cols.forEach((cx, i) => L.add(`col${i}`, rect(k(3), k(12.4), k(cx) - k(1.5), b0 + 0.9 + k(3.8)), C.red, 2));
    L.add('band1', rect(2 * bw - 2, k(2.4), -bw + 1, b0 + k(19.2)), C.teal).add('roof1', roofPoly(r1), C.slate)
      .add('wall2', rect(2 * w2, k(5.4), -w2, b0 + k(31.8)), C.red).add('band2', rect(2 * w2, k(2.3), -w2, b0 + k(37.5) - 0.6), C.teal, 2).add('roof2', roofPoly(r2), C.slate);
    return L;
  };
  // ---- 장치에 쓰는 것: 장면 파일이 직접 놓는 흰 종이 조각, 그 조각에 띄워 붙이는 색종이, 카드에 붙인 부분
  // 흰 종이 조각 1장. pts는 점 목록이거나 [바깥 선, 구멍 …]
  const white = (name, pts, t = o.TB) => S.piece(Object.assign({ name, t, color: o.white, back: o.white, side: o.edge }, Array.isArray(pts[0][0]) ? { rings: pts } : { pts }));
  // 조각 base에 색종이 1장을 띄워 붙인다. base.set(M)을 부르면 색종이도 함께 놓인다. base를 놓기 전에 부른다.
  // q.back: 뒷면에 붙인다. q.ply: 2면 색종이 위에 한 장 더
  // q.metal: 금색, 은색처럼 빛을 반사하는 종이. 색 면의 재질만 금속으로 바꾸고 그 재질에만 반사할 둘레(envMap)를 붙인다. 기본은 꺼짐
  const stick = (base, nm, pts, color, q = {}) => {
    const a = mkApp(base.name, nm, pts, color, !!q.back, !!q.noCut), up = ((q.ply || 1) - 1) * (o.TA + o.plyGap);
    if (q.metal && !FLAGS.has('flat')) a.mesh.material[q.back ? 1 : 0] = metalMat(S, color, q.metal);
    const z = q.back ? -(o.GAP + o.TA) - up : base.t + o.GAP + up, old = base.set;
    base.set = (M) => { old(M); a.set(M.clone().multiply(T(0, 0, z))); return base; };
    return base;
  };
  // 아래쪽을 접어 카드에 붙인 부분과 접힌 선. O는 접힌 선 위의 점 [x, z], l은 조각이 눕는 방향(hinge에 준 것과 같다),
  // x0과 w는 조각의 가로 방향에서 시작과 폭. 조각이 눕는 쪽의 반대쪽 카드 위에 놓인다. 조각의 접힌 선은 높이 0.65에 둔다
  // 이름이 「X_tab」이면 조각 X를 찾아, X를 놓을 때마다 붙인 부분과 X의 밑변 사이에 꺾인 띠를 놓는다(X의 자리는 바꾸지 않는다).
  //   장면 파일이 놓는 종이는 접힌 선 높이가 장면에 정해져 있어(0.65) 섰을 때 꺾인 곳이 좁게만 생긴다. X를 찾지 못하면 꺾인 띠 없이 붙인 부분만 두고 경고를 남긴다
  const tab = (name, O, l, x0, w, depth = 8) => {
    const xp = new THREE.Vector3().crossVectors(l, Y).normalize(), org = V(O[0], 0.05, O[1]).add(xp.clone().multiplyScalar(x0 + w));
    const paper = S.pieces.find((p) => p.name === name.replace(/_tab$/, '')), g = paper ? paper.t + 0.4 : 0;
    const pc = S.piece({ name, pts: rect(w, depth - g, 0, g), t: 0.5, color: o.tab, side: o.edge }).set(frame(org, xp.clone().negate(), l.clone().negate()));
    if (!paper) { (window.__pm.warnings || []).push(`tab ${name}: 종이 조각을 찾지 못해 꺾인 띠를 두지 않았다`); return pc; }
    const bendSet = bendStrips(name, V(O[0], 0, O[1]).add(xp.clone().multiplyScalar(x0)), l.clone().normalize(), w), old = paper.set;
    paper.set = (M) => { old(M); bendSet(g, M, paper.t); return paper; };
    return pc;
  };
  // ---- 잇는 조각: 띠와 움직이는 종이를 잇는 흰 종이 막대. 두 끝에 접힌 선이 있고, 그 선은 종이의 접힌 선과 나란하다.
  // rod(이름, 길이, 폭): 막대를 만든다. place(A, B, n)은 막대를 A에서 B까지 놓고 A와 B 사이의 거리를 돌려준다.
  // 그 거리가 막대 길이와 같아야 이어진 것이다. 장면은 이 값을 프레임마다 상태 값으로 돌려주어 검사 결과에 남긴다.
  // n은 접힌 선의 방향(단위 벡터)이고, 막대의 두께는 (B - A) × n 쪽으로 쌓인다.
  const rod = (name, len, w = 4, t = 0.4) => {
    const pc = S.piece({ name, pts: rect(len, w, 0, -w / 2), t, color: o.white, back: o.white, side: o.edge,
      art: (x, ww, hh) => { x.fillStyle = o.crease[0]; x.fillRect(1.4, 0, 0.45, hh); x.fillRect(ww - 1.85, 0, 0.45, hh); } });
    return { piece: pc, len, place: (A, B, n) => { const d = B.clone().sub(A), L = d.length(); pc.set(frame(A, d.normalize(), n)); return L; } };
  };
  // ---- 카드에 붙인 색종이, 세로로 놓인 건물과 담장, 건물 종이의 밑변에 이어 붙인 건물 터. 앞의 함수는 고치지 않고 더하기만 했다.
  // 카드에 붙인 색종이 1장(건물 터, 길, 물길, 통로 토막). 평면의 네모: 서쪽 x0, 북쪽 zN, 동쪽 x1, 남쪽 zS(카드 좌표).
  // q.y: 밑면 높이(기본 0.05). 다른 색종이 위에 겹쳐 붙이는 토막은 그 색종이의 윗면 + 틈(0.3)을 준다. 가위로 오린 모서리는 쓰지 않는다(맞닿게 놓는 토막의 변이 어긋나지 않게)
  const ground = (name, x0, zN, x1, zS, color, q = {}) =>
    S.piece({ name, pts: rect(x1 - x0, zS - zN), t: o.TA, color, back: o.white, side: dark(color), step: 1 }).set(flat(x0, q.y ?? 0.05, zS));
  // 세로로 놓인 건물과 담장(카메라 쪽을 보지 않고 앞뒤로 길게 놓인 행각, 회랑, 담장): 용마루에서 한 번 접은 긴 흰 종이 1장.
  // 양쪽 비탈의 아래 변을 접어 카드에 붙이고, 비탈의 바깥 면에 색종이를 붙인다. 위에서 내려다보는 카메라에 비탈 2면(지붕 띠와 그 아래 벽)이 보인다.
  // xW·xE: 서쪽·동쪽 비탈이 카드에 닿는 선, zS·zN: 남쪽 끝과 북쪽 끝(카드 좌표).
  // q: H 용마루 높이(기본 6.75), wall 벽 색(주면 작은 창이 난 벽 + 지붕, 주지 않으면 담장: 아랫단 + 기와 얹은 꼭대기), roof 지붕 색, base 아랫단 색, windows false면 창을 뚫지 않는다,
  //    tabs 카드에 붙인 부분을 둘 비탈 ['w', 'e'], capS 남쪽 끝을 그 건물을 끝에서 본 앞모습 종이 1장으로 막는다, lift 누웠을 때의 높이(기본 3.2. 카드 위의 다른 종이보다 높게)
  // 돌려주는 set(u): u 1이면 서 있고, 0이면 비탈 2장이 바깥으로 넘어가 흰 뒷면을 위로 하고 눕는다(남쪽 끝 종이는 남쪽으로 눕는다)
  const ridgeRow = (name, xW, xE, zS, zN, q = {}) => {
    const H = q.H ?? 6.75, Y0 = 0.65, LIFT = q.lift ?? 3.2, isH = !!q.wall, cRoof = q.roof || o.window, cBase = q.base || o.base;
    const half = (xE - xW) / 2, rise = H - Y0, sl = Math.hypot(half, rise) - 0.05, ang = Math.atan2(rise, half) * 180 / Math.PI, L = zS - zN, parts = [];
    for (const [sd, l, O] of [['w', V(1, 0, 0), [xW, zN]], ['e', V(-1, 0, 0), [xE, zS]]]) {
      const nm = `${name}_${sd}`, paper = white(nm, rect(L, sl));
      stick(paper, 'base', rect(L - 0.6, 0.6, 0.3, 0.25), cBase);
      if (isH) {
        const wy = 1.05, wh = sl * 0.36 - wy, hh = Math.min(0.9, wh * 0.5), holes = [];
        if (q.windows !== false) for (let u = 2.0; u < L - 2.4; u += 3.2) holes.push(rect(1.1, hh, u, wy + (wh - hh) / 2));
        stick(paper, 'wall', [rect(L - 0.6, wh, 0.3, wy), ...holes], q.wall);
        stick(paper, 'roof', rect(L - 0.6, sl - (wy + wh + 0.2) - 0.15, 0.3, wy + wh + 0.2), cRoof);
      } else stick(paper, 'cap', rect(L - 0.6, sl * 0.24, 0.3, sl * 0.76 - 0.15), cRoof);
      // 남쪽 끝 종이가 있으면 비탈의 카드에 붙인 부분을 남쪽 끝에서 1.6mm 줄인다(누웠을 때 두 꺾인 띠가 모서리에서 겹친다). 서쪽 비탈은 북쪽 끝이 0, 동쪽 비탈은 남쪽 끝이 0
      const cutS = q.capS ? 1.6 : 0, tx0 = sd === 'e' ? 0.3 + cutS : 0.3;
      if ((q.tabs || ['w', 'e']).includes(sd)) tab(`${nm}_tab`, O, l, tx0, L - 0.6 - cutS, 1.8);
      parts.push({ paper, l, O });
    }
    let cap = null;
    if (q.capS) { // 남쪽 끝: 그 건물을 끝에서 본 앞모습 종이 1장(남쪽을 본다). 접은 종이의 열린 끝을 막는다
      const w = xE - xW, top = H - 0.65 + 0.4, eh = isH ? top * 0.52 : top - 1.6, ov = 0.5, zc = zS + 0.05, lc = V(0, 0, -1);
      const cp = white(`${name}_cap`, [[0, 0], [w, 0], [w, eh], [w + ov, eh], [w + ov, eh + 0.4], [w / 2, top], [-ov, eh + 0.4], [-ov, eh], [0, eh]]);
      stick(cp, 'base', rect(w - 0.6, 0.7, 0.3, 0.3), cBase);
      if (isH) stick(cp, 'wall', [rect(w - 0.6, eh - 1.3, 0.3, 1.1), rect(1.4, Math.min(1.8, eh - 1.7), w / 2 - 0.7, 1.1)], q.wall);
      stick(cp, 'roof', [[-ov + 0.4, eh + 0.1], [w + ov - 0.4, eh + 0.1], [w + ov - 0.4, eh + 0.35], [w / 2, top - 0.5], [-ov + 0.4, eh + 0.35]], cRoof);
      tab(`${name}_cap_tab`, [xW, zc], lc, 0.3, w - 0.6, 1.6);
      cap = (th, y) => cp.set(hinge(V(xW, y, zc), lc, th));
    }
    let last = -1;
    const set = (u) => { if (u === last) return u; last = u; const k = 1 - u, y = Y0 + (LIFT - Y0) * k;
      for (const p of parts) p.paper.set(hinge(V(p.O[0], y, p.O[1]), p.l, ang + (180 - ang) * k));
      if (cap) cap(90 + 90 * k, y); return u; };
    set(1);
    return { name, set, xW, xE, zS, zN, H };
  };
  // 건물 종이의 밑변에 이어 붙인 건물 터(옛 건물처럼 일어났다 눕는 건물의 터. 건물과 함께 드러나고 사라진다). F는 front로 만든 앞으로 눕는 종이.
  // 터 종이는 단면 색종이 1장이고(앞면 흰색, 뒷면 color), 건물 종이의 흰 면 위에 흰 면을 위로 포개져 있다가 밑변을 축으로 뒤(북쪽)로 넘어가 색 면이 위로 온다.
  // x0·x1: 터의 서쪽·동쪽 끝(카드 좌표), depth: 밑변에서 뒤로 뻗는 깊이, q.lift: 포개져 있을 때 건물 종이에서 띄우는 틈(기본 0.05. 터의 색 면에 색종이를 붙이면 0.6 이상)
  // set(th, phi): th는 건물 종이의 각도(0 누움, 90 섬), phi는 터 종이의 각도(0 건물 종이 위, 180 − th면 카드와 나란히 뒤로 펴짐). 건물이 일어나는 동안 phi = 180 − th를 주면 터는 펴진 채 남는다.
  // q.outline으로 터에 홈을 오려 두면 카드에 붙인 통로가 홈으로 보여 터 안으로 이어진다(터 종이는 카드에서 약 2mm 떠 있어, 터 위에 붙인 토막은 낮은 화면에서 카드 위 토막과 어긋나 보였다 — s15, 높이각 34도)
  // rectAt(x0, zN, x1, zS): 카드 좌표의 네모를 터 종이의 로컬 좌표로 바꾼다(펴졌을 때 그 자리에 온다). 터 위로 들어오는 통로 토막을 stick(site.piece, 이름, site.rectAt(…), 색, { back: true })로 붙일 때 쓴다
  const siteFlap = (F, x0, x1, depth, color, q = {}) => {
    const cx = (F.x0 + F.x1) / 2, zh = F.zh, Tz = T(0, 0, o.TB + (q.lift ?? 0.05)), R = new THREE.Matrix4();
    // q.outline: 터가 펴졌을 때의 윤곽을 카드 좌표 [[x, z] …]로 준다(홈을 오린 터). 주지 않으면 네모다
    let pts = q.outline ? q.outline.map(([x, z]) => [cx - x, zh - z]) : rect(x1 - x0, depth, cx - x1, 0);
    if (area2(pts) < 0) pts = pts.slice().reverse();
    const pc = S.piece({ name: `${F.name}_site`, pts, t: o.TA, color: o.white, back: color, side: o.edge, step: 1 });
    return { piece: pc, rectAt: (a, zN, b, zS) => rect(b - a, zS - zN, cx - b, zh - zS),
      set(th, phi) { const c = Math.cos(rad(th)), s = Math.sin(rad(th)), yh = 0.65 + BEND.raise * s * s + (o.GAP + o.TA + 0.15) * c * c; // front의 접힌 선 높이와 같다
        pc.set(hinge(V(cx, yh, zh), V(0, 0, 1), th).multiply(Tz).multiply(R.makeRotationX(rad(phi)))); return phi; } };
  };
  // ---- 색종이를 작게 오려 겹쳐 붙이기(tiles), 바닥에 색종이를 이어 붙이기(field), 흰 종이를 접은 상자(box), 장면 파일이 세우는 종이(upright)와 그 붙인 부분(foot).
  // 앞의 함수는 고치지 않았다. 이 스킬의 질감은 면에 입히는 결이나 무늬가 아니라 조각마다 생기는 흰 테두리, 띄운 그림자, 겹친 곳의 계단 그림자에서 나온다.
  const _clip = (poly, ax, v, ge) => { const out = []; for (let i = 0; i < poly.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length], ia = ge ? A[ax] >= v : A[ax] <= v, ib = ge ? B[ax] >= v : B[ax] <= v;
    if (ia) out.push(A); if (ia !== ib) { const k = (v - A[ax]) / (B[ax] - A[ax]); out.push([A[0] + k * (B[0] - A[0]), A[1] + k * (B[1] - A[1])]); } } return out; };
  const _band = (poly, xa, xb, ya, yb) => _clip(_clip(_clip(_clip(poly, 1, ya, true), 1, yb, false), 0, xa, true), 0, xb, false);
  // 색종이 1장의 윤곽 poly를 높이 yb～yt에서 rows줄, 폭 tw의 칸으로 잘라 종이 P에 붙인다(기와, 돌덩이, 박석). 줄마다 반 칸씩 어긋난다.
  // q.ply: 맨 아래 줄의 장 수(기본 2: 바탕 색종이 위에 붙일 때. 흰 종이에 바로 붙이면 1), q.lap: true면 위 줄일수록 한 장씩 높여 아래 줄 위에 겹친다(기와. 기본), false면 모든 줄이 같은 높이다(돌덩이),
  // color: 색 값, 또는 줄과 칸을 받아 색 값을 돌려주는 함수(지붕에 쌓인 눈)
  // q.gap: 칸 사이의 틈(기본 0.35). 넓이가 0.5mm²보다 작은 조각은 붙이지 않는다
  const tiles = (P, tag, poly, yb, yt, rows, tw, color, q = {}) => {
    const ply0 = q.ply ?? 2, gap = q.gap ?? 0.35, lap = q.lap ?? true, xs = poly.map((p) => p[0]), xa = Math.min(...xs), xb = Math.max(...xs), rh = (yt - yb) / rows;
    for (let r = 0; r < rows; r++) { const off = r % 2 ? tw / 2 : 0;
      for (let x = xa - off, c = 0; x < xb; x += tw, c++) { const g = _band(poly, x + gap / 2, x + tw - gap / 2, yb + r * rh + (r && lap ? -0.25 : 0.12), yb + (r + 1) * rh - 0.12);
        if (g.length >= 3 && Math.abs(area2(g)) / 2 > 0.5) stick(P, `${tag}_${r}_${c}`, g, typeof color === 'function' ? color(r, c) : color, { ply: ply0 + (lap ? r : 0) }); } }
    return P;
  };
  // 바닥에 색종이 여러 장을 조금씩 띄워 이어 붙인다(마당, 광장, 밭). x0～x1, zN(북)～zS(남)를 cols칸 rows줄로 나누고, 나누는 선을 씨앗 q.seed로 조금씩 옮긴다(언제 찍어도 같다).
  // q.gap: 장 사이에 흰 카드가 보이는 틈의 반(기본 0.6), q.folds: 북동쪽 귀퉁이를 접어 흰 뒷면을 보일 장의 번호 목록(줄 × cols + 칸), q.fold: 접는 크기(기본 5), q.y: 높이(기본 0.05)
  const field = (tag, x0, x1, zN, zS, cols, rows, color, q = {}) => {
    const R = rnd(q.seed || 1), g = q.gap ?? 0.6, fs = q.fold ?? 5, folds = q.folds || [], y = q.y ?? 0.05, xs = [x0], zs = [zN], out = [];
    for (let c = 1; c < cols; c++) xs.push(x0 + (x1 - x0) * (c + (R() - 0.5) * 0.3) / cols); xs.push(x1);
    for (let r = 1; r < rows; r++) zs.push(zN + (zS - zN) * (r + (R() - 0.5) * 0.3) / rows); zs.push(zS);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const n = r * cols + c, xa = xs[c] + g, xb = xs[c + 1] - g, za = zs[r] + g, zb = zs[r + 1] - g, w = xb - xa, h = zb - za;
      if (!folds.includes(n)) { out.push(ground(`${tag}${n}`, xa, za, xb, zb, color, { y })); continue; }
      out.push(S.piece({ name: `${tag}${n}`, pts: [[0, 0], [w, 0], [w, h - fs], [w - fs, h], [0, h]], t: o.TA, color, back: o.white, side: dark(color), step: 1 }).set(flat(xa, y, zb)));
      S.piece({ name: `${tag}${n}_fold`, pts: [[w - fs, h], [w, h - fs], [w - fs, h - fs]], t: o.TA, color: o.white, back: color, side: o.edge, step: 1 }).set(flat(xa, y + o.TA + 0.05, zb)); }
    return out;
  };
  // 장면 파일이 만든 흰 종이(white)를 앞면이 카메라 쪽(+z)을 보게 세운다. 외곽선의 x가 0인 곳이 카드의 x에 온다. q.y: 밑변의 높이(기본 0.65)
  const upright = (pc, x, z, q = {}) => pc.set(frame(V(x, q.y ?? 0.65, z), V(1, 0, 0), Y));
  // 세운 종이 앞의 카드에 붙인 부분 1장(꺾인 띠 없이). 바닥 색종이 위에 놓이게 높이를 준다. q.d: 깊이(기본 3.2), q.y: 높이(기본 0.62)
  const foot = (name, x0, w, z, q = {}) => { const d = q.d ?? 3.2; return S.piece({ name, pts: rect(w, d), t: 0.3, color: o.tab, side: o.edge }).set(flat(x0, q.y ?? 0.62, z + o.TB + d)); };
  // 흰 종이 5장을 접은 상자(석축, 받침, 낮은 단). cx 가운데의 x, zF 앞면의 z, w 너비, depth 깊이, H 높이.
  // q.rise: 앞면만 윗면보다 높이 올리는 길이(여장), q.holes: 앞면에 뚫는 구멍의 점 목록들(앞면의 좌표: x는 가운데가 0, y는 밑변에서. 구멍의 밑변은 종이 밑변에서 1mm 넘게 띄운다), q.y: 밑변의 높이(기본 0.65)
  // 돌려주는 front, top, east, west, rear에 stick이나 tiles로 색종이를 붙인 뒤 place를 불러 놓는다. 좌표: front와 rear는 x 가운데가 0, top은 [0～w] × [0～depth − 0.8](앞에서 뒤로), east와 west는 [0～depth − 1.4] × [0～H]
  const box = (name, cx, zF, w, depth, H, q = {}) => {
    const y0 = q.y ?? 0.65, fr = rect(w, H + (q.rise || 0), -w / 2, 0), holes = (q.holes || []).map((h) => h.slice().reverse());
    const B = { front: white(`${name}_front`, holes.length ? [fr, ...holes] : fr), top: white(`${name}_top`, rect(w, depth - 0.8)), east: white(`${name}_e`, rect(depth - 1.4, H)), west: white(`${name}_w`, rect(depth - 1.4, H)), rear: white(`${name}_rear`, rect(w, H, -w / 2, 0)) };
    B.place = () => { B.front.set(frame(V(cx, y0, zF), V(1, 0, 0), Y)); B.top.set(flat(cx - w / 2, y0 + H + 0.05, zF - 0.2));
      B.east.set(frame(V(cx + w / 2 + 0.05, y0, zF - 0.1), V(0, 0, -1), Y)); B.west.set(frame(V(cx - w / 2 - 0.05, y0, zF - depth + 1.3), V(0, 0, 1), Y)); B.rear.set(frame(V(cx, y0, zF - depth), V(1, 0, 0), Y)); return B; };
    return B;
  };
  // ---- 움직일 수 있는 접은 상자(fbox)와 그 상자를 없애는 움직임, 타서 없어지기(burn). 앞의 함수는 고치지 않았다.
  // fbox: box와 같은 자리에 흰 종이 5장(앞면, 윗면, 동쪽 면, 서쪽 면, 뒷면)을 놓는다. 속이 비어 있어 그 터에 설 다음 건물 종이를 안에 눕혀 둘 수 있다.
  //   q.rise·q.holes·q.y: box와 같다. q.front: 앞면의 윤곽을 따로 준다(가운데가 높은 앞면. x는 가운데가 0, 밑변은 y 0, 반시계 방향. 주면 q.rise는 벽이 내려가는 거리에만 쓴다). q.top: 윗면이 없어지는 법 — 'fly'(기본. 떼어져 위로 올라가 화면 밖에서 감춘다), 'rear'(뒷면의 윗변에 이어져 뒤로 펴진다. 깊이가 얕은 상자)
  //   q.lay: 넘어간 흰 종이의 밑면 높이(기본 1.3. 밑에 깔리는 색종이와 바닥 색종이보다 높게), q.rest: 벽이 내려갈 때 윗면이 멈추는 높이(기본 1.0), q.fly: 떼어진 종이가 올라가는 높이(기본 300)
  // 돌려주는 것:
  //   add(면, 이름, 점, 색, { ply, back, noCut }): 그 면에 색종이 1장(면: 'front', 'top', 'east', 'west', 'rear'. 좌표는 box와 같다). tile(면, 이름, 윤곽, yb, yt, 줄 수, 칸 폭, 색, { ply, lap, gap }): tiles와 같다
  //   attach(면, 조각, 놓인 행렬): 장면 파일이 세운 조각(탑, 굴뚝)을 그 면에 붙여 면과 함께 움직이게 한다
  //   place: 세운 채로 놓는다. pose({ f, e, w, r, t, sink, peel }): 값마다 0～1 — f·e·w·r 앞·동·서·뒷면이 바깥으로 넘어간 정도, t 윗면(fly: 올라간 정도, rear: 뒷면 위로 선 정도),
  //     sink 벽이 카드의 칼집으로 내려간 정도(무대에 boxSlots로 구멍을 내야 한다), peel 붙인 색종이가 떼어져 올라간 정도
  //   unfold(u): 전개도로 펴기(윗면이 fly면 liftTop을 먼저 부른다), liftTop(u), sink(u), peel(u): pose를 차례에 맞춰 부른다
  // 넘어간 면은 바깥쪽(색종이를 붙인 쪽)이 밑으로 가고 흰 안쪽이 위로 온다. 화면 밖으로 나간 조각은 감추고 겹침 검사에서 뺀다(되돌리면 다시 나온다).
  const rotAt = (P, ax, deg) => T(P.x, P.y, P.z).multiply(new THREE.Matrix4().makeRotationAxis(ax, rad(deg))).multiply(T(-P.x, -P.y, -P.z));
  const hideP = (p, h) => { p.mesh.visible = !h; p.nocheck = h; };
  const c01 = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = c01(x); return x * x * (3 - 2 * x); }, sg = (u, a, b) => c01((u - a) / (b - a));
  const fbox = (name, cx, zF, w, depth, H, q = {}) => {
    const y0 = q.y ?? 0.65, rise = q.rise || 0, lay = q.lay ?? 1.3, FLY = q.fly ?? 300, topMode = q.top || 'fly', X1 = V(1, 0, 0), Z1 = V(0, 0, 1);
    const fr = q.front || rect(w, H + rise, -w / 2, 0), holes = (q.holes || []).map((h) => h.slice().reverse());
    const F = { front: white(`${name}_front`, holes.length ? [fr, ...holes] : fr), top: white(`${name}_top`, rect(w, depth - 0.8)), east: white(`${name}_e`, rect(depth - 1.4, H)), west: white(`${name}_w`, rect(depth - 1.4, H)), rear: white(`${name}_rear`, rect(w, H, -w / 2, 0)) };
    const M0 = { front: frame(V(cx, y0, zF), X1, Y), top: flat(cx - w / 2, y0 + H + 0.05, zF - 0.2), east: frame(V(cx + w / 2 + 0.05, y0, zF - 0.1), V(0, 0, -1), Y), west: frame(V(cx - w / 2 - 0.05, y0, zF - depth + 1.3), Z1, Y), rear: frame(V(cx, y0, zF - depth), X1, Y) };
    const apps = [], riders = [], st = { f: 0, e: 0, w: 0, r: 0, t: 0, sink: 0, peel: 0 };
    let ranked = false;
    const B = Object.assign({ name, M0, cx, zF, w, depth, H, pieces: () => [...Object.values(F), ...apps.map((a) => a.p), ...riders.map((r) => r.piece)] }, F);
    B.add = (face, nm, pts, color, a = {}) => { const back = !!a.back, ply = a.ply || 1, up = (ply - 1) * (o.TA + o.plyGap), r0 = Array.isArray(pts[0][0]) ? pts[0] : pts;
      const p = mkApp(F[face].name, nm, pts, color, back, !!a.noCut), z = back ? -(o.GAP + o.TA) - up : o.TB + o.GAP + up;
      const c = r0.reduce((s, P) => [s[0] + P[0] / r0.length, s[1] + P[1] / r0.length], [0, 0]), nrm = new THREE.Vector3().setFromMatrixColumn(M0[face], 2).multiplyScalar(back ? -1 : 1);
      apps.push({ face, p, z, ply, y: new THREE.Vector3(c[0], c[1], 0).applyMatrix4(M0[face]).y, nrm, k: 0 }); ranked = false; return B; };
    B.tile = (face, tag, poly, yb, yt, rows, tw, color, a = {}) => { const ply0 = a.ply ?? 2, gap = a.gap ?? 0.35, lap = a.lap ?? true, xs = poly.map((p) => p[0]), xa = Math.min(...xs), xb = Math.max(...xs), rh = (yt - yb) / rows;
      for (let r = 0; r < rows; r++) { const off = r % 2 ? tw / 2 : 0;
        for (let x = xa - off, c = 0; x < xb; x += tw, c++) { const g = _band(poly, x + gap / 2, x + tw - gap / 2, yb + r * rh + (r && lap ? -0.25 : 0.12), yb + (r + 1) * rh - 0.12);
          if (g.length >= 3 && Math.abs(area2(g)) / 2 > 0.5) B.add(face, `${tag}_${r}_${c}`, g, color, { ply: ply0 + (lap ? r : 0) }); } }
      return B; };
    B.attach = (face, piece, M) => { riders.push({ face, piece, rel: M0[face].clone().invert().multiply(M), kids: S.pieces.filter((p) => p.name.startsWith(piece.name + '_')) }); return B; };   // kids: 그 조각에 stick으로 붙인 색종이(조각을 감출 때 함께 감춘다. attach보다 먼저 붙인다)
    const apply = () => {
      if (!ranked) { const ord = apps.slice().sort((a, b) => b.y - a.y); ord.forEach((a, i) => { a.k = ord.length > 1 ? i / (ord.length - 1) : 0; }); ranked = true; }
      const sn = (u) => Math.sin(rad(90 * u)), D = y0 + H + rise + 0.6, dn = st.sink * D, drop = Math.min(dn, Math.max(0, y0 + H + 0.05 - (q.rest ?? 1.0))), M = {};
      M.front = T(0, (lay + o.TB - y0) * sn(st.f) - dn, 0).multiply(rotAt(V(cx, y0, zF), X1, 90 * st.f)).multiply(M0.front);
      M.east = T(0, (lay + o.TB - y0) * sn(st.e) - dn, 0).multiply(rotAt(V(cx + w / 2 + 0.05, y0, zF), Z1, -90 * st.e)).multiply(M0.east);
      M.west = T(0, (lay + o.TB - y0) * sn(st.w) - dn, 0).multiply(rotAt(V(cx - w / 2 - 0.05, y0, zF), Z1, 90 * st.w)).multiply(M0.west);
      const Rr = T(0, (lay - y0) * sn(st.r) - dn, 0).multiply(rotAt(V(cx, y0, zF - depth), X1, -90 * st.r));
      M.rear = Rr.clone().multiply(M0.rear);
      let topGone = false;
      if (topMode === 'rear') M.top = T(0, (lay - y0) * sn(st.r) - (st.r > 0 || st.t > 0 ? 0 : drop), 0).multiply(rotAt(V(cx, y0, zF - depth), X1, -90 * st.r)).multiply(rotAt(V(cx, y0 + H + 0.05, zF - depth + 0.6), X1, -90 * st.t)).multiply(M0.top);
      else { const e = st.t * st.t, tl = sm(sg(st.t, 0.12, 0.7)); topGone = st.t >= 1;
        M.top = T(0.14 * FLY * e, FLY * e + 6 * sm(sg(st.t, 0, 0.12)) - drop, 0).multiply(rotAt(V(cx, y0 + H, zF - depth / 2), X1, -16 * tl)).multiply(M0.top); }
      for (const f of Object.keys(F)) { F[f].set(M[f]); hideP(F[f], f === 'top' && topGone); }
      for (const r of riders) { r.piece.set(M[r.face].clone().multiply(r.rel)); hideP(r.piece, r.face === 'top' && topGone); for (const kd of r.kids) hideP(kd, r.face === 'top' && topGone); }
      const out = 3 * sm(sg(st.peel, 0, 0.2));
      for (const a of apps) { const e = st.peel > 0.2 ? Math.pow(sg(st.peel, 0.2 + 0.5 * a.k, 0.5 + 0.5 * a.k), 2) : 0, Ma = M[a.face].clone().multiply(T(0, 0, a.z));
        a.p.set(out || e ? T(a.nrm.x * out + 0.1 * FLY * e, a.nrm.y * out + FLY * e, a.nrm.z * out).multiply(Ma) : Ma); hideP(a.p, e >= 1 || (a.face === 'top' && topGone)); }
      return B;
    };
    B.pose = (p = {}) => { Object.assign(st, p); return apply(); };
    B.place = () => B.pose({ f: 0, e: 0, w: 0, r: 0, t: 0, sink: 0, peel: 0 });
    B.liftTop = (u) => B.pose({ t: u });
    B.unfold = (u) => (topMode === 'rear' ? B.pose({ t: sm(sg(u, 0, 0.3)), f: sm(sg(u, 0.22, 0.62)), e: sm(sg(u, 0.36, 0.76)), w: sm(sg(u, 0.36, 0.76)), r: sm(sg(u, 0.56, 1)) })
      : B.pose({ f: sm(sg(u, 0, 0.5)), e: sm(sg(u, 0.2, 0.7)), w: sm(sg(u, 0.2, 0.7)), r: sm(sg(u, 0.5, 1)) }));
    B.sink = (u) => B.pose({ sink: u });
    B.peel = (u) => B.pose({ peel: u });
    return B;
  };
  // ---- 평면 상자(pbox): 평면이 네모가 아니거나(ㄱ자·ㄷ자·안뜰이 있는 평면) 돌려 놓인 건물의 접은 상자. fbox와 같은 움직임(칼집에서 올라오기·내려가기, 윗면 떼어 올리기, 붙인 색종이 떼기)을 하되
  //   벽은 평면의 둘레(plan.js unionRects의 고리) 변마다 1장이다. 앞의 함수는 고치지 않았다.
  //   loops: 둘레 고리들(mm, 돌리기 전의 카드 좌표 [x, z], 안쪽이 왼쪽인 방향), H 벽 높이. q.rot 돌린 각(도, plan.js rotPt와 같은 방향), q.pivot [x, z] 돌리는 중심,
  //   q.y 밑변 높이(기본 0.65), q.fly·q.rest: fbox와 같다
  //   벽 두께는 둘레 안쪽으로 쌓는다(이웃 건물에 0.7mm까지 다가설 수 있게). 볼록한 모서리에서는 z축과 나란한 벽을 두께만큼 줄여 두 벽이 겹치지 않게 한다. 색종이는 벽의 바깥쪽(back)에 붙인다
  //   돌려주는 것: walls[{ face, L, x0, x1 }](face는 add에 주는 면 이름 'w0'…, x0～x1은 벽 종이의 길이 방향 범위), add(면, 이름, 점, 색, { ply, back, noCut }) — 면은 'top' 또는 벽 이름,
  //     attach('top', 조각, 놓인 행렬), place, pose({ t, sink, peel }), liftTop, sink, peel, pieces(), faces()(흰 종이들), M0(top의 놓인 행렬), name, H
  //   좌표: 벽은 그 변의 시작점에서 끝점 쪽이 +x, 밑변이 y 0. 윗면은 [x, −z](돌리기 전의 카드 좌표)
  const pbox = (name, loops, H, q = {}) => {
    const y0 = q.y ?? 0.65, FLY = q.fly ?? 300, X1 = V(1, 0, 0), piv = q.pivot || [0, 0], deg = q.rot || 0;
    const Rw = deg ? T(piv[0], 0, piv[1]).multiply(new THREE.Matrix4().makeRotationY(-rad(deg))).multiply(T(-piv[0], 0, -piv[1])) : null, R = (M) => (Rw ? Rw.clone().multiply(M) : M);
    const TH = o.TB + 0.05, walls = [], W = {}, M0 = {};
    for (const P of loops) { const n = P.length;
      for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n], pv = P[(k + n - 1) % n], nx = P[(k + 2) % n], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.01) continue;
        const ux = dx / L, uz = dz / L, conv = (p, q2, r) => (q2[0] - p[0]) * (r[1] - q2[1]) - (q2[1] - p[1]) * (r[0] - q2[0]) > 1e-9, zWall = Math.abs(uz) > Math.abs(ux);
        const s0 = zWall && conv(pv, a, b) ? TH : 0, s1 = zWall && conv(a, b, nx) ? TH : 0, face = `w${walls.length}`; if (L - s0 - s1 < 0.4) continue;   // 줄이고 나면 0.4mm도 안 남는 턱의 벽은 세우지 않는다
        W[face] = white(`${name}_${face}`, rect(L - s0 - s1, H, s0, 0)); M0[face] = frame(V(a[0], y0, a[1]), V(ux, 0, uz), Y);
        const refl = (p, q2, r) => (q2[0] - p[0]) * (r[1] - q2[1]) - (q2[1] - p[1]) * (r[0] - q2[0]) < -1e-9;   // 오목한 모서리(오른쪽으로 꺾임)
        walls.push({ face, L, x0: s0, x1: L - s1, a, b, reflA: refl(pv, a, b), reflB: refl(a, b, nx) }); } }
    const outer = loops.filter((P) => area2(P) > 0), inner = loops.filter((P) => area2(P) < 0), tops = [];
    for (const P of outer) { const holes = inner.filter((Q) => inPoly2(P, Q[0][0], Q[0][1])), toUV = (R2) => R2.map(([x, z]) => [x, -z]);
      let o2 = toUV(P); if (area2(o2) < 0) o2 = o2.slice().reverse(); const hs = holes.map(toUV).map((h) => (area2(h) > 0 ? h.slice().reverse() : h));
      tops.push(white(`${name}_top${tops.length ? tops.length : ''}`, hs.length ? [o2, ...hs] : o2)); }
    M0.top = flat(0, y0 + H + 0.05, 0);
    const cen = (() => { let sx = 0, sz = 0, nn = 0; for (const P of outer) for (const p of P) { sx += p[0]; sz += p[1]; nn++; } return [sx / nn, sz / nn]; })();
    const apps = [], riders = [], st = { t: 0, sink: 0, peel: 0 }; let ranked = false;
    const B = { name, H, M0, walls, loops, center: cen, pieces: () => [...Object.values(W), ...tops, ...apps.map((a) => a.p), ...riders.map((r) => r.piece)], faces: () => [...Object.values(W), ...tops] };
    B.add = (face, nm, pts, color, a = {}) => { const back = !!a.back, ply = a.ply || 1, up = (ply - 1) * (o.TA + o.plyGap), r0 = Array.isArray(pts[0][0]) ? pts[0] : pts;
      const p = mkApp(face === 'top' ? tops[0].name : W[face].name, nm, pts, color, back, !!a.noCut), z = back ? -(o.GAP + o.TA) - up : o.TB + o.GAP + up;
      const c = r0.reduce((s2, P) => [s2[0] + P[0] / r0.length, s2[1] + P[1] / r0.length], [0, 0]), nrm = new THREE.Vector3().setFromMatrixColumn(M0[face], 2).multiplyScalar(back ? -1 : 1);
      apps.push({ face, p, z, ply, y: new THREE.Vector3(c[0], c[1], 0).applyMatrix4(M0[face]).y, nrm, k: 0 }); ranked = false; return B; };
    B.attach = (face, piece, M) => { riders.push({ face, piece, rel: M0[face].clone().invert().multiply(M), kids: S.pieces.filter((p) => p.name.startsWith(piece.name + '_')) }); return B; };
    const apply = () => {
      if (!ranked) { const ord = apps.slice().sort((a, b) => b.y - a.y); ord.forEach((a, i) => { a.k = ord.length > 1 ? i / (ord.length - 1) : 0; }); ranked = true; }
      const D = y0 + H + 0.6, dn = st.sink * D, drop = Math.min(dn, Math.max(0, y0 + H + 0.05 - (q.rest ?? 1.0))), M = {};
      for (const f of Object.keys(W)) M[f] = T(0, -dn, 0).multiply(M0[f]);
      const e = st.t * st.t, tl = sm(sg(st.t, 0.12, 0.7)), topGone = st.t >= 1;
      M.top = T(0.14 * FLY * e, FLY * e + 6 * sm(sg(st.t, 0, 0.12)) - drop, 0).multiply(rotAt(V(cen[0], y0 + H, cen[1]), X1, -16 * tl)).multiply(M0.top);
      for (const f of Object.keys(W)) { W[f].set(R(M[f])); hideP(W[f], false); }
      for (const tp of tops) { tp.set(R(M.top)); hideP(tp, topGone); }
      for (const r of riders) { r.piece.set(R(M[r.face].clone().multiply(r.rel))); hideP(r.piece, r.face === 'top' && topGone); for (const kd of r.kids) hideP(kd, r.face === 'top' && topGone); }
      const out = 3 * sm(sg(st.peel, 0, 0.2));
      for (const a of apps) { const ee = st.peel > 0.2 ? Math.pow(sg(st.peel, 0.2 + 0.5 * a.k, 0.5 + 0.5 * a.k), 2) : 0, Ma = M[a.face].clone().multiply(T(0, 0, a.z));
        a.p.set(R(out || ee ? T(a.nrm.x * out + 0.1 * FLY * ee, a.nrm.y * out + FLY * ee, a.nrm.z * out).multiply(Ma) : Ma)); hideP(a.p, ee >= 1 || (a.face === 'top' && topGone)); }
      return B; };
    B.pose = (p = {}) => { for (const k of ['t', 'sink', 'peel']) if (p[k] !== undefined) st[k] = p[k]; return apply(); };
    B.place = () => B.pose({ t: 0, sink: 0, peel: 0 });
    B.liftTop = (u) => B.pose({ t: u }); B.sink = (u) => B.pose({ sink: u }); B.peel = (u) => B.pose({ peel: u });
    return B;
  };
  // 타서 없어지기: 조각 목록이 dir 쪽으로 번지는 불에 타서 구멍이 나며 없어진다. 불이 지나가는 곳은 검게 그을리고 가는 불빛 테가 남는다. 조각은 반투명해지지 않고, 탄 곳의 화소를 그리지 않는다(그림자도 같다).
  // list: 조각들(fbox의 pieces, white로 만든 조각). 조각을 다 놓은 뒤에 부른다. q.dir: 불이 번지는 쪽(기본 [0.3, −1, 0.1]: 위에서 아래로), q.edge: 그을린 테의 폭 mm(기본 5), q.noise: 테가 들쭉날쭉한 폭 mm(기본 14)
  // 돌려주는 set(u): 0이면 그대로, 1이면 다 타서 조각을 감추고 겹침 검사에서 뺀다. 서 있던 자리에서 타므로 타는 동안 다른 종이가 그 자리를 지나가지 않게 한다.
  const BURN_GLSL = 'varying vec3 vBurnPos; uniform vec4 uBurn; uniform vec4 uBurnDir;\nfloat bhash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\n'
    + 'float bnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);\n return mix(mix(mix(bhash(i), bhash(i + vec3(1,0,0)), f.x), mix(bhash(i + vec3(0,1,0)), bhash(i + vec3(1,1,0)), f.x), f.y), mix(mix(bhash(i + vec3(0,0,1)), bhash(i + vec3(1,0,1)), f.x), mix(bhash(i + vec3(0,1,1)), bhash(i + vec3(1,1,1)), f.x), f.y), f.z); }\n';
  const burn = (list, q = {}) => {
    const dir = V(...(q.dir || [0.3, -1, 0.1])).normalize(), edge = q.edge ?? 5, nz = q.noise ?? 14, U = { value: new THREE.Vector4(0, edge, nz, 0) }, UD = { value: new THREE.Vector4(dir.x, dir.y, dir.z, 0) };
    let lo = 1e9, hi = -1e9; const c = new THREE.Vector3();
    for (const p of list) { const [x0, yb, bw, bh] = p.box; for (const x of [x0, x0 + bw]) for (const y of [yb, yb + bh]) { const d = c.set(x, y, 0).applyMatrix4(p.mesh.matrix).dot(dir); lo = Math.min(lo, d); hi = Math.max(hi, d); } }
    const hook = (depthOnly) => (sh) => { sh.uniforms.uBurn = U; sh.uniforms.uBurnDir = UD;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBurnPos;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBurnPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      let fs = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + BURN_GLSL)
        .replace('void main() {', 'void main() {\nfloat bD = dot(vBurnPos, uBurnDir.xyz) + uBurn.z * (bnoise(vBurnPos * 0.09) - 0.5) + 0.3 * uBurn.z * (bnoise(vBurnPos * 0.5) - 0.5) - uBurn.x;\nif (uBurn.w > 0.5 && bD < 0.0) discard;');
      if (!depthOnly) fs = fs.replace('#include <map_fragment>', '#include <map_fragment>\nif (uBurn.w > 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.137, 0.122, 0.125), 0.94 * (1.0 - smoothstep(0.0, uBurn.y, bD)));')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (uBurn.w > 0.5) totalEmissiveRadiance += vec3(0.945, 0.533, 0.114) * 1.5 * (1.0 - smoothstep(0.0, 0.8, bD));');
      sh.fragmentShader = fs; };
    for (const p of list) { const mats = Array.isArray(p.mesh.material) ? p.mesh.material : [p.mesh.material];
      for (const m of mats) { m.onBeforeCompile = hook(false); m.customProgramCacheKey = () => 'saek_burn_0'; m.needsUpdate = true; }
      if (!FLAGS.has('flat')) { const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dm.onBeforeCompile = hook(true); dm.customProgramCacheKey = () => 'saek_burn_1'; p.mesh.customDepthMaterial = dm; } }
    return { lo, hi, set(u) { U.value.x = lo - nz + (hi - lo + 2 * nz + edge) * u; U.value.w = u > 0 ? 1 : 0; for (const p of list) hideP(p, u >= 1); return u; } };
  };
  // ---- 접은 상자 위에 접어 얹는 지붕(fboxRoof). 앞의 함수는 고치지 않았다.
  // 상자(fbox)의 윗면 위에 흰 종이 4장(긴 쪽 비탈 2장은 윗변이 짧은 네모, 짧은 쪽 비탈 2장은 세모. 바닥이 정사각형에 가까우면 긴 쪽 비탈도 세모)을 우진각 모양으로 얹고, 각 장에 바탕 색종이와 기와 줄(tiles)을 붙여 윗면에 attach한다.
  //   기와지붕 건물도 접은 상자로 만들 수 있게 하려고 더했다.
  //   q.h 용마루 높이(처마 선에서, 기본 상자 높이의 0.5), q.eave 처마가 벽 밖으로 나온 길이(기본 3), q.gap 비탈끼리 맞닿는 선에서 띄우는 폭(기본 1.0), q.lift 윗면 위로 띄우는 높이(기본 0.9),
  //   q.bed 바탕 색, q.tile 기와 색, q.rows 기와 줄 수(기본 4), q.tw 칸 폭(기본 6), q.lap 줄을 겹칠지(기본 true). 상자의 색종이(add·tile)를 다 붙인 뒤, place·pose 전에 부른다.
  //   윗면에 붙어 움직이므로 상자를 없앨 때는 윗면 떼어 올리기(liftTop)로 지붕을 먼저 들어 올린 뒤 벽을 칼집으로 내려보낸다(sink만 하면 지붕이 rest 높이에 남는다).
  //   돌려주는 것: { pieces, h, eave } — pieces는 지붕 흰 종이 4장(색종이는 각 장에 붙어 있다)
  const fboxRoof = (B, name, q = {}) => {
    const e = q.eave ?? 3, h = q.h ?? B.H * 0.5, g = q.gap ?? 1.0, rows = q.rows ?? 4, tw = q.tw ?? 6, lap = q.lap ?? true;
    const yE = new THREE.Vector3().setFromMatrixPosition(B.M0.top).y + o.TB + (q.lift ?? 0.9), Ev = q.eaves, W = Ev ? B.w + Ev.e + Ev.w : B.w + 2 * e, D = Ev ? B.depth + Ev.n + Ev.s : B.depth + 2 * e, zc = B.zF - B.depth / 2 + (Ev ? (Ev.s - Ev.n) / 2 : 0);
    // 볼록 다각형의 변마다 안쪽으로 d[i]만큼 옮긴 다각형(반시계 방향의 점)
    const inset = (pts, d) => { const n = pts.length, L = [];
      for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; L.push([ax + nx * d[i], ay + ny * d[i], dx, dy]); }
      return L.map((_, i) => { const [px, py, ux, uy] = L[(i + n - 1) % n], [qx, qy, vx, vy] = L[i], den = ux * vy - uy * vx, t = ((qx - px) * vy - (qy - py) * vx) / den; return [px + ux * t, py + uy * t]; }); };
    const long = W >= D, A = (long ? W : D) / 2, Bh = (long ? D : W) / 2, r = A - Bh, Ls = Math.hypot(Bh, h);
    // 긴 비탈은 윗변 길이가 2r인 네모다. 바닥이 정사각형이면(r = 0) 윗변 길이가 0이어서 inset이 0으로 나누고, r이 작으면 안쪽으로 옮긴 윗변이 뒤집힌다. 이 두 경우는 긴 비탈도 세모로 만든다(꼭짓점이 용마루 가운데)
    const tri = inset([[-Bh, 0], [Bh, 0], [0, Ls]], [0, g, g]), triL = inset([[-A, 0], [A, 0], [0, Ls]], [0, g, g]);
    const trap0 = r > 1e-6 ? inset([[-A, 0], [A, 0], [r, Ls], [-r, Ls]], [0, g, g, g]) : null;
    const trapOk = trap0 && trap0.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y)) && trap0[2][0] > trap0[3][0] + 1e-6;
    const trap = (trapOk ? trap0 : triL).map(([x, y]) => [x, Math.max(0, y)]);
    const ex = long ? V(1, 0, 0) : V(0, 0, -1), ez = long ? V(0, 0, 1) : V(1, 0, 0);    // 용마루 방향, 용마루에 직각인 바깥쪽(긴 비탈 앞쪽)
    const C0 = V(B.cx + (Ev ? (Ev.e - Ev.w) / 2 : 0), yE, zc), at = (v, s) => C0.clone().add(v.clone().multiplyScalar(s));
    const faces = [
      ['s1', at(ez, Bh), ex, ez.clone().multiplyScalar(-Bh).add(V(0, h, 0)).normalize(), trap],
      ['s2', at(ez, -Bh), ex.clone().negate(), ez.clone().multiplyScalar(Bh).add(V(0, h, 0)).normalize(), trap],
      ['e1', at(ex, A), ez.clone().negate(), ex.clone().multiplyScalar(-Bh).add(V(0, h, 0)).normalize(), tri],
      ['e2', at(ex, -A), ez, ex.clone().multiplyScalar(Bh).add(V(0, h, 0)).normalize(), tri]];
    const pieces = faces.map(([k, O, xd, yd, pts]) => {
      const P = white(`${name}_${k}`, pts), ys = pts.map((p) => p[1]), y1 = Math.max(...ys), sh = pts.map(([x, y]) => [x * 0.97, y * 0.96 + 0.25]);
      stick(P, 'bed', pts.map(([x, y]) => [x * 0.99, y * 0.99 + 0.1]), q.bed ?? '#231f20');
      tiles(P, 't', sh, 0.35, y1 * 0.96 + 0.15, rows, tw, typeof q.tile === 'function' ? (r, c) => q.tile(k, r, c) : q.tile ?? '#989698', { lap });
      B.attach('top', P, frame(O, xd, yd)); return P; });
    return { pieces, h, eave: e };
  };
  // ---- 상자 위에 맞배(type 'gable')·팔작(type 'hipgable') 지붕을 접어 얹는다. fboxRoof(우진각)와 같은 자리·같은 값 이름을 쓰고, 지붕 종이는 윗면에 붙어 움직인다(liftTop, sink, 거꾸로 돌리기).
  // 맞배: 긴 비탈 2장 + 박공 세모 2장(벽 위). 팔작: 긴 비탈 아래쪽(아랫변이 긴 네모)·위쪽(네모) 4장 + 짧은 쪽 비탈(아랫변이 긴 네모) 2장 + 합각 세모 2장. 용마루는 상자의 긴 쪽. q: h 용마루 높이, eave 처마 길이, kh 팔작에서 합각이 시작하는 높이의 비(기본 0.45), gable 세모 색, bed, tile, rows, tw
  // 팔작의 짧은 쪽 비탈은 긴 비탈과 같은 기울기로 두었다(시작값)
  const fboxRoof2 = (B, name, q = {}) => {
    const type = q.type || 'gable', e = q.eave ?? 1.5, h = q.h ?? B.H * 0.5, g = q.gap ?? 1.0, rows = q.rows ?? 3, tw = q.tw ?? 4, kh = q.kh ?? 0.45;
    const yE = new THREE.Vector3().setFromMatrixPosition(B.M0.top).y + o.TB + (q.lift ?? 0.9), long = B.w >= B.depth, zc = B.zF - B.depth / 2;
    const inset = (pts, d) => { const n = pts.length, L = [];
      for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; L.push([ax + nx * d[i], ay + ny * d[i], dx, dy]); }
      return L.map((_, i) => { const [px, py, ux, uy] = L[(i + n - 1) % n], [qx, qy, vx, vy] = L[i], den = ux * vy - uy * vx, t = ((qx - px) * vy - (qy - py) * vx) / den; return [px + ux * t, py + uy * t]; }); };
    // q.eaves {e, w, s, n}(mm): 면마다 처마 길이. 주면 용마루 방향(ex)과 그 직각 방향(ez)의 처마 합으로 지붕 크기를 정하고 가운데를 옮긴다(sx, sz). 박공 세모는 벽 위에 둔다
    const Ev = q.eaves, ePx = Ev ? (long ? Ev.e : Ev.n) : e, eMx = Ev ? (long ? Ev.w : Ev.s) : e, ePz = Ev ? (long ? Ev.s : Ev.e) : e, eMz = Ev ? (long ? Ev.n : Ev.w) : e, sx = Ev ? (ePx - eMx) / 2 : 0, sz = Ev ? (ePz - eMz) / 2 : 0;
    const A0 = (long ? B.w : B.depth) / 2, A = Ev ? A0 + (ePx + eMx) / 2 : A0 + e, Bh = Ev ? (long ? B.depth : B.w) / 2 + (ePz + eMz) / 2 : (long ? B.depth : B.w) / 2 + e, Ls = Math.hypot(Bh, h);
    const ex = long ? V(1, 0, 0) : V(0, 0, -1), ez = long ? V(0, 0, 1) : V(1, 0, 0), C0 = Ev ? V(B.cx, yE, zc).add(ex.clone().multiplyScalar(sx)).add(ez.clone().multiplyScalar(sz)) : V(B.cx, yE, zc), at = (v, s) => C0.clone().add(v.clone().multiplyScalar(s));
    const upS = (sg) => ez.clone().multiplyScalar(-sg * Bh).add(V(0, h, 0)).normalize(), upE = (sg) => ex.clone().multiplyScalar(-sg * Bh).add(V(0, h, 0)).normalize();
    const faces = [];
    if (type === 'gable') {
      const rectS = inset([[-A, 0], [A, 0], [A, Ls], [-A, Ls]], [0, 0, g / 2, 0]).map(([x, y]) => [x, Math.max(0, y)]);
      faces.push(['s1', at(ez, Bh), ex, upS(1), rectS], ['s2', at(ez, -Bh), ex.clone().negate(), upS(-1), rectS]);
    } else {
      const xg = A - Bh * kh, v1 = Ls * kh, z1 = Bh * (1 - kh);
      const lo = inset([[-A, 0], [A, 0], [xg, v1], [-xg, v1]], [0, g / 2, g / 2, g / 2]).map(([x, y]) => [x, Math.max(0, y)]), hi = inset([[-xg, v1], [xg, v1], [xg, Ls], [-xg, Ls]], [g / 2, 0, g / 2, 0]);
      const end = inset([[-Bh, 0], [Bh, 0], [z1, v1], [-z1, v1]], [0, g / 2, 0, g / 2]).map(([x, y]) => [x, Math.max(0, y)]);
      faces.push(['s1', at(ez, Bh), ex, upS(1), lo], ['s1u', at(ez, Bh), ex, upS(1), hi], ['s2', at(ez, -Bh), ex.clone().negate(), upS(-1), lo], ['s2u', at(ez, -Bh), ex.clone().negate(), upS(-1), hi],
        ['e1', at(ex, A), ez.clone().negate(), upE(1), end], ['e2', at(ex, -A), ez, upE(-1), end]);
    }
    const pieces = faces.map(([k, O, xd, yd, pts]) => { const P = white(`${name}_${k}`, pts), ys = pts.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
      stick(P, 'bed', inset(pts, pts.map(() => 0.3)), q.bed ?? '#231f20');
      tiles(P, 't', inset(pts, pts.map(() => 0.6)), y0 + 0.5, y1 - 0.4, Math.max(1, Math.round(rows * (y1 - y0) / Ls)), tw, typeof q.tile === 'function' ? (r, c) => q.tile(k, r, c) : q.tile ?? '#989698', { lap: false });
      B.attach('top', P, frame(O, xd, yd)); return P; });
    // 세모(맞배의 박공은 벽 위, 팔작의 합각은 xg 안쪽): 비탈 밑면보다 낮게 두고 색종이를 1장 붙인다
    const tri = (k, sg, xpos, ybase, half, apex) => { const pts = [[-half, ybase], [half, ybase], [0, apex]], P = white(`${name}_${k}`, pts);
      stick(P, 'w', inset(pts, [0.5, 0.5, 0.5]), q.gable ?? '#986436'); B.attach('top', P, frame(at(ex, sg * xpos - (Ev ? sx : 0)), ez.clone().multiplyScalar(-sg), V(0, 1, 0))); pieces.push(P); };
    // 세모의 반 폭은 그 높이의 비탈 밑면보다 0.25mm 아래에 들게 줄인다
    const fit = (yb, half) => Math.max(0.6, Math.min(half, Bh * (1 - (yb + 0.25) / h)));
    // q.noGable {e, w, s, n}: 그 쪽 박공 세모를 두지 않는다(이웃 부분과 맞닿은 끝)
    const skipG = (sg) => !!(q.noGable && q.noGable[sg > 0 ? (long ? 'e' : 'n') : (long ? 'w' : 's')]);
    // q.gableIn(mm): 박공 세모를 벽에서 안쪽으로 들이는 거리(평면 상자는 벽 두께가 안쪽이어서 세모와 그 색종이가 둘레 밖으로 나오지 않게 1.3)
    if (type === 'gable') { const hb = Ev ? (long ? B.depth : B.w) / 2 - 0.9 : Bh - e - 0.9; for (const sg of [1, -1]) if (!skipG(sg) && h * (1 - 0.9 / Bh) - 0.9 - 0.3 > 0.8) tri(sg > 0 ? 'ge' : 'gw', sg, A0 + 0.05 - (q.gableIn || 0), 0.3, fit(0.3, hb), h * (1 - 0.9 / Bh) - 0.9); }
    // 합각 세모는 꼭짓점(h - 0.9)이 밑변(h*kh + 0.8)보다 0.8mm 넘게 높을 때만 만든다.
    else { const xg = A - Bh * kh, z1 = Bh * (1 - kh), m = 1.0, yb = h * kh + 0.8, ap = h - 0.9; if (ap - yb > 0.8) for (const sg of [1, -1]) tri(sg > 0 ? 'he' : 'hw', sg, xg - 0.6 + (Ev ? sg * sx : 0), yb, fit(yb, z1 - m), ap); }
    return { pieces, h, eave: e, type };
  };
  // ---- 상자 위의 둥근 지붕(vault). 용마루가 앞뒤(z)로 놓이고, 앞에서 보면 반타원이다. 좁은 흰 종이 n장을 이어 둥글게 만들고 장마다 지붕 색 색종이를 붙인다. 앞뒤 끝은 반타원 종이에 유리 색을 붙이고 세로 틀을 얹는다
  // q: h 지붕 높이, roof 지붕 색, wall 세로 틀의 색, glass 유리 색, n 장 수(기본 12). 윗면에 붙어 함께 움직인다
  const fboxVault = (B, name, q = {}) => { const n = q.n ?? 12, a = B.w / 2, h = q.h, yE = new THREE.Vector3().setFromMatrixPosition(B.M0.top).y + o.TB + 0.9, pt = (i, da = 0) => { const t = Math.PI * i / n; return [(a - da) * Math.cos(t), (h - da) * Math.sin(t)]; }, pieces = [];
    for (let i = 0; i < n; i++) { const [x0, y0] = pt(i), [x1, y1] = pt(i + 1), L = Math.hypot(x1 - x0, y1 - y0), P = white(`${name}_v${i}`, rect(B.depth, L - 0.06, 0, 0.03)); stick(P, 'bed', rect(B.depth - 0.8, Math.max(0.6, L - 0.5), 0.4, 0.25), q.roof); B.attach('top', P, frame(V(B.cx + x0, yE + y0, B.zF), V(0, 0, -1), V((x1 - x0) / L, (y1 - y0) / L, 0))); pieces.push(P); }
    const half = (d) => Array.from({ length: 25 }, (_, i) => { const t = Math.PI * i / 24; return [(a - d) * Math.cos(t), Math.max(0, (h - d) * Math.sin(t))]; });
    for (const [k, z, xd] of [['f', B.zF - o.TB - 0.05, V(1, 0, 0)], ['b', B.zF - B.depth + o.TB + 0.05, V(-1, 0, 0)]]) { const P = white(`${name}_${k}`, half(0.7)); stick(P, 'glass', half(1.2).map(([u, v]) => [u, v + 0.25]).filter(([u, v]) => v < h - 0.9), q.glass); const m = Math.max(3, Math.round(B.w / 7));
      for (let i = 1; i < m; i++) { const u = -a + 2 * a * i / m, t = (h - 1.4) * Math.sqrt(Math.max(0, 1 - (u / (a - 1.4)) ** 2)); if (t > 2) stick(P, `fr${i}`, rect(0.6, t - 0.5, u - 0.3, 0.3), q.wall, { ply: 2 }); }
      B.attach('top', P, frame(V(B.cx, yE, z), xd, Y)); pieces.push(P); }
    return { pieces, h }; };
  // 카드에 붙인 다각형 색종이 1장(꺾은선 길의 띠). pts는 카드 좌표 [[x, z], …](mm). 네모가 아닌 모양을 바닥에 놓을 때 쓴다. q.y: 밑면 높이(기본 0.05)
  const groundPoly = (name, pts, color, q = {}) => { let P = pts.map(([x, z]) => [x, -z]); if (area2(P) < 0) P = P.slice().reverse();
    return S.piece({ name, pts: P, t: o.TA, color, back: o.white, side: dark(color), step: 1 }).set(flat(0, q.y ?? 0.05, 0)); };
  return { o, back, front, building, tiledHall, white, stick, tab, rod, ground, groundPoly, ridgeRow, siteFlap, tiles, field, upright, foot, box, fbox, pbox, burn, fboxRoof, fboxRoof2, fboxVault };
}
// 접은 상자(fbox)의 벽이 카드 밑으로 내려갈 칼집. 장면 파일의 stage에 paperStage({ W, D, ...boxSlots(cx, zF, w, depth) })로 준다(pm.js의 holes, isles).
// 벽 4장의 둘레를 따라 카드를 폭 약 2.5mm로 뚫고, 그 안의 카드(상자의 터)는 따로 남긴다. 상자가 여럿이면 holes와 isles를 이어 붙여 준다
export const boxSlots = (cx, zF, w, depth, q = {}) => { const out = q.out ?? 1.5, inn = q.in ?? 0.4;
  return { holes: [[cx - w / 2 - 0.65 - out, zF - depth - out, cx + w / 2 + 0.65 + out, zF + 0.6 + out]], isles: [[cx - w / 2 - 0.05 + inn, zF - depth + 0.6 + inn, cx + w / 2 + 0.05 - inn, zF - inn]] }; };

// 막대 길이에 맞는 각도를 찾는다: |C - P(각도)| = len이 되는 각도를 lo～hi에서 이분법으로. P는 각도를 받아 종이 위의 점을 돌려준다.
// 두 끝에서 부호가 같으면(막대가 닿지 않으면) 차가 작은 쪽 끝을 돌려준다.
export function reach(P, C, len, lo = 0, hi = 90) {
  const g = (a) => P(a).distanceTo(C) - len;
  let ga = g(lo), gb = g(hi);
  if (ga * gb > 0) return Math.abs(ga) < Math.abs(gb) ? lo : hi;
  for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2, gm = g(m); if (gm * ga > 0) { lo = m; ga = gm; } else { hi = m; gb = gm; } }
  return (lo + hi) / 2;
}
// 점 p(로컬 좌표 [u, v, w])가 행렬 M으로 놓였을 때의 자리
export const at = (M, p) => new THREE.Vector3(...p).applyMatrix4(M);

// ------------------------------------------------ 이름표. 함수 5개. 색은 이 파일의 색 목록에서 가져온다.
// 흰 받침 종이에 검정 색종이(21번)로 오린 글자를 붙인다. 글자는 S.letters·S.traceText(pm.js)가 서체를 윤곽으로 따서 조각으로 만든다. 글자는 그 컷 원고의 낱말 그대로 준다.
// 놓는 곳과 고르는 법은 참고 문서 「화면 규칙」의 「이름표」. 표본은 examples/devices/n01_name_tags.js. 글자 크기(size, mm), 받침 여백(pad), 놓는 곳은 값이다.
const TAG_INK = SAEK[21][1], TAG_BASE = SAEK[19][1];
// 글자 윤곽의 범위: 서체 여백을 빼고 글자 획이 놓인 곳만
const glyphBox = (tr) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const g of tr.groups) for (const r of g) for (const [x, y] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };
// 세우는 이름표. LY는 makeLayers가 돌려준 것. (x, z)는 카드에서 접힌 선의 가운데.
// mode 'fwd'(기본): 아래쪽을 접어 카드에 붙인 부분이 있고, 앞(카메라 쪽)으로 누워 있다가 일어난다. 글자는 뒷면에 붙어 누운 동안 흰 면만 보인다. set(각도): 0 누움, 90 섬. q.lv: 누웠을 때의 층.
// mode 'flat': 바닥이나 지붕 위에 눕혀 둔다(q.y 높이). 글자 위쪽이 북쪽이어서 남쪽 카메라에서 읽힌다.
// mode 'at': q.M(놓는 행렬)에 세운 채로 둔다. 돌려주는 { set(th), w, h, pieces }
export function nameTag(S, LY, name, text, x, z, q = {}) {
  const size = q.size ?? 6, mode = q.mode || 'fwd', L = S.letters(`${name}_lt`, text, size, { color: TAG_INK, t: 0.2, mirror: mode === 'fwd' });
  const w = L.w + 2.4, h = L.h + 0.8, card = LY.white(name, rect(w, h, -w / 2, 0)), off = LY.o.TB + LY.o.GAP;
  const parts = () => S.pieces.filter((p) => p.name === name || p.name.startsWith(`${name}_lt_`));
  const Tr = (a, b, c) => new THREE.Matrix4().makeTranslation(a, b, c);
  let set = () => 0;
  if (mode === 'flat') { const M = flat(x - w / 2, q.y ?? 0.7, z + h / 2).multiply(Tr(w / 2, 0, 0)); card.set(M); L.set(M.clone().multiply(Tr(-L.w / 2, 0.4, off))); }
  else if (mode === 'at') { card.set(q.M); L.set(q.M.clone().multiply(Tr(-L.w / 2, 0.4, off))); }
  else {
    const lv = q.lv ?? 0, lift = off + 0.2 + 0.15 + lv * LY.o.LAY;
    LY.tab(`${name}_tab`, [x, z], V(0, 0, 1), -w / 2 + 0.6, w - 1.2, 2.4);
    set = (th) => { const c = Math.cos(rad(th)), s = Math.sin(rad(th)), yh = 0.65 + 0.9 * s * s + lift * c * c;
      const M = hinge(V(x, yh, z), V(0, 0, 1), th); card.set(M); L.set(M.clone().multiply(Tr(-L.w / 2, 0.4, -off - 0.2))); return th; };
    set(q.th ?? 90);
  }
  return { set, w, h, pieces: parts };
}
// 종이 1장(덮개, 덮개 밑의 종이, 바닥에 붙인 색종이) 위에 붙인 이름표: 흰 받침 색종이와 검정 글자 색종이를 그 종이에 붙인다. 종이가 넘어가면 함께 넘어간다.
// u, v: 그 종이의 로컬 좌표(받침의 가운데). q.rot: 글자를 그 종이 위에서 돌린 각도(도). 이미 놓인 종이에 붙였으면 piece.set(piece.mesh.matrix.clone)으로 다시 놓는다
export function tagOn(S, LY, piece, name, text, u, v, q = {}) {
  const size = q.size ?? 7, tr = S.traceText(text, size), gb = glyphBox(tr), pd = q.pad ?? 1.0, w = gb.w + 2 * pd, h = gb.h + 2 * pd, r = rad(q.rot ?? 0), c = Math.cos(r), s = Math.sin(r), ply = q.ply ?? 2;
  const R = ([x, y]) => [u + x * c - y * s, v + x * s + y * c];
  LY.stick(piece, name, rect(w, h, -w / 2, -h / 2).map(R), TAG_BASE, { ply });
  tr.groups.forEach((g, k) => LY.stick(piece, `${name}_${k}`, g.map((ring) => ring.map(([x, y]) => R([x - gb.x0 - gb.w / 2, y - gb.y0 - gb.h / 2]))), TAG_INK, { ply: ply + 1 }));
  return { w, h };
}
// 접은 상자(fbox)의 면에 붙인 이름표(지붕 위나 앞면). B는 fbox가 돌려준 것. 면의 좌표는 fbox와 같다. B.place보다 먼저 부른다
export function boxTag(S, B, face, name, text, u, v, q = {}) {
  const size = q.size ?? 7, tr = S.traceText(text, size), gb = glyphBox(tr), pd = q.pad ?? 1.2, w = gb.w + 2 * pd, h = gb.h + 2 * pd, ply = q.ply ?? 2;
  B.add(face, name, rect(w, h, u - w / 2, v - h / 2), TAG_BASE, { ply, noCut: true });
  tr.groups.forEach((g, k) => B.add(face, `${name}_${k}`, g.map((ring) => ring.map(([x, y]) => [u + x - gb.x0 - gb.w / 2, v + y - gb.y0 - gb.h / 2])), TAG_INK, { ply: ply + 1, noCut: true }));
  return { w, h };
}
// 일어나는 건물 종이(뒤로 눕는 종이 back처럼 add(이름, 점, 색, 장 수)가 있는 것)의 앞면에 붙인 이름표: 건물과 함께 일어난다.
// ply는 그 종이에 이미 붙인 색종이보다 높게 준다
export function tagOnL(S, L, name, text, cx, y, q = {}) {
  const size = q.size ?? 6, tr = S.traceText(text, size), gb = glyphBox(tr), pd = q.pad ?? 1.0, w = gb.w + 2 * pd, h = gb.h + 2 * pd, ply = q.ply ?? 3;
  L.add(name, rect(w, h, cx - w / 2, y - h / 2), TAG_BASE, ply);
  tr.groups.forEach((g, k) => L.add(`${name}_${k}`, g.map((ring) => ring.map(([x, yy]) => [cx + x - gb.x0 - gb.w / 2, y + yy - gb.y0 - gb.h / 2])), TAG_INK, ply + 1));
  return { w, h };
}
// 바닥에 붙인 이름표: 흰 받침 종이(카드에 붙인 종이 1장)에 검정 글자 색종이를 붙인다. 바닥 색종이를 비울 곳 [서, 북, 동, 남]을 돌려준다
export function groundTag(S, LY, name, text, x, z, q = {}) {
  const size = q.size ?? 7, tr = S.traceText(text, size), gb = glyphBox(tr), pd = q.pad ?? 1.0, w = gb.w + 2 * pd, h = gb.h + 2 * pd;
  const card = LY.ground(name, x - w / 2, z - h / 2, x + w / 2, z + h / 2, TAG_BASE, { y: q.y ?? 0.4 });
  tr.groups.forEach((g, k) => LY.stick(card, `${name}_${k}`, g.map((ring) => ring.map(([gx, gy]) => [w / 2 + gx - gb.x0 - gb.w / 2, h / 2 + gy - gb.y0 - gb.h / 2])), TAG_INK));
  card.set(card.mesh.matrix.clone());
  return [x - w / 2 - 0.6, z - h / 2 - 0.6, x + w / 2 + 0.6, z + h / 2 + 0.6];
}

// ------------------------------------------------ 실제 종이로는 되지 않는 나타남과 없어짐
// 앞의 함수는 고치지 않았다(파일 끝에 더함).
// flock(조각들): 이미 놓인 조각 묶음(건물 1채의 흰 종이와 거기 붙인 색종이)을 통째로 또는 조각마다 옮긴다. 다 놓은 뒤(place, set 뒤)에 부른다.
//   drop(u): 위에서 내려와 놓인다. u 0이면 화면 위 밖(감춤), 1이면 제자리. 거꾸로 주면 위로 올라가 없어진다
//   scatter(u): 조각마다 흩어져 날아가 없어진다. u 0이면 제자리, 1이면 다 없어짐(감춤). 거꾸로 주면 조각이 모여들어 건물이 된다
//   sink(u): 건물이 모양과 색 그대로 카드 속으로 내려가 없어진다. u 0이면 제자리, 1이면 다 내려감(감춤). 거꾸로 주면 카드에서 솟아오른다
//   rest: 제자리로 되돌린다
// 흩어지는 동안의 조각은 서로 지나가고, 내려가는 동안의 조각은 카드를 지나가므로 겹침 검사에서 뺀다(nocheck). 제자리에 있을 때는 검사한다.
// flockOf(S, 이름 앞머리): 이름이 그 앞머리로 시작하는 조각을 모두 묶는다(fbox는 '이름_', back 종이는 '이름').
// 무엇을 막는가 · 못 막는가: 흩어지거나 내려오는 동안 다른 건물을 지나가는 것은 검사하지 않는다(화면을 보고 정한다).
export function flock(pieces, q = {}) {
  const P = pieces.filter(Boolean), base = P.map((p) => p.mesh.matrix.clone());
  const hsh = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return ((x >>> 0) % 10007) / 10007; };
  const dirs = P.map((p) => { const a = hsh(p.name) * Math.PI * 2, r = 0.25 + 0.75 * hsh(p.name + 'r'); return [Math.cos(a) * r, 0.55 + 0.75 * hsh(p.name + 'y'), Math.sin(a) * r, hsh(p.name + 't')]; });
  const Tm = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
  const put = (p, M, hide, moving) => { p.mesh.matrix.copy(M); p.mesh.visible = !hide; p.nocheck = !!(hide || moving); };
  const H = q.height ?? 300, D = q.dist ?? 240;
  const box = new THREE.Box3(), top = () => { let y = 0; P.forEach((p, i) => { if (!p.mesh.geometry.boundingBox) p.mesh.geometry.computeBoundingBox(); y = Math.max(y, box.copy(p.mesh.geometry.boundingBox).applyMatrix4(base[i]).max.y); }); return y + 1; };   // 가장 높은 조각까지의 높이(mm)
  return { pieces: P,
    sink(u) { const e = Math.max(0, Math.min(1, u)), y = e ? -top() * e : 0; P.forEach((p, i) => put(p, y ? Tm(0, y, 0).multiply(base[i]) : base[i], e >= 1, e > 0)); return u; },
    capture() { P.forEach((p, i) => base[i].copy(p.mesh.matrix)); },
    rest() { P.forEach((p, i) => put(p, base[i], false, false)); },
    drop(u) { const e = 1 - Math.max(0, Math.min(1, u)), y = H * e * e; P.forEach((p, i) => put(p, y ? Tm(0, y, 0).multiply(base[i]) : base[i], u <= 0, false)); return u; },
    scatter(u) { P.forEach((p, i) => { const [dx, dy, dz, dl] = dirs[i], k = Math.max(0, Math.min(1, (u - 0.4 * dl) / 0.6)), e = k * k;
      put(p, e ? Tm(dx * D * e, dy * D * e, dz * D * e).multiply(base[i]) : base[i], k >= 1, k > 0); }); return u; } };
}
export const flockOf = (S, prefix, q) => flock(S.pieces.filter((p) => p.name === prefix || p.name.startsWith(prefix)), q);
