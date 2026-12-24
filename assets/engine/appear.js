// appear.js — 건물이 나타나고 색이 들어가는 차례. 장면 파일은 건물과 시각만 넘기고, 나타나는 법과 색이 들어가는 법은 이 파일이 정한다.
// 정한 것:
//   ① 접은 상자는 흰 종이로 카드의 칼집에서 올라온다. 윗면과 그 위에 얹은 지붕(fboxRoof, fboxRoof2)은 상자와 함께 올라온다. 윗면·지붕이 위에서 내려오거나 날아오는 길은 이 파일에 없다(참고 문서 「장치」의 통째로 내려오기·모여들기 줄)
//   ② 앞모습 종이는 흰 종이로 누워 있다가 일어난다
//   ③ 올라오거나 일어난 건물에는 색종이가 모두 붙어서 들어간다(색종이를 붙이는 효과가 이 스킬의 기본 특징이다 — SKILL.md 「엔진이 정하는 것」의 겉면 줄). 붙이는 법은 cut.js가 건물의 조건으로 정해 넘긴다:
//      press 큰 조각부터 놓였다가 눌려 붙기 / windows 큰 조각을 붙인 뒤 작은 조각(창, 간판)을 흩어진 차례로 덧붙이기 / stack 아래 조각부터 위로 쌓아 붙이기 (어느 건물에 어느 것인지는 cut.js가 정한다)
//      around 둥근 건물: 조각마다의 움직임은 놓였다가 눌려 붙기 그대로이고, 붙는 차례만 둘레를 따라 돈다. 마주 보는 두 곳에서 함께 시작해 반 바퀴씩 돌고, 벽 다음에 지붕이 같은 차례로 붙는다
//      지붕의 바탕 색종이는 먼저 눌려 붙고, 기와 조각은 그 건물의 동작대로 붙는다(: press 비탈 1면씩 한꺼번에 / windows 흩어진 차례 / stack 처마부터 용마루 쪽으로)
//   ④ 바닥 구역은 조각으로 채우기(참고 문서 「장치」의 「색종이를 붙이는 움직임」, 표본 p01_paste.js의 fills를 옮김): 구역의 색종이가 고르지 않은 차례와 간격으로 한 장씩 놓인다. A.fill(조각들, { at, span })
// 쓰는 법:
//   장면 파일은 이 파일을 바로 쓰지 않고 cut.js를 쓴다. cut.js가 아래처럼 부른다
//   const A = makeAppear(S);                       // S는 build(S)의 무대
//   A.box(B, { at: 1.2, motion });  A.paper(L, '이름', { at: 0.4, motion });   // B: fbox(지붕을 얹고 place한 뒤), L: back이 돌려준 종이와 그 이름
//   A.capture;                                    // 모든 종이를 다 놓은 뒤 1번
//   return (t) => ({ appear: A.update(t) });        // 프레임마다. 상자와 종이를 놓고 색종이를 붙인다
// 값: rise 올라오는 시간(0.9초), stand 종이가 일어나는 시간(1.0초), color 색이 들어가는 시간(2.2초), gap 올라온 뒤 색이 들기까지(0.15초). 모두 시작값이다
import { THREE, smooth, seg } from '/engine/pm.js';
const Tm = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), Rr = (ax, deg) => new THREE.Matrix4()[`makeRotation${ax}`](deg * Math.PI / 180);
const r4of = (p) => { const g = p.mesh.geometry; g.computeBoundingBox(); const b = g.boundingBox; return [b.min.x, b.min.y, b.max.x - b.min.x, b.max.y - b.min.y]; };
const MOTIONS = ['press', 'windows', 'stack', 'around'];   // 붙이는 동작. 어느 건물에 어느 것을 쓸지는 cut.js가 건물의 조건으로 정해 넘긴다(이 파일이 차례로 돌려 정하지 않는다)
const need = (m) => { if (!MOTIONS.includes(m)) throw new Error(`appear.js: motion은 ${MOTIONS.join(', ')} 가운데 하나를 cut.js가 넘깁니다(받은 값: ${m})`); return m; };
// 시간 값을 cut.js도 쓴다(카메라가 머무는 시간, 컷 길이 계산).
export const DUR = { rise: 0.9, stand: 1.0, color: 2.2, gap: 0.15 };
export function makeAppear(S, q = {}) {
  let s = q.seed ?? 20261207; const rr = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let s2 = 7919; const rr2 = () => { s2 = (s2 * 16807) % 2147483647; return s2 / 2147483647; };   // 뒤로 옮기는 시각에만 쓴다(앞의 수열을 바꾸지 않아 다른 장면이 그대로 나온다)
  const RISE = q.rise ?? DUR.rise, STAND = q.stand ?? DUR.stand, COLOR = q.color ?? DUR.color, GAP = q.gap ?? DUR.gap, PACE = q.pace ?? 1;   // pace: 색종이 1장이 붙는 시간의 배수
  // 섞기는 피셔-예이츠로 한다.
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 붙기 전의 색종이가 놓이는 곳: 벽의 바깥쪽(a.out)으로 띄우고, 아래쪽과 옆쪽을 축으로 바깥으로 기울인다
  const liftM = (a, d, e1, e2) => Tm(0, 0, a.out * (d + 0.7 * e2 * a.lift / 5)).multiply(Tm(a.xl, a.yb, 0)).multiply(Rr('X', a.out * 13 * e1)).multiply(Rr('Y', a.out * -9 * a.side * e2)).multiply(Tm(-a.xl, -a.yb, 0));
  // 붙는 동안의 색종이는 겹침 검사에서 빠진다. 그래서 벽을 뚫고 나오는지는 여기서 따로 본다: 붙는 때마다 네 귀퉁이가 붙일 면의 바깥에 있는지 세고, 안쪽으로 들어간 색종이의 수를 돌려준다
  const through = () => acts.filter((a) => { const r = r4of(a.k.p), M0 = a.rest.clone().multiply(a.Fi).multiply(a.base), v = new THREE.Vector3();
    for (let i = 0; i < 10; i++) { const u = i / 10, M = liftM(a, a.lift * (1 - smooth(seg(u, 0, 0.45))), 1 - smooth(seg(u, 0.3, 0.72)), 1 - smooth(seg(u, 0.5, 1))).multiply(M0); for (const [x, y] of [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0] + r[2], r[1] + r[3]], [r[0], r[1] + r[3]]]) { const z = v.set(x, y, 0).applyMatrix4(M).z; if (a.out > 0 ? z < 0.5 : z > 0.1) return true; } } return false; });
  const boxes = [], papers = [], acts = [], fills = []; let colored = 0;
  const kidsOf = (whites) => { const names = whites.map((w) => w.name + '_');
    return S.pieces.filter((p) => !whites.includes(p) && !/_bend\d*$|_tab$|_tab_/.test(p.name) && names.some((n) => p.name.startsWith(n)))
      .map((p) => ({ p, parent: whites.filter((w) => p.name.startsWith(w.name + '_')).sort((a, b) => b.name.length - a.name.length)[0] })); };
  // 색종이 조각들에 붙는 시각을 정한다
  const plan = (kids, t0, motion, center) => { if (!kids.length) return t0; colored++;
    const area = (k) => { const r = r4of(k.p); return r[2] * r[3]; }, big = Math.max(...kids.map(area));
    const isRoof = (k) => /_roof_|_rf$|_rf_/.test(k.p.name), isBed = (k) => /_bed$/.test(k.p.name);
    const walls = kids.filter((k) => !isRoof(k)), roofBed = kids.filter((k) => isRoof(k) && isBed(k)), roofTiles = kids.filter((k) => isRoof(k) && !isBed(k));
    const T = (a, b) => a + (b - a) * rr();
    const W0 = t0, W1 = t0 + COLOR * (roofTiles.length ? 0.55 : 1.0);
    let order;
    // 둘레를 따라: 조각의 가운데가 건물 가운데에서 어느 쪽에 있는지(남쪽 0도, 동쪽 90도)로 차례를 정한다. 서쪽(-100도)과 그 맞은편에서 시작해 남쪽 벽이 왼쪽부터 오른쪽으로 붙는다
    const turnOf = (k) => { const r = r4of(k.p), v = new THREE.Vector3(r[0] + r[2] / 2, r[1] + r[3] / 2, 0).applyMatrix4(k.p.mesh.matrix), d = Math.atan2(v.x - center[0], v.z - center[1]) * 180 / Math.PI; return (((d + 100) % 180) + 180) % 180 / 180; };
    if (motion === 'around') walls.forEach((k) => (k.t = W0 + (W1 - W0 - 0.45 * PACE) * (0.94 * turnOf(k) + 0.06 * rr())));
    else if (motion === 'press') { order = walls.slice().sort((a, b) => area(b) - area(a)); order.forEach((k, i) => (k.t = W0 + (W1 - W0 - 0.45) * i / Math.max(1, order.length - 1))); }
    else if (motion === 'windows') { const L = walls.filter((k) => area(k) >= big * 0.25), Sm = walls.filter((k) => area(k) < big * 0.25);
      L.sort((a, b) => area(b) - area(a)).forEach((k, i) => (k.t = W0 + 0.18 * i)); const s0 = W0 + 0.18 * L.length + 0.2; Sm.forEach((k) => (k.t = T(s0, Math.max(s0 + 0.1, W1 - 0.3)))); }
    else { const ys = walls.map((k) => r4of(k.p)[1]), lo = Math.min(...ys), hi = Math.max(...ys) || 1;
      walls.forEach((k) => (k.key = 0.85 * (r4of(k.p)[1] - lo) / Math.max(1e-6, hi - lo) + 0.15 * rr())); walls.sort((a, b) => a.key - b.key).forEach((k, i) => (k.t = W0 + (W1 - W0 - 0.35) * i / Math.max(1, walls.length - 1))); }
    // 기와 조각도 그 건물의 붙이는 동작대로 붙는다.
    //   press 비탈 1면의 기와 조각이 한꺼번에 놓였다가 눌려 붙고 비탈마다 차례로 / windows 기와 조각이 흩어진 차례로 하나씩 / stack 처마부터 용마루 쪽으로 줄마다
    // 기와 바탕 색종이도 동작대로 붙는다. 아래부터 쌓아 붙이기의 바탕은 0.08초 간격이되, 바탕이 많은 건물(평면 상자의 네모 부분마다 1장)도 기와가 붙기 시작하는 R0 + 0.35초 전에
    //   다 붙게 간격을 0.3초 ÷ (장수 − 1)까지 줄인다(줄이지 않으면 바탕이 5장을 넘는 건물에서 바탕이 기와보다 늦게 붙고 색이 다 붙는 때가 늦어진다)
    if (roofTiles.length || roofBed.length) { const R0 = W1 - 0.2, R1 = t0 + COLOR; roofBed.forEach((k, i) => (k.t = motion === 'press' ? R0 : motion === 'windows' ? R0 + 0.3 * rr() : R0 + Math.min(0.08, 0.3 / Math.max(1, roofBed.length - 1)) * i));
      const ys = roofTiles.map((k) => r4of(k.p)[1]), lo = Math.min(...ys), hi = Math.max(...ys) || 1, Ra = R0 + 0.35, span = R1 - R0 - 0.7;
      if (motion === 'around') roofTiles.forEach((k) => (k.t = R0 + (R1 - R0 - 0.45 * PACE) * (0.94 * turnOf(k) + 0.06 * rr())));
      else if (motion === 'press') { const keys = shuffle([...new Set(roofTiles.map((k) => k.p.name.split('_t_')[0]))]);
        roofTiles.forEach((k) => (k.t = Ra + span * keys.indexOf(k.p.name.split('_t_')[0]) / Math.max(1, keys.length) + 0.03 * rr())); }
      else if (motion === 'windows') roofTiles.forEach((k) => (k.t = Ra + span * rr()));
      else roofTiles.forEach((k) => (k.t = Ra + span * (0.8 * (r4of(k.p)[1] - lo) / Math.max(1e-6, hi - lo) + 0.2 * rr()))); }
    // 붙은 뒤 돌아가 있는 각도: 작은 조각 1.4도, 큰 조각 0.45도. 아래부터 쌓아 붙이는 큰 조각은 0.12도(이웃 조각과 0.44mm 떨어져 있어 더 돌리면 겹친다 — 참고 문서 「장치」)
    // 조각이 붙기 시작하는 때는 색이 들어가는 시간(COLOR) 안에 다 붙도록 당긴다(큰 벽 조각이 많은 건물에서 0.18초 간격으로 놓다 보면 끝을 넘는다. cut.js가 컷 길이를 COLOR로 셈한다)
    // 위에 겹쳐 붙는 색종이(간판 글자, 창)는 그 밑의 색종이(간판 바탕, 벽)가 다 붙은 뒤에 붙는다. 흩어진 차례로 정하다 보면 글자가 먼저 붙고 바탕이 그 위를 덮으며 나중에 붙는 일이 생겼다.
    //   차례가 뒤집힌 것만 뒤로 옮기고, 그래서 정해진 시간을 넘으면 뒤로 옮긴 것이 있는 건물의 시각을 같은 비로 당긴다
    const durOf = (k) => (area(k) < big * 0.25 ? 0.3 : 0.45) * PACE, zOf = (k) => Math.abs(new THREE.Vector3().setFromMatrixPosition(k.parent.mesh.matrix.clone().invert().multiply(k.p.mesh.matrix)).z);
    { const byParent = new Map(); for (const k of kids) { k.z = zOf(k); k.r = r4of(k.p); if (!byParent.has(k.parent)) byParent.set(k.parent, []); byParent.get(k.parent).push(k); } let moved = false;
      for (const L of byParent.values()) { L.sort((a, b) => a.z - b.z); for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const A = L[j], B = L[i]; if (B.z - A.z < 0.1 || B.t >= A.t) continue; const ov = Math.max(0, Math.min(A.r[0] + A.r[2], B.r[0] + B.r[2]) - Math.max(A.r[0], B.r[0])) * Math.max(0, Math.min(A.r[1] + A.r[3], B.r[1] + B.r[3]) - Math.max(A.r[1], B.r[1])); if (ov > 0.5 * B.r[2] * B.r[3]) {   // 절반 넘게 얹힌 것만 본다(기와처럼 가장자리만 겹치는 조각은 흩어진 차례 그대로 둔다)
           B.t = A.t + durOf(A) + 0.12 * rr2(); moved = true; } } }
      if (moved) { const e = Math.max(...kids.map((k) => k.t + durOf(k))), lim = t0 + COLOR; if (e > lim) { const q = (COLOR - 0.45 * PACE) / Math.max(1e-6, Math.max(...kids.map((k) => k.t)) - t0); for (const k of kids) k.t = t0 + (k.t - t0) * Math.min(1, q); } } }
    let end = t0; for (const k of kids) { const small = area(k) < big * 0.25, dur = (small ? 0.3 : 0.45) * PACE; k.t = Math.min(k.t, t0 + COLOR - dur); acts.push({ k, t0: k.t, dur, skew: motion === 'stack' ? 0.12 : small ? 1.4 : 0.45, lift: small ? 3 : 5 }); end = Math.max(end, k.t + dur); }
    return end; };
  const api = {
    box(B, o = {}) { const whites = B.pieces().filter((p) => !B.pieces().some((w) => w !== p && p.name.startsWith(w.name + '_')));
      boxes.push({ B, at: o.at ?? 0, whites, motion: need(o.motion), hide: !!o.hide, all: () => S.pieces.filter((p) => p.name.startsWith(B.name + '_')) }); return api; },
    paper(L, name, o = {}) { const card = S.pieces.find((p) => p.name === name); papers.push({ L, card, at: o.at ?? 0, motion: need(o.motion), hide: !!o.hide, all: () => S.pieces.filter((p) => p.name === name || p.name.startsWith(name + '_')) }); return api; },
    // 조각으로 채우기: 바닥에 눕혀 놓은 색종이 조각들이 고르지 않은 차례와 간격으로 한 장씩 위에서 놓인다. span(초) 안에 모두 놓이게 간격을 줄인다. 조각은 돌리지 않는다(바닥 조각 사이가 0.8mm여서 돌리면 이웃과 겹친다)
    fill(ps, o = {}) { const n = ps.length; if (!n) return api; const span = o.span ?? 1.2, k = Math.min(1, span / (n * 0.08)); let tt = o.at ?? 0;
      ps.map((p) => ({ p, r: rr() })).sort((a, b) => a.r - b.r).forEach((q) => { fills.push({ p: q.p, t0: tt, base: q.p.mesh.matrix.clone() }); tt += (0.04 + rr() * 0.08) * k; }); return api; },
    capture() {
      for (const b of boxes) b.B.pose({ sink: 0, t: 0 });
      for (const p of papers) p.L.set(90);
      for (const b of boxes) b.end = plan(kidsOf(b.whites), b.at + RISE + GAP, b.motion, b.B.center);
      for (const p of papers) p.end = plan(kidsOf([p.card]), p.at + STAND + GAP, p.motion);
      for (const a of acts) { const F = a.k.parent.mesh.matrix.clone(), r = r4of(a.k.p), side = rr() < 0.5 ? 1 : -1, big = Math.max(r[2], r[3]), lim = big > 60 || /_(bd|fn|wl|p)\d+$|_cap$|_v\d+_bed$/.test(a.k.p.name) ? Math.asin(Math.min(1, 2 * (a.skew < 0.2 ? 0.06 : 0.2) / big)) * 180 / Math.PI : 90,
        // 긴 조각은 조금만 돌아가도 끝이 크게 옮겨져 이웃 조각과 겹친다. 60mm가 넘는 조각과 가는 띠는 끝이 옮겨지는 거리(0.2mm, 아래부터 쌓는 조각은 0.06mm)로 각도를 줄인다
        rz = (rr() - 0.5) * 2 * Math.min(a.skew, lim);
        // out: 색종이가 붙는 쪽. 앞면(+z)에 붙으면 1, 뒷면(−z)에 붙으면 −1이다. 평면 상자(pbox)의 벽은 바깥쪽이 뒷면이다. 늘 +z에서 들어오게 두면 색종이가 건물 안쪽에서 벽을 뚫고 나온다
        const Fi0 = F.clone().invert(), zRel = new THREE.Vector3().setFromMatrixPosition(Fi0.clone().multiply(a.k.p.mesh.matrix)).z, out = zRel < 0 ? -1 : 1;
        Object.assign(a, { out, F, Fi: F.clone().invert(), base: a.k.p.mesh.matrix.clone(), xl: side > 0 ? r[0] : r[0] + r[2], yb: r[1], side,
          rest: Tm(r[0] + r[2] / 2, r[1] + r[3] / 2, 0).multiply(Rr('Z', rz)).multiply(Tm(-r[0] - r[2] / 2, -r[1] - r[3] / 2, 0)) }); }
      return api; },
    // 색종이가 붙는 구간[초]: 처음 붙기 시작하는 때, 큰 조각(벽)이 다 붙는 때, 마지막 조각이 붙는 때
    span() { if (!acts.length) return []; const L = acts.filter((a) => a.lift > 3), S1 = L.length ? L : acts; return [Math.min(...acts.map((a) => a.t0)), Math.max(...S1.map((a) => a.t0 + a.dur)), api.end()].map((v) => +v.toFixed(2)); },
    through() { return through().map((a) => a.k.p.name); },
    end() { return Math.max(0, ...acts.map((a) => a.t0 + a.dur)); },
    // 건물 1채(A.box에 준 B, A.paper에 준 L)의 색이 다 붙는 때. capture 뒤에 부른다. 이름표가 그 건물과 함께 나타나게 cut.js가 쓴다
    endOf(o) { const e = [...boxes, ...papers].find((x) => x.B === o || x.L === o); return e ? e.end : null; },
    stats() { return { buildings: boxes.length + papers.length, colored, acts: acts.length, fills: fills.length }; },
    update(t) {
      for (const b of boxes) b.B.pose({ sink: 1 - smooth(seg(t, b.at, b.at + RISE)), t: 0 });
      for (const p of papers) p.L.set(90 * smooth(seg(t, p.at, p.at + STAND)));
      let on = 0;
      for (const a of acts) { const u = seg(t, a.t0, a.t0 + a.dur), p = a.k.p;
        if (u <= 0) { p.mesh.visible = false; p.nocheck = true; continue; }
        p.mesh.visible = true; p.nocheck = u < 1; if (u >= 1) on++;
        const d = a.lift * (1 - smooth(seg(u, 0, 0.45))), e1 = 1 - smooth(seg(u, 0.3, 0.72)), e2 = 1 - smooth(seg(u, 0.5, 1));
        const Lm = liftM(a, d, e1, e2);
        p.mesh.matrix.copy(a.F.clone().multiply(Lm).multiply(a.rest).multiply(a.Fi).multiply(a.base)); }
      for (const q of fills) { const u = seg(t, q.t0, q.t0 + 0.3 * PACE); if (u <= 0) { q.p.mesh.visible = false; q.p.nocheck = true; continue; }
        q.p.mesh.visible = true; q.p.nocheck = u < 1; q.p.mesh.matrix.copy(Tm(0, 4 * (1 - smooth(u)), 0).multiply(q.base)); }
      // hide: 앞 건물이 없어진 뒤 그 터에 서는 건물은 나타나기 전까지 모든 조각을 감춘다(누운 종이와 칼집 밑의 윗면이 앞 건물과 겹치지 않게)
      for (const e of [...boxes, ...papers]) if (e.hide && t < e.at) for (const p of e.all()) { p.mesh.visible = false; p.nocheck = true; }
      for (const e of papers) if (e.hide && t >= e.at) for (const p of e.all()) if (!acts.some((x) => x.k.p === p)) { p.mesh.visible = true; p.nocheck = false; }
      return `${on}/${acts.length}`; } };
  return api;
}
