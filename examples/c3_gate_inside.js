// 장치 묶음 표본 — 문 안쪽이 차례로 열린다(9초) 만들고 같은 날 둘째 회차에서 고침(첫 판은 prev/c3_gate_inside_r1.js)
// 묶은 장치 2가지: 나란한 종이 여러 장 함께 일으키기(바깥 담과 문, 안쪽 문, 뒤 건물과 낮은 담) → 차례로 넘어가는 덮개(마당 바닥의 덮개 3장).
// 실제 장소가 아닌 시험 화면이다. 실제 문이나 권역을 옮기지 않았고 글자는 없다. 묶음이 어떻게 보이는지를 보려고 만들었다.
//
// ① 나란한 종이 3장(devices/m07_parallel.js의 짜임을 왼쪽으로 뒤집었다): 종이마다 왼쪽 옆으로 팔을 내고, 카드 앞 가장자리 왼쪽의 띠 끝 가로 막대에서
//    잇는 조각(흰 종이 막대) 3개가 저마다 다른 줄(x −103, −106.5, −110)로 팔에 간다. 막대마다 팔에 붙는 높이를 계산해 3장이 같은 띠 길이에서
//    일어나기 시작해 같은 띠 길이에서 다 일어난다(상태 값 a, angles). 바깥 담(z 44)은 혼자 눕고, 안쪽 문(z −45)은 뒤 건물(z −57) 위에 포개져 눕는다(층 1과 0).
// ② 차례로 넘어가는 덮개 3장(devices/m04_flap.js의 덮개를 길을 따라 앞뒤로 3장 놓았다): ①이 멈춘 뒤, 바깥 담과 안쪽 문 사이의 마당에서 길을 덮은 덮개가
//    앞의 것부터 1장씩 오른쪽으로 넘어가 그 밑의 길(밝은회분홍 색종이와 밝은회색 가운데 줄)이 드러난다. 길은 흰 종이 1장으로 이어져 있다.
//    덮개마다 카드 오른쪽 가장자리에 띠 1개와 막대 1개가 있다. 덮개의 귀(폭 3mm)와 띠와 막대는 덮개 사이 4mm를 지난다.
//    덮개마다 접힌 선 왼쪽에 카드에 붙인 부분(두께 1.85mm로 접힌 선 높이 2mm까지 받친다)과 접힌 선이 있다. 덮개는 0도에서 이 부분과 길을 덮고, 오른쪽으로 넘어간다.
//    m09는 덮개를 옆으로 늘어놓고 앞으로 넘겼다. 여기서는 길을 따라 앞뒤로 놓아서, 앞으로 넘기면 앞 덮개가 드러난 길을 다시 덮는다. 그래서 옆으로 넘겼다.
// 한 컷의 정보: 그 권역의 짜임(문을 지나 안쪽 문까지 이어지는 길). 연도나 이름은 없다.
//
// 둘째 회차에서 바꾼 것: 종이 폭 140 → 200mm(카드 가로 236mm에 맞춰 화면 가로의 70% 이상), 종이 높이(31, 38, 46 → 25, 32, 34), 덮개 사이 8 → 4mm,
//   길을 덮개마다 따로 놓던 것 → 흰 종이 1장, 덮개에 카드에 붙인 부분을 더함, 귀가 접힌 선에서 떨어진 거리 8 → 3mm(띠가 카드 밖으로 나오는 길이 30 → 20mm),
//   띠가 처음부터 카드 밖에 나와 있는 길이 14 → 3mm(덮개), 22 → 6mm(나란한 종이), 맨 앞 종이의 막대가 붙는 높이 10 → 7mm(왼쪽 변 높이 14mm 안에 팔이 들게).
//
// 값(값 파일에 없는 것)
//   카드 236 × 190mm. 나란한 종이의 접힌 선 z 44, −45, −57, 왼쪽 끝 x −100, 폭 200. 종이 3장의 윤곽(높이 25, 32, 34)과 색종이의 자리. 색은 PAL의 색만 쓴다.
//   막대가 붙는 높이: 맨 앞 종이 7mm, 막대 30mm. 나머지 2장은 build에서 계산한다. 막대 줄 간격 3.5mm, 받침 폭 3mm.
//   덮개: 접힌 선 x 21.2, 앞 덮개의 앞 끝 z 18, 길이(z) 14, 폭(x) 34, 덮개 사이 4. 귀(폭 3, y 3～10), 막대 30, 받침 위 점 2.8, 넘어가는 끝 각도 174도(m04는 178도).
//   길: x −12.6～12.8, z −36～18. 덮개의 카드에 붙인 부분: x 13.2～21.15, 두께 1.85.
//   시각: 나란한 종이의 띠 0.5～2.6초, 덮개 k의 띠 3.0+1.3k～4.1+1.3k초, 가까운 화면 7.2초부터. 카메라 2개의 값.
import { V, Z, hinge, flat, rect, smooth, seg, rad } from '/engine/pm.js';
import { makeLayers, PAL, reach, at as atM, mirror } from '/engine/layers.js';

const { WHITE, SKY, BRICK, OCHRE, TEAL, BLUE, INK, SAND } = PAL; // 색종이 색: 12 탁한갈색, 14 밝은황갈색, 7 청록, 20 밝은회색, 21 검정, 16 밝은회분홍(금속이 아닌 곳)
// ① 나란한 종이
const N = 3, X0 = -100, W = 200, LAYH = 1.9, PIN = 2.8, A0 = 7, ROD0 = 30, ARM = 5;
const ZH = [44, -45, -57], LVL = [0, 1, 0], LANE = [-103, -106.5, -110];
// 왼쪽 변(x = X0, 위에서 아래로 내려오는 변)에 팔을 끼운다: 높이 a～a+ARM, 왼쪽 끝 xe
const withArmL = (pts, a, xe) => { const n = pts.length, i = pts.findIndex(([x, y]) => Math.abs(x - X0) < 1e-6 && Math.abs(y) < 1e-6), out = [...pts];
  out.splice(i === 0 ? n : i, 0, [X0, a + ARM], [xe, a + ARM], [xe, a], [X0, a]); return out; };
// ② 덮개
const NF = 3, HX = 21.2, FW = 34, FL = 14, FG = 4, ZF0 = 18, END = 174, FA = 3, EAR = 3, FROD = 30; // END: 귀 끝이 x로 가장 멀리 가는 각도(약 175.7도)보다 작아야 막대 길이가 맞는 각도가 1개다. 176으로 찍은 판은 173.1도에서 멈췄다
export default {
  title: '장치 묶음 — 문 안쪽이 차례로 열린다(시험 화면)', duration: 9,
  stage: { W: 236, D: 190, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330] },
  cameras: [
    { fov: 8.55, az: 3, el: 34, dist: 1100, target: [12, 8, 2] },   // 카드 전체 화면
    { fov: 22, az: 6, el: 44, dist: 300, target: [4, 6, -10] },    // 가까운 화면: 드러난 길과 안쪽 문
  ],
  shotAt: (t) => (t >= 7.2 ? 1 : 0),
  build(S) {
    const LY = makeLayers(S, { bend: { n: 4 } }); // 꺾인 띠 6장(엔진 기본)이면 층 1에 높여 누운 안쪽 문(layer1)이 0～23번 프레임에서 다섯째 띠와 겹쳤다. m11과 같이 4장으로 한다
    // ---------------- ① 나란한 종이 3장
    const M = (k, th) => { const c = Math.cos(rad(th)); return hinge(V(0, 0.65 + LVL[k] * LAYH * c * c, ZH[k]), V(0, 0, -1), th); };
    const P = (k, a) => (th) => atM(M(k, th), [LANE[k], a + ARM / 2, 0.75]);
    const d0 = (k, a, z) => P(k, a)(0).distanceTo(V(LANE[k], PIN, z)), d1 = (k, a, z) => P(k, a)(90).distanceTo(V(LANE[k], PIN, z));
    const zOf = (Q, len) => Q.z + Math.sqrt(len * len - (PIN - Q.y) ** 2);
    const Z0 = zOf(P(0, A0)(0), ROD0), Z1 = zOf(P(0, A0)(90), ROD0), TRAVEL = Z1 - Z0; // 맨 앞 종이의 막대가 띠 끝의 처음과 끝 자리를 정한다
    const A = [A0], LEN = [ROD0];
    for (let k = 1; k < N; k++) { let lo = 2, hi = 40; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (d0(k, m, Z0) - d1(k, m, Z1) > 0) hi = m; else lo = m; } A.push((lo + hi) / 2); LEN.push(d0(k, A[k], Z0)); }
    const outl = [
      mirror([[100, 0], [100, 14], [14, 14], [14, 19], [17, 19], [2, 25]]),   // 바깥 담과 문
      mirror([[100, 0], [100, 18], [18, 18], [18, 25], [21, 25], [2, 32]]),   // 안쪽 문과 담
      mirror([[100, 0], [100, 12], [42, 12], [42, 24], [46, 24], [2, 34]]),   // 뒤 건물과 낮은 담
    ];
    const Ls = outl.map((o, k) => { const L = LY.white(`layer${k}`, withArmL(o, A[k], LANE[k] - 1.5)); LY.tab(`layer${k}_tab`, [0, ZH[k]], V(0, 0, -1), X0 + 2, W - 4); return L; });
    // 바깥 담과 문
    LY.stick(Ls[0], 'base', rect(196, 2.6, -98, 0.9), BLUE);
    LY.stick(Ls[0], 'wallL', rect(83, 7.6, -98, 3.9), BRICK); LY.stick(Ls[0], 'wallR', rect(83, 7.6, 15, 3.9), BRICK);
    LY.stick(Ls[0], 'copeL', rect(83, 1.7, -98, 11.8), INK); LY.stick(Ls[0], 'copeR', rect(83, 1.7, 15, 11.8), INK);
    LY.stick(Ls[0], 'gate', rect(25.4, 13.8, -12.7, 3.9), BRICK); LY.stick(Ls[0], 'door', rect(8, 9, -4, 4.2), INK, { ply: 2 });
    LY.stick(Ls[0], 'roof', [[-15.2, 19.5], [15.2, 19.5], [1.8, 24.0], [-1.8, 24.0]], INK);
    // 안쪽 문과 담
    LY.stick(Ls[1], 'base', rect(196, 2.6, -98, 0.9), BLUE);
    LY.stick(Ls[1], 'wallL', rect(78.6, 11.2, -98, 3.9), BRICK); LY.stick(Ls[1], 'wallR', rect(78.6, 11.2, 19.4, 3.9), BRICK);
    LY.stick(Ls[1], 'copeL', rect(78.6, 1.7, -98, 15.5), INK); LY.stick(Ls[1], 'copeR', rect(78.6, 1.7, 19.4, 15.5), INK);
    LY.stick(Ls[1], 'gate', rect(34, 19.4, -17, 3.9), BRICK); LY.stick(Ls[1], 'door', rect(10, 11, -5, 4.2), INK, { ply: 2 });
    LY.stick(Ls[1], 'roof', [[-19.2, 25.5], [19.2, 25.5], [1.8, 30.9], [-1.8, 30.9]], INK);
    // 뒤 건물과 낮은 담
    LY.stick(Ls[2], 'base', rect(196, 2.6, -98, 0.9), BLUE);
    LY.stick(Ls[2], 'wallL', rect(54.6, 5.6, -98, 3.9), BRICK); LY.stick(Ls[2], 'wallR', rect(54.6, 5.6, 43.4, 3.9), BRICK);
    LY.stick(Ls[2], 'copeL', rect(54.6, 1.6, -98, 9.9), INK); LY.stick(Ls[2], 'copeR', rect(54.6, 1.6, 43.4, 9.9), INK);
    LY.stick(Ls[2], 'hall', rect(81, 19.4, -40.5, 3.9), OCHRE);
    [-20, 0, 20].forEach((cx, i) => LY.stick(Ls[2], `door${i}`, rect(8, 10, cx - 4, 4.2), INK, { ply: 2 }));
    LY.stick(Ls[2], 'roof', [[-41.8, 24.6], [41.8, 24.6], [1.8, 33.0], [-1.8, 33.0]], INK);
    const bar = S.piece({ name: 'bar', pts: rect(13, 8), t: 0.6, color: WHITE });
    const blk = LANE.map((x, k) => S.piece({ name: `pin${k}`, pts: rect(3, 4), t: 2.0, color: WHITE }));
    const rods = LEN.map((len, k) => LY.rod(`rod${k}`, len, 2.4));
    const st = S.strip({ name: 'strip_layers', edge: 'front', at: -106.5, len: S.D / 2 - Z0 - 4.05, rest: 6, width: 8, color: WHITE, ink: BRICK });

    // ---------------- ② 길(흰 종이 1장)과 덮개 3장
    const ZB = ZF0 - NF * (FL + FG); // 길의 뒤 끝(맨 뒤 덮개의 귀가 지나는 틈까지)
    const path = LY.white('path', rect(25.4, ZF0 - ZB));
    LY.stick(path, 'stone', rect(20.4, ZF0 - ZB - 5, 2.5, 2.5), SAND); LY.stick(path, 'line', rect(7, ZF0 - ZB - 9, 9.2, 4.5), BLUE, { ply: 2 });
    path.set(flat(-12.6, 0.05, ZF0));
    const creaseArt = (x, ww, hh) => { x.fillStyle = LY.o.crease[0]; x.fillRect(ww - 1.3, 0, 0.45, hh); };
    const F = [];
    for (let k = 0; k < NF; k++) {
      const zf = ZF0 - k * (FL + FG);
      // 카드에 붙인 부분: 접힌 선(x = HX) 왼쪽, 덮개가 0도에서 덮는 쪽. 두께 1.85로 접힌 선 높이(2mm) 밑을 받친다
      S.piece({ name: `flap_tab${k}`, pts: rect(7.95, FL - 1), t: 1.85, color: LY.o.tab, side: LY.o.edge, art: creaseArt }).set(flat(HX - 8, 0.05, zf - 0.5));
      // 덮개: 로컬 x가 접힌 선(z가 줄어드는 쪽), 로컬 y가 접힌 선에서 덮개 끝(누웠을 때 −x). 귀는 x FL～FL+EAR, y FA～FA+7
      const f = LY.white(`flap${k}`, [[0, 0], [FL, 0], [FL, FA], [FL + EAR, FA], [FL + EAR, FA + 7], [FL, FA + 7], [FL, FW], [0, FW]]);
      LY.stick(f, 'grass', rect(FL - 5, FW - 5, 2.5, 2.5), TEAL);
      const Mf = (th) => hinge(V(HX, 2.0, zf), V(-1, 0, 0), th), Pf = (th) => atM(Mf(th), [FL + EAR / 2, FA + 7, 0.75]); // 귀의 접힌 선에서 먼 쪽 끝
      const ZR = zf - FL - EAR / 2, xOf = (Q) => Q.x + Math.sqrt(FROD * FROD - (PIN - Q.y) ** 2), XA = xOf(Pf(0)), XB = xOf(Pf(END));
      F.push({ k, f, Mf, Pf, ZR, XA, XB, blk: S.piece({ name: `flap_pin${k}`, pts: rect(5, 3), t: 2.0, color: WHITE }), rd: LY.rod(`flap_rod${k}`, FROD, 2.4),
        st: S.strip({ name: `flap_strip${k}`, edge: 'right', at: ZR, len: S.W / 2 - XA + 3, rest: 3, width: 3, color: WHITE, ink: BRICK }) });
    }

    return (t) => {
      // ① 나란한 종이 3장
      const p = TRAVEL * smooth(seg(t, 0.5, 2.6)), zc = Z0 + p;
      st.set(p); bar.set(flat(-113, 0.05, zc + 4));
      const ang = [], err = [];
      for (let k = 0; k < N; k++) {
        const C = V(LANE[k], PIN, zc), th = reach(P(k, A[k]), C, LEN[k]);
        Ls[k].set(M(k, th)); blk[k].set(flat(LANE[k] - 1.5, 0.7, zc + 2));
        err.push(+(rods[k].place(C, P(k, A[k])(th), V(-1, 0, 0)) - LEN[k]).toFixed(4)); ang.push(+th.toFixed(2));
      }
      // ② 덮개 3장: 앞 덮개부터 1장씩
      const fa = [], ferr = [];
      for (const q of F) {
        const pl = (q.XB - q.XA) * smooth(seg(t, 3.0 + q.k * 1.3, 4.1 + q.k * 1.3)), xc = q.XA + pl, C = V(xc, PIN, q.ZR);
        q.st.set(pl); q.blk.set(flat(xc - 2.5, 0.7, q.ZR + 1.5));
        const th = reach(q.Pf, C, FROD, 0, END); q.f.set(q.Mf(th));
        ferr.push(+(q.rd.place(C, q.Pf(th), Z) - FROD).toFixed(4)); fa.push(+th.toFixed(1));
      }
      return { pull: +p.toFixed(2), angles: ang, rodErr: err, a: A.map((v) => +v.toFixed(2)), rodLen: LEN.map((v) => +v.toFixed(2)), flaps: fa, flapRodErr: ferr };
    };
  },
};
