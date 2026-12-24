// season.js — 계절, 때(아침·낮·저녁·밤), 날씨. 장면 파일은 이 파일을 바로 쓰지 않고 cut.js의 when 칸으로 쓴다
// 정한 것:
//   ① when에서 계절·때·날씨를 정한다. 'now'이면 찍는 컴퓨터의 날짜와 시각에서 정한다(shoot.py가 찍기 시작할 때 시계를 1번 읽어 넘긴다. 프레임마다 시계를 읽지 않아 같은 프레임은 늘 같은 그림이다)
//   ② 하늘 종이: 때는 하늘 색종이의 겹과 해·달·별로, 날씨는 구름의 색과 수로, 계절은 언덕의 색으로 보인다. 빛의 색과 세기, 카드와 바탕의 하양은 바꾸지 않는다
//   ③ 계절: 잎이 지는 나무, 잔디, 꽃 종이의 종류와 색. 봄에는 꽃이 피고 꽃잎이 날리고, 가을에는 잎이 떨어진다. 겨울은 winter.js의 눈
//   ④ 비: 물방울 모양 색종이가 떨어지고, 바닥에 물웅덩이가 놓이고, 사람이 우산을 쓴다
// 본 영상(움직임의 차례를 확인한 것)
//   꽃: 종이꽃이 피는 스톱모션 https://www.youtube.com/watch?v=m6BAKBA1HwI — 줄기가 먼저 솟고, 끝에 오므린 봉오리가 생긴 뒤, 꽃잎이 벌어져 납작하게 펴진다
//   비: 오린 물방울이 떨어지는 스톱모션 https://www.youtube.com/watch?v=9J2zy82Z6t8 — 물방울이 1개씩 떨어지기 시작해 점점 많아진다
//   낙엽: 오린 잎이 날리는 스톱모션 https://www.youtube.com/watch?v=jLvPOqaUVL4 — 작은 잎이 드문드문, 옆으로 비스듬히 밀리면서 떨어지고 저마다 돌아간다. 꽃잎도 이 차례로 날린다
// 무엇을 막는가 · 못 막는가: 놓인 종이는 겹침 검사를 받는다. 피는 동안의 꽃과 떨어지는 종이는 다른 종이를 지나가므로 검사에서 뺀다. 그날의 실제 날씨는 알지 못한다(when.weather로 적는다)
import { THREE, V, rect, circle, smooth, seg, flat } from '/engine/pm.js';
import { saek, arcPts, mirror } from '/engine/layers.js';
import { flakeShape } from '/engine/winter.js';
export const SEASON = ['spring', 'summer', 'autumn', 'winter'], TIME = ['morning', 'day', 'evening', 'night'], WEATHER = ['clear', 'cloudy', 'rain', 'snow'];
export const KO = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울', morning: '아침', day: '낮', evening: '저녁', night: '밤', clear: '맑음', cloudy: '흐림', rain: '비', snow: '눈' };
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const hash01 = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return ((x >>> 0) % 10007) / 10007; };

// ---------------------------------------------------------------- 때 정하기
// 해 뜨는 때와 지는 때(시). 계절마다의 대략 값이다
export const SUN = { spring: [6, 19], summer: [5, 20], autumn: [6, 18], winter: [7.5, 17.5] };
export const seasonOf = (month, south) => SEASON[(Math.floor(((month + 9) % 12) / 3) + (south ? 2 : 0)) % 4];   // 3～5월 봄, 6～8월 여름, 9～11월 가을, 12～2월 겨울. 남반구는 반대
export const timeOf = (hour, season) => { const [r, s] = SUN[season]; return hour < r || hour >= s + 0.7 ? 'night' : hour < r + 2.5 ? 'morning' : hour < s - 1 ? 'day' : 'evening'; };
// 글로 적은 것을 읽는다: 'now' 또는 'spring night rain'(차례는 상관없다)
export const readWhen = (text) => { const o = {}; for (const w of String(text).split(/[\s,]+/).filter(Boolean)) { if (w === 'now') return 'now'; const k = SEASON.includes(w) ? 'season' : TIME.includes(w) ? 'time' : WEATHER.includes(w) ? 'weather' : null; if (!k) return null; o[k] = w; } return Object.keys(o).length ? o : null; };
// w: 'now' 또는 { season, time, weather }(season과 time에는 'now'도 적는다). clock: { month, hour, south, text } — 찍는 컴퓨터의 시계. snow: 장면의 snow 칸
//   계절을 적고 날씨를 적지 않으면 겨울은 눈, 나머지는 맑음이다
export function resolveWhen(w, clock, snow) {
  if (!w) return null; const q = w === 'now' ? { season: 'now', time: 'now' } : Object.assign({}, w), usesClock = q.season === 'now' || q.time === 'now';
  if (usesClock && !clock) return { error: "when의 'now'는 찍는 명령(shoot.py)이 넘기는 날짜와 시각이 있어야 합니다" };
  const real = clock ? seasonOf(clock.month, clock.south) : null, season = q.season === 'now' ? real : q.season || null, time = q.time === 'now' ? timeOf(clock.hour, season || real) : q.time || null;
  return { season, time, weather: q.weather || (season ? (season === 'winter' ? 'snow' : 'clear') : snow ? 'snow' : 'clear'), clock: usesClock ? clock.text : null };
}
export const whenText = (w) => [w.season, w.time, w.weather].filter(Boolean).map((k) => KO[k]).join(', ');

// ---------------------------------------------------------------- 색
export const grassColor = (season, snow) => (snow ? saek(19) : saek({ spring: 5, summer: 6, autumn: 14, winter: 14 }[season]));
export const litColor = (key, wall, strong) => { const c = strong || hash01(`${key}lit`) < 0.7 ? 3 : 15; return saek(saek(c) === wall ? (c === 3 ? 15 : 3) : c); };   // 불이 켜진 창: 진한노랑이나 연노랑

// ---------------------------------------------------------------- 모양
const flower5 = (r, n = 5, k = 0.42) => Array.from({ length: n * 6 }, (_, i) => { const a = i / (n * 6) * 2 * Math.PI, q = r * (1 - k + k * Math.abs(Math.cos(n * a / 2))); return [q * Math.cos(a + Math.PI / 2), q * Math.sin(a + Math.PI / 2)]; });
const petal = (w, h) => [[0, 0], [w * 0.36, h * 0.3], [w * 0.5, h * 0.62], [w * 0.3, h * 0.94], [0, h * 0.86], [-w * 0.3, h * 0.94], [-w * 0.5, h * 0.62], [-w * 0.36, h * 0.3]];   // 끝이 살짝 파인 벚꽃 잎
const leafO = (w, h) => mirror([[w * 0.06, -h * 0.5], [w * 0.09, -h * 0.34], [w * 0.4, -h * 0.12], [w * 0.5, h * 0.1], [w * 0.3, h * 0.36], [0.01, h * 0.52]]);
const leafM = (r) => { const P = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r * (i === 0 ? 1.05 : 0.95); P.push([q * Math.cos(a), q * Math.sin(a)]); } return P; };   // 단풍잎(다섯 갈래)
const blob = (r, k, seed) => { const R = rng(seed * 977 + 13), h = Array.from({ length: 4 }, () => 0.75 + 0.4 * R()); return Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * Math.PI, q = r * (1 + 0.1 * Math.sin(2 * a + h[0] * 6) + 0.07 * Math.sin(3 * a + h[1] * 6)); return [q * Math.cos(a), q * k * Math.sin(a)]; }); };
const cloudPts = (a, R) => { const L = [[-0.55, 0.3], [-0.12, 0.46], [0.34, 0.36], [0.66, 0.22]].map(([x, r]) => [x * a, r * a * (0.9 + 0.25 * R())]), x0 = Math.min(...L.map(([x, r]) => x - r)), x1 = Math.max(...L.map(([x, r]) => x + r)), n = 30, top = [];
  for (let i = 0; i <= n; i++) { const x = x1 - (x1 - x0) * i / n; top.push([x, Math.max(0.12 * a * Math.sin(Math.PI * i / n), ...L.map(([c, r]) => (Math.abs(x - c) < r ? Math.sqrt(r * r - (x - c) ** 2) : 0)))]); } return [[x0 + 0.06 * a, -0.05 * a], [x1 - 0.06 * a, -0.05 * a], ...top]; };
const star4 = (r) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + Math.PI / 2, q = i % 2 ? r * 0.34 : r; return [q * Math.cos(a), q * Math.sin(a)]; });
const sunRays = (r, n = 14) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, q = i % 2 ? r * 0.74 : r; return [q * Math.cos(a), q * Math.sin(a)]; });
const crescent = (r) => [...arcPts(0, 0, r, 60, 300, 26), ...arcPts(r * 0.5, 0, r * 0.866, 270, 90, 18).slice(1, -1)];
const at = (P, x, y) => P.map(([u, v]) => [u + x, v + y]);

// ---------------------------------------------------------------- 하늘 종이
// W, D: 카드(mm), H: 하늘 종이의 높이(mm), w: 너비(적지 않으면 카드보다 12mm 좁게)
export function seasonSky(S, LY, { W, D, H, w = W - 12, season, time, weather }) {
  const z = -D / 2 + 0.7, R = rng(20_261_226), P = LY.white('sky', rect(w, H, -w / 2, 0)), X0 = -w / 2 + 1, X1 = w / 2 - 1, wet = weather !== 'clear', m = Math.min(w, H * 5);
  const wave = (nm, h, amp, ph, c, ply) => { const top = [], n = Math.max(24, Math.round(w / 12)), k = 5 * Math.PI / m; for (let i = 0; i <= n; i++) { const x = X1 - 0.4 - (X1 - X0 - 0.8) * i / n; top.push([x, h * H + amp * H * (Math.sin(x * k + ph) + 0.4 * Math.sin(x * k * 2.3 + ph * 2))]); } LY.stick(P, nm, [[X0 + 0.4, 1.4], [X1 - 0.4, 1.4], ...top], saek(c), { ply }); };
  // 때: 바탕 색 1장과 위에 겹친 띠(아래로 갈수록 앞 장)
  const base = { morning: weather === 'rain' ? 20 : 17, day: weather === 'rain' ? 20 : season === 'summer' && !wet ? 18 : 17, evening: 10, night: 9 }[time];
  const bands = { morning: wet ? [] : [[0.56, 16], [0.36, 15]], day: [], evening: wet ? [[0.5, 23]] : [[0.76, 23], [0.54, 2], [0.36, 3]], night: [] }[time];
  LY.stick(P, 'sheet', rect(w - 2, H - 2, X0, 1), saek(base));
  bands.forEach(([h, c], i) => wave(`band${i}`, h, 0.03, 0.8 + i * 1.7, c, 2 + i + (i === bands.length - 1 && !wet ? 1 : 0)));
  const put = [], free = (x, y, r) => put.every(([a, b, q]) => Math.hypot(a - x, b - y) > q + r + 1.2);
  // 해와 달. 아침 해는 왼쪽 낮은 곳, 저녁 해는 오른쪽 낮은 곳에서 맨 앞 띠에 반쯤 가린다
  if (!wet) {
    if (time === 'morning') { const x = -0.3 * m; LY.stick(P, 'sun', circle(H * 0.13, 30, x, H * 0.39), saek(2), { ply: 1 + bands.length }); }
    if (time === 'evening') { const x = 0.28 * m; LY.stick(P, 'sun', circle(H * 0.17, 34, x, H * 0.4), saek(1), { ply: 1 + bands.length }); }
    if (time === 'day') { const r = H * 0.13, x = 0.36 * m, y = H * 0.78; LY.stick(P, 'rays', at(sunRays(r * 1.45), x, y), saek(2), { ply: 2 }); LY.stick(P, 'sun', circle(r, 30, x, y), saek(3), { ply: 3 }); put.push([x, y, r * 1.5]); }
    if (time === 'night') { const r = H * 0.13, x = 0.34 * m, y = H * 0.76, t = -0.35; LY.stick(P, 'moon', crescent(r).map(([u, v]) => [x + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t)]), saek(15), { ply: 2 }); put.push([x, y, r * 1.2]);
      const n = Math.min(60, Math.round(w * H / 520)); for (let i = 0; i < n; i++) for (let k = 0; k < 30; k++) { const r2 = i < n / 4 ? 1.9 : 1.15, x2 = X0 + 3 + R() * (X1 - X0 - 6), y2 = H * 0.42 + R() * (H * 0.55 - 3); if (free(x2, y2, r2)) { put.push([x2, y2, r2]); LY.stick(P, `star${i}`, at(star4(r2), x2, y2), saek(i % 5 === 1 ? 19 : 15), { ply: 2 }); break; } } }
  }
  // 날씨: 맑으면 하양 구름 몇 장, 흐리거나 비가 오면 회색과 하양 구름을 윗부분에 많이
  const dark = time === 'night' || time === 'evening', snow = weather === 'snow', nc = snow ? 0 : wet ? Math.max(5, Math.round(m / 32)) : time === 'night' ? 2 : Math.max(3, Math.round(m / 70));
  const clouds = [];   // 구름끼리는 가로로 긴 네모로 보아 닿지 않게 둔다
  for (let i = 0; i < nc; i++) for (let k = 0; k < 60; k++) { const a = H * (wet ? 0.17 + 0.08 * R() : 0.1 + 0.06 * R()), x = X0 + a * 1.1 + 1 + R() * (X1 - X0 - 2.2 * a - 2), y = H * (wet ? 0.62 : 0.55) + R() * (H * (wet ? 0.3 : 0.36) - a * 0.6); if (!free(x, y + a * 0.15, a * 0.5) || clouds.some(([u, v, q]) => Math.abs(u - x) < (q + a) * 1.02 && Math.abs(v - y) < Math.max(q, a) * 0.66)) continue; clouds.push([x, y, a]);
    LY.stick(P, `cloud${i}`, at(cloudPts(a, R), x, y), saek(wet && base !== 20 && i % 2 ? 20 : 19), { ply: 8 }); break; }
  // 눈: 눈송이와 동그란 눈
  if (snow) { const place = (r) => { for (let k = 0; k < 60; k++) { const x = X0 + r + 1 + R() * (X1 - X0 - 2 * r - 2), y = H * 0.4 + r + R() * (H * 0.6 - 2 * r - 2.5); if (free(x, y, r + 1)) { put.push([x, y, r + 1]); return [x, y]; } } return null; }, n = Math.min(50, Math.round(w * H / 1300));
    for (let i = 0; i < n; i++) { const r = i < n / 3 ? 5.2 : 3.4, p = place(r); if (p) LY.stick(P, `flake${i}`, flakeShape(p[0], p[1], r, R()), saek(19), { ply: 7 }); } for (let i = 0; i < n * 3; i++) { const r = 0.6 + 0.5 * R(), p = place(r); if (p) LY.stick(P, `dot${i}`, circle(r, 12, p[0], p[1]), saek(19), { ply: 7 }); } }
  // 계절: 언덕 2겹의 색
  const hills = season ? { spring: [7, 5], summer: [7, 6], autumn: [13, 2], winter: snow ? [dark ? 18 : 18, 19] : [20, 12] }[season] : null;
  if (hills) { wave('hill0', 0.2, 0.035, 0.6, hills[0], 6); wave('hill1', 0.12, 0.03, 2.4, hills[1], 7); }
  LY.upright(P, 0, z, { y: 0.65 }); const f = Math.min(w, W - 12) / 2 - 2; LY.ground('sky_ft', -f, z + 0.6, f, z + 2.1, saek(19)); return P;
}

// ---------------------------------------------------------------- 나무, 꽃, 가로등, 우산
// 놓은 뒤에 피는 것은 blooms에 적어 두고 makeBlooms가 시각마다 놓는다: { p 조각, c 커지는 중심(조각 좌표), t 시작(초), d 걸리는 시간 }
const canopy = (s, r, h) => { const C = circle(r + 0.6, 18, 0, h + r); return [[-0.9, 0], [0.9, 0], [0.9, h], ...C.slice(14), ...C.slice(0, 13), [-0.9, h]]; };
const last = (S) => S.pieces[S.pieces.length - 1];
// 잎이 지는 나무. 봄 벚꽃(흰 종이에 분홍 바탕이 붙고 꽃이 하나씩 핀다), 여름 짙은 잎, 가을 단풍
export function seasonTree(S, LY, name, x, z, s, season, o) {
  const r = 3.4 * s * (season === 'summer' ? 1.12 : 1), h = 4.2 * s, P = LY.white(name, canopy(s, r, h)), cy = h + r, key = hash01(name);
  const spots = (n, q) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + key * 6, d = r * q * Math.sqrt((i + 0.5) / n); return [d * Math.cos(a), cy + d * Math.sin(a)]; });
  if (season === 'spring') { LY.stick(P, 'trunk', [[-0.5, 0.4], [0.5, 0.4], [0.42, h - 0.2], [0.3, h + r * 0.1], [-0.3, h + r * 0.1], [-0.42, h - 0.2]], saek(12)); LY.stick(P, 'leaf', circle(r - 0.1, 22, 0, cy + 0.1), saek(22), { ply: 2, noCut: true }); o.blooms.push({ p: last(S), c: [0, cy], at: 0, d: 0.9, tree: name, x, z });
    spots(13, 0.84).forEach(([u, v], i) => { LY.stick(P, `blossom${i}`, at(flower5(r * 0.2), u, v), saek([23, 19, 23, 16][i % 4]), { ply: i < 3 ? 4 : 3, noCut: true }); o.blooms.push({ p: last(S), c: [u, v], at: 0.6 + 1.5 * i / 13, d: 0.45, tree: name, x, z }); }); }
  else if (season === 'summer') { LY.stick(P, 'trunk', rect(1.0, h - 1.2, -0.5, 0.4), saek(12)); LY.stick(P, 'leaf', circle(r, 20, 0, cy), saek(6)); [[-0.42, 0.18, 0.4], [0.4, 0.32, 0.36], [0.1, -0.42, 0.38]].forEach(([u, v, q], i) => LY.stick(P, `lobe${i}`, circle(r * q, 14, u * r, cy + v * r), saek(i === 1 ? 5 : 7), { ply: 2 })); }
  else { const pal = [[2, 3, 1], [1, 2, 13], [3, 2, 15], [13, 2, 3]][Math.floor(key * 4) % 4]; LY.stick(P, 'trunk', rect(1.0, h - 1.2, -0.5, 0.4), saek(12)); LY.stick(P, 'leaf', circle(r, 20, 0, cy), saek(pal[0])); spots(9, 0.8).forEach(([u, v], i) => LY.stick(P, `lf${i}`, at(i % 2 ? leafM(r * 0.24) : leafO(r * 0.26, r * 0.44), u, v), saek(pal[1 + i % 2]), { ply: 2, noCut: true })); }
  LY.upright(P, x, z, { y: o.UY }); LY.foot(`${name}_ft`, x - 1.5, 3.0, z, { d: 2.2, y: o.FY });
}
// 꽃 종이: 풀 포기에서 줄기 3개가 솟고 꽃이 핀다. 봄 튤립, 여름 해바라기, 가을 코스모스, 겨울 동백. 계절이 없으면 봄꽃
export function flowerProp(S, LY, name, x, z, s, season, color, o) {
  const kind = { spring: 'tulip', summer: 'sunflower', autumn: 'cosmos', winter: 'camellia' }[season || 'spring'], key = hash01(name), hs = { tulip: [5.6, 6.8, 5.2], sunflower: [8.2, 10.2, 7.4], cosmos: [6.4, 8.0, 5.8], camellia: [3.6, 5.0, 3.4] }[kind].map((v) => v * s), xs = [-2.5 * s, 0, 2.5 * s];
  const tuft = kind === 'camellia' ? mirror([[3.3 * s, 0], [3.7 * s, 2.0 * s], [2.6 * s, 3.8 * s], [1.2 * s, 4.8 * s]]) : [[-3.6 * s, 0], [3.6 * s, 0], [3.2 * s, 2.2 * s], [2.3 * s, 1.1 * s], [1.3 * s, 2.7 * s], [0.4 * s, 1.2 * s], [-0.7 * s, 2.8 * s], [-1.6 * s, 1.2 * s], [-2.9 * s, 2.3 * s]], leaf = tuft.map(([u, v]) => [u * 0.86, Math.max(0.35, v * 0.86)]);
  const P = LY.white(name, tuft); LY.stick(P, 'leaf', leaf, saek(kind === 'camellia' ? 7 : 6), { noCut: true }); LY.upright(P, x, z, { y: o.UY }); LY.foot(`${name}_ft`, x - 1.5, 3.0, z, { d: 1.8, y: o.FY });
  const cols = color ? [color] : { tulip: [1, 3, 23], sunflower: [3], cosmos: [23, 22, 19], camellia: [1] }[kind].map(saek), k0 = Math.floor(key * 3);
  xs.forEach((u, i) => { const h = hs[i], c = cols[(i + k0) % cols.length], zs = kind === 'camellia' ? z + 1.3 + 2.4 * i : z - 2.4 - 2.4 * i, y0 = o.UY, M = (y, dz) => new THREE.Matrix4().makeTranslation(x + u, y0 + y, zs + dz), F = { t: 0.25 * i, x, z, stem: null, head: [], h };
    const stem = LY.white(`${name}_s${i}`, rect(0.7, h, -0.35, 0)); LY.stick(stem, 'g', rect(0.4, h - 0.3, -0.2, 0.15), saek(6), { noCut: true }); stem.set(M(0, 0)); F.stem = [stem, last(S)];
    const add = (nm, pts, col, dz, rot = 0) => { const p = S.piece({ name: `${name}_h${i}${nm}`, pts, t: 0.16, color: col, back: saek(19), side: col, step: 1 }); p.set(M(h, dz)); F.head.push({ p, rot }); }, D0 = 1.55;
    if (kind === 'tulip') { const q = 1.7 * s, pt = mirror([[q * 0.3, 0], [q * 0.52, q * 0.5], [q * 0.4, q * 1.1], [0.01, q * 1.55]]); add('b', mirror([[q * 0.5, -0.25], [q * 0.95, q * 0.5], [q * 1.0, q * 1.65], [q * 0.45, q * 1.5], [0.01, q * 1.9]]), saek(19), D0 - 0.3); add('l', pt.map(([a, b]) => [a - q * 0.12, b]), c, D0, -24); add('r', pt.map(([a, b]) => [a + q * 0.12, b]), c, D0 + 0.25, 24); add('m', pt, c, D0 + 0.5); }
    else { const big = { sunflower: 2.5, cosmos: 1.9, camellia: 1.55 }[kind] * s, n = { sunflower: 13, cosmos: 8, camellia: 5 }[kind]; add('b', circle(big + 0.35, 24), saek(19), D0 - 0.3); add('p', flower5(big, n, { sunflower: 0.34, cosmos: 0.36, camellia: 0.24 }[kind]), c, D0, 60); add('c', circle(big * { sunflower: 0.5, cosmos: 0.28, camellia: 0.34 }[kind], 18), saek({ sunflower: 12, cosmos: 3, camellia: 3 }[kind]), D0 + 0.25); }
    o.flowers.push(F); });
}
// 가로등: 저녁과 밤에는 등과 그 둘레에 노란 색종이를 붙인다
export function lampProp(LY, name, x, z, s, lit, o) {
  const H = 14 * s, r = 1.35 * s, g = lit ? 2.7 * s : r, P = LY.white(name, [[-0.45, 0], [0.45, 0], [0.45, H - g], ...circle(g + 0.35, 22, 0, H).slice(17), ...circle(g + 0.35, 22, 0, H).slice(0, 17), [-0.45, H - g]]);
  LY.stick(P, 'pole', rect(0.5, H - g - 0.6, -0.25, 0.35), saek(21)); if (lit) LY.stick(P, 'glow', circle(g, 22, 0, H), saek(15)); LY.stick(P, 'bulb', circle(r, 18, 0, H), saek(lit ? 3 : 19), { ply: 2 });
  LY.upright(P, x, z, { y: o.UY }); LY.foot(`${name}_ft`, x - 1.5, 3.0, z, { d: 2.2, y: o.FY });
}
// 우산: 사람 종이 바로 앞에 세운다
export function umbrella(LY, name, x, z, s, o) {
  const r = 2.9 * s, y = 6.7 * s, c = [3, 8, 6, 1, 10][Math.floor(hash01(`${name}um`) * 5)], P = LY.white(`${name}_um`, [[0.75 * s - 0.35, 2.6 * s], [0.75 * s + 0.35, 2.6 * s], [0.75 * s + 0.35, y], [r + 0.35, y], ...arcPts(0, y, r + 0.35, 0, 180, 16).slice(1, -1), [-r - 0.35, y], [0.75 * s - 0.35, y]]);
  LY.stick(P, 'pole', rect(0.36, y - 2.8 * s, 0.75 * s - 0.18, 2.7 * s), saek(21), { noCut: true }); const k = 3; for (let i = 0; i < k; i++) { const a0 = i * 180 / k + 2, a1 = (i + 1) * 180 / k - 2, am = (a0 + a1) / 2 * Math.PI / 180; LY.stick(P, `cv${i}`, [[0.35 * Math.cos(am), y + 0.3 + 0.35 * Math.sin(am)], ...arcPts(0, y + 0.3, r - 0.15, a0, a1, 6)], saek(i === 1 && c !== 19 ? 19 : c), { noCut: true }); }
  P.set(new THREE.Matrix4().makeTranslation(x, o.UY, z + 2.1)); return P;
}

// ---------------------------------------------------------------- 움직임
// 핀 자리를 중심으로 커지는 꽃과, 줄기 → 봉오리 → 벌어지는 꽃잎. t0: 처음 피는 때, span: 모두 피기 시작하는 데 걸리는 시간
export function makeBlooms(blooms, flowers, { t0, span, pace = 1, from }) {
  const T = (x, y, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z), M4 = () => new THREE.Matrix4(), near = (o) => Math.hypot(o.x - from[0], o.z - from[1]), all = [...blooms, ...flowers], d0 = Math.min(...all.map(near)), d1 = Math.max(...all.map(near)), late = (o) => (o.t0 ?? t0) + span * (near(o) - d0) / Math.max(1e-6, d1 - d0);   // 처음 카메라가 보는 곳에 가까운 것부터
  const B = blooms.map((b) => ({ ...b, base: b.p.mesh.matrix.clone(), s: late(b) + b.at * pace, d: b.d * pace })), F = flowers.map((f) => ({ ...f, s: late(f) + f.t * pace, d: 1.7 * pace, bs: f.stem.map((p) => p.mesh.matrix.clone()), bh: f.head.map((q) => q.p.mesh.matrix.clone()) }));
  const show = (p, on, chk) => { p.mesh.visible = on; p.nocheck = !chk; };
  const off = (o, t) => o.win && (t < o.win[0] || t >= o.win[1]);   // 여러 시기 컷에서 그 종이가 없는 때
  return { end: Math.max(0, ...B.map((b) => b.s + b.d), ...F.map((f) => f.s + f.d)), n: B.length + F.length,
    update(t) { for (const b of B) { const u = seg(t, b.s, b.s + b.d); if (u <= 0 || off(b, t)) { show(b.p, false); continue; } show(b.p, true, u >= 1); const k = u >= 1 ? 1 : Math.max(0.02, smooth(u) * (1 + 0.22 * Math.sin(Math.PI * u))); b.p.mesh.matrix.copy(u >= 1 ? b.base : b.base.clone().multiply(T(...b.c)).multiply(M4().makeScale(k, k, 1)).multiply(T(-b.c[0], -b.c[1]))); }
      for (const f of F) { if (off(f, t)) { for (const p of [...f.stem, ...f.head.map((q) => q.p)]) show(p, false); continue; } const u = seg(t, f.s, f.s + f.d), up = u >= 1 ? 1 : smooth(seg(u, 0, 0.5)), op = u >= 1 ? 1 : smooth(seg(u, 0.45, 1));
        f.stem.forEach((p, i) => { show(p, u > 0, u >= 1); p.mesh.matrix.copy(f.bs[i]).multiply(M4().makeScale(1, Math.max(0.02, up), 1)); });
        f.head.forEach((q, i) => { show(q.p, u > 0.1, u >= 1); const k = u >= 1 ? 1 : (0.3 + 0.7 * op) * (1 + 0.14 * Math.sin(Math.PI * op)); q.p.mesh.matrix.copy(T(0, -f.h * (1 - up))).multiply(f.bh[i]).multiply(M4().makeRotationZ(-q.rot * op * Math.PI / 180 * (Math.abs(q.rot) > 40 ? 1 - op : 1))).multiply(M4().makeScale(k, k, 1)); }); } } };
}
// 비스듬히 밀리며 떨어지는 꽃잎과 잎. H: 떨어지기 시작하는 높이(mm), n: 장 수
export function makeDrift(S, { W, D, H, n, kind }) {
  const R = rng(20_261_227), F = [], cols = kind === 'petal' ? [22, 23, 22, 16] : [2, 1, 3, 13], hx = W / 2 - 3, hz = D / 2 - 4;
  for (let i = 0; i < n; i++) { const q = 0.85 + 0.45 * R(), pts = kind === 'petal' ? petal(1.7 * q, 1.9 * q).map(([u, v]) => [u, v - 0.9 * q]) : i % 3 ? leafO(1.6 * q, 2.8 * q) : leafM(1.45 * q), c = saek(cols[i % 4]), p = S.piece({ name: `drift${i}`, pts, t: 0.12, color: c, back: c, side: c, nocheck: true });
    const dr = (0.1 + 0.08 * R()) * W; F.push({ p, dr, x: -hx + dr + R() * (2 * hx - dr), z: (R() - 0.5) * 2 * hz, T: (kind === 'petal' ? 6.5 : 5) + 3 * R(), ph: R(), sw: 2 + 3 * R(), ws: 0.9 + 0.8 * R(), a: R() * 6.28, rx: (R() < 0.5 ? -1 : 1) * (0.9 + 1.6 * R()), rz: (R() - 0.5) * 2.4, ax: V(R() - 0.5, 0.5 * (R() - 0.5), R() - 0.5).normalize() }); }
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), cl = (v, h) => Math.max(-h, Math.min(h, v));
  return { n, update(t) { for (const f of F) { const u = (t / f.T + f.ph) % 1; M.makeRotationAxis(f.ax, f.a + f.rx * t).multiply(M2.makeRotationZ(f.rz * t)); M.setPosition(cl(f.x - f.dr * u + f.sw * Math.sin(f.ws * t + f.a), hx), H * (1 - u) + 1.0, cl(f.z + f.sw * 0.5 * Math.cos(f.ws * 0.8 * t + f.a), hz)); f.p.mesh.matrix.copy(M); } } };
}
// 비. 물방울이 1개씩 떨어지기 시작해 full초에 모두 떨어진다
export function makeRain(S, { W, D, H, n, full = 1.8 }) {
  const R = rng(20_261_228), F = [], tilt = 0.09, hx = W / 2 - 4, hz = D / 2 - 4, M = new THREE.Matrix4(), M2 = new THREE.Matrix4().makeRotationZ(-tilt);
  for (let i = 0; i < n; i++) { const q = 0.85 + 0.5 * R(), w = 0.42 * q, L = 2.7 * q, c = saek(i % 3 ? 18 : 8), p = S.piece({ name: `rain${i}`, pts: [[0, L], ...arcPts(0, w, w, 170, 370, 8)], t: 0.12, color: c, back: c, side: c, nocheck: true }); F.push({ p, x: (R() - 0.5) * 2 * hx, z: (R() - 0.5) * 2 * hz, T: 0.75 + 0.35 * R(), st: full * Math.sqrt(R()) }); }
  return { n, update(t) { for (const f of F) { const on = t >= f.st; f.p.mesh.visible = on; if (!on) continue; const u = ((t - f.st) / f.T) % 1, y = H * (1 - u) + 0.6; M.makeTranslation(Math.max(-hx, Math.min(hx, f.x - tilt * H * (1 - u) * -1)), y, f.z).multiply(M2); f.p.mesh.matrix.copy(M); } } };
}
// 바닥에 흩어 놓는 종이: 봄 작은 꽃, 가을 떨어진 잎, 비 물웅덩이. free(x, z, r)가 놓아도 되는 곳인지 답한다. zones: [{ kind, x0, x1, z0, z1 }]
export function scatter(S, { zones, season, weather, free, blooms }) {
  const R = rng(20_261_229), n = { flower: 0, leaf: 0, puddle: 0 }, rain = weather === 'rain', snow = weather === 'snow';
  for (const q of zones) { const A = (q.x1 - q.x0) * (q.z1 - q.z0), grass = q.kind === 'grass', soft = grass || q.kind === 'yard', put = [];
    const lay = (tag, cnt, rOf, ptsOf, colOf, grow) => { for (let i = 0; i < cnt; i++) for (let k = 0; k < 8; k++) { const r = rOf(), x = q.x0 + r + 0.6 + R() * (q.x1 - q.x0 - 2 * r - 1.2), z = q.z0 + r + 0.6 + R() * (q.z1 - q.z0 - 2 * r - 1.2); if (x < q.x0 + r || x > q.x1 - r || z < q.z0 + r || z > q.z1 - r || !free(x, z, r) || put.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + r + 0.5)) continue;
      put.push([x, z, r]); const c = colOf(i), p = S.piece({ name: `sc_${tag}${n[tag]++}_${q.i}`, pts: ptsOf(r, i), t: 0.1, color: c, back: saek(19), side: c, step: 1 }).set(flat(x, 0.29, z, tag === 'puddle' ? 0 : R() * 360)); if (grow) blooms.push({ p, c: [0, 0], at: 0.8 * R(), d: 0.5, x, z }); break; } };
    if (rain && !grass) lay('puddle', Math.min(9, Math.round(A / 900)), () => 2.6 + 2.6 * R(), (r) => blob(r * 0.86, 0.5, Math.floor(R() * 1e6)), () => saek(17));
    if (season === 'spring' && soft && !snow) lay('flower', Math.min(70, Math.round(A / 130)), () => 0.85 + 0.45 * R(), (r) => flower5(r), (i) => saek([19, 4, 23, 19, 22][i % 5]), true);
    if (season === 'autumn' && !snow && q.kind !== 'water') lay('leaf', Math.min(60, Math.round(A / (soft ? 150 : 380))), () => 1.0 + 0.4 * R(), (r, i) => (i % 3 ? leafO(r * 1.0, r * 1.8) : leafM(r)), (i) => saek([2, 1, 3, 13][i % 4])); }
  return n;
}
