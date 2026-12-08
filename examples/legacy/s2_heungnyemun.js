// 새 컷의 본보기로 쓰지 않는다. 건물만 담은 컷은 s3_heungnyemun_buildings.js, 연도만 담은 컷은 s4_year.js다.
// 건물을 붙여 일으키는 법, 오린 글자를 받침 판에 붙이는 법, 덮개를 넘기는 법을 찾아볼 때만 연다.
// 2단계 화면 표본 — 흥례문과 그 둘레 1컷(10초) 건물을 더하고 글자를 오린 조각으로 바꾼 판.
//
// (아래 R, W의 파일은 이 컷을 만들 때의 자료 폴더에 있던 것이고 이 저장소에는 없다)
// R = <제작 폴더>/<자료 폴더>/heungnyemun_report/report_text.txt (보고서 글자 인식본. 글자가 깨진 곳이 있다)
// W = <제작 폴더>/<자료 폴더>/<원고 파일>(이 컷을 쓴 영상 원고)
//
// 화면에 넣은 글자와 가져온 곳
//   「경복궁 흥례문」(제목)   <제작 폴더>/<자료 폴더>/assembly_txt/국회_15대_문화체육공보위_19970306_상임위_위제1차_17472.txt 738행 「우선 경복궁 흥례문 복원 기공식이」
//   「흥례문」(이름표, 그림)  W 17행, 34행
//   「조선총독부 청사」(그림)  W 17행, 34행
//   1995                     W 34행 「1995년부터 철거해」
//   2001                     R 3665～3669행(끝 문장 「2001년에 중건되었다」), 3131행(낙성식)
// 넣은 건물과 배치의 근거
//   흥례문                   R 1294행. 파일의 글자는 「중충, 정연 3간,측면 2간, 다포양식(외5포 내7포), 1고주5량가. 우진각지팡」. 읽은 뜻: 2층, 정면 3칸, 우진각지붕
//   남행각 2채, 동행각, 서행각  R 3649행 「흥 해문, 홍려l문 동,서,남행각, 유화문, 기멸청.영제교,이구 01 Om) 복원.」, 631행 「좌행각 남측 정면」, 636행, 642행, 647행(사진 제목).
//                            문 좌우에 행각이 이어진 모습: <제작 폴더>/<자료 폴더>/assets_real/07_heungnyemun_now.jpg
//   어구와 영제교, 근정문      R 3666행 「홍례푼은 광효딴을 통과썩 근정전a로 향하는 첫 변쩌 궐문으로 이 용융 들어서연 어구흉 가로정러 영제교가 놓여 있고」, 3667행 「영제교 너어로 근정문이 바라보얀다 흉해문 권역의 건을틀과 구조융들응 초선총독부칭사 건립을 워헤 일체에 의해」, 3700행 「풍성 셔쪽문을 영추푼(따!秋l’'J) , 근정문 앞톨다리를 영제교(永혐橋)라정함」
//                            읽은 뜻: 흥례문 안쪽에 어구가 있고 그 위에 영제교가 있으며, 영제교 북쪽에 근정문이 있다
//   마당의 남쪽에 「흥례문」, 북쪽에 「근정문」 글자가 있고 마당의 네 변이 건물로 둘러싸인 배치: <제작 폴더>/<자료 폴더>/assets_real/12_vworld_gyeongbokgung_labeled_map.jpg (흥례문～근정문 구역을 원래 크기로 잘라 보았다)
//   그 그림에서 근정문 좌우에도 건물이 이어져 있으나 이 컷에는 넣지 않았다(마당의 북쪽 변은 근정문만 있다).
//   미확인: 건물의 치수와 비례, 행각의 칸 수, 근정문의 층수와 지붕(R 2590행은 글자가 깨져 읽지 못했다. 1층 상자에 경사 지붕으로 줄였다).
//   넣지 않은 것: 유화문과 기별청. R 652행 「흥려|문 서행각 유화문 연결부」. 위 그림에는 「유화문」 글자가 마당 서쪽 변의 북쪽 끝 가까이에 있다. 기별청이 놓인 곳은 확인하지 않았다.
//   줄인 것: 행각은 문 옆면에 바로 붙였으나 앞면을 문 앞면보다 10mm 뒤에 두었다. 동·서행각은 높이를 남행각보다 2mm 낮췄다(지붕 판이 겹치지 않게).
//
// 차례: 납작한 판 0.5초 → 띠 A: 흥례문(1층, 2층, 경사 지붕) → 행각 4채와 근정문 → 제목, 이름표, 나무 2, 사람 2
//       → 연도 바퀴 1995 → 2001 → 띠 B: 덮개 「조선총독부 청사」 → 「흥례문」 → 멈춘 화면
import { V, hinge, flat, rect, circle, smooth, seg, rad, THREE } from '/engine/pm.js';
import { makeBox, makeHip } from '/engine/kit.js';

const CREAM = '#e9e1cf', PAPER = '#f6f2e8', RED = '#c44a34', SLATE = '#2e3942', GREEN = '#4c8b62', OCHRE = '#e0ad3a';
const arc = (cx, cy, r, a0, a1, n = 28) => { const p = []; for (let i = 0; i <= n; i++) { const a = rad(a0 + (a1 - a0) * i / n); p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; };
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

function drawGate(x, w, h) {
  const cx = w / 2, g = h - 6;
  x.fillStyle = SLATE; x.fillRect(8, g, w - 16, 1.4);
  x.fillStyle = PAPER; x.fillRect(cx - 32, g - 3.5, 64, 3.5); x.fillStyle = SLATE; x.fillRect(cx - 32, g - 4.2, 64, 0.9);
  x.fillStyle = RED; x.fillRect(cx - 27, g - 19, 54, 15.5);
  x.fillStyle = SLATE; for (const dx of [-17.5, 0, 17.5]) x.fillRect(cx + dx - 6.5, g - 15.5, 13, 12);
  const roof = (y, half, top, th) => { x.beginPath(); x.moveTo(cx - half, y); x.lineTo(cx + half, y); x.lineTo(cx + top, y - th); x.lineTo(cx - top, y - th); x.closePath(); x.fill(); };
  x.fillStyle = SLATE; roof(g - 19, 37, 26, 7);
  x.fillStyle = RED; x.fillRect(cx - 18, g - 33, 36, 7);
  x.fillStyle = SLATE; roof(g - 33, 29, 14, 9);
}
function drawOffice(x, w, h, font) {
  const cx = w / 2, g = h - 17;
  x.fillStyle = SLATE; x.fillRect(8, g, w - 16, 1.4);
  x.fillStyle = PAPER; x.fillRect(cx - 34, g - 18, 68, 18); x.fillRect(cx - 12, g - 22, 24, 4); x.fillRect(cx - 7, g - 28, 14, 6);
  x.fillStyle = SLATE; x.beginPath(); x.arc(cx, g - 28, 7, Math.PI, 0); x.fill(); x.fillRect(cx - 0.8, g - 38.5, 1.6, 4);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) { if (k === 4) continue; x.fillRect(cx - 31.5 + k * 7.2, g - 15 + r * 7, 4, 4.6); }
  x.fillRect(cx - 4, g - 15, 8, 15);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `800 10px ${font}`; x.fillText('조선총독부 청사', cx, h - 4.5);
}

export default {
  title: '흥례문과 그 둘레 — 2단계 화면 표본', duration: 10,
  stage: { W: 340, D: 240, boardColor: CREAM, tableColor: SLATE, key: 2.4, hemi: 1.7, fill: 0.5 },
  cameras: [{ fov: 22, az: 10, el: 38, dist: 760, target: [22, 12, 16] }],
  build(S) {
    const F = S.font, OL = [SLATE, 0.9];
    const wallArt = (doors) => (x, w, h) => {
      x.fillStyle = OCHRE; x.fillRect(0, 0, w, 2.2);
      x.fillStyle = PAPER; x.fillRect(0, h - 2.8, w, 2.8);
      x.fillStyle = SLATE; for (const d of doors) x.fillRect(w / 2 + d[0] - d[1] / 2, h - 2.8 - d[2], d[1], d[2]);
    };
    const posts = (n, step) => Array.from({ length: n }, (_, k) => [(k - (n - 1) / 2) * step, 3, 7]);
    const col = { wall: RED, inner: PAPER, roof: SLATE };
    // ---- 흥례문: 1층 상자 위에 2층 상자, 그 위에 경사 지붕. 옆 벽은 지붕 밑에 매달았다(옆에 행각이 붙는다)
    const g1 = makeBox(S, { name: 'gate1', cx: 0, zf: 40, W: 70, Dp: 30, H: 24, e: 7, tr: 2.2, colors: col, outline: OL, sides: { L: 'hang', R: 'hang' },
      art: { front: wallArt([[-22, 16, 16], [0, 16, 16], [22, 16, 16]]), side: wallArt([]) } });
    const g2 = makeBox(S, { name: 'gate2', cx: 0, zf: 34, W: 46, Dp: 18, H: 12, e: 6, tr: 2.2, colors: col, outline: OL, sides: { L: 'hang', R: 'hang' },
      art: { front: wallArt([[-15, 9, 5.5], [0, 9, 5.5], [15, 9, 5.5]]), side: wallArt([]) } });
    const gh = makeHip(S, { name: 'gate_hip', cx: 0, W: 58, D: 31.2, beta: 28, color: SLATE });
    // ---- 남행각 2채(문 좌우), 동행각, 서행각
    const wingS = (name, cx, ri) => makeBox(S, { name, cx, zf: 30, W: 95.5, Dp: 14, H: 13, e: 3, colors: col, outline: OL, sides: { L: null, R: null }, back: false, roofInset: ri,
      art: { front: wallArt(posts(8, 12)) } });
    const wSW = wingS('wing_south_w', -84.75, { L: 3, R: 8.5 }), wSE = wingS('wing_south_e', 84.75, { L: 8.5, R: 3 });
    const wingEW = (name, cx, trim) => makeBox(S, { name, cx, zf: 30, W: 14, Dp: 92, H: 11, e: 3, colors: col, outline: OL, back: false, trim,
      art: { front: wallArt([]), side: wallArt(posts(7, 12)) } });
    const wE = wingEW('wing_east', 143, { L: 15.7, R: 0 }), wW = wingEW('wing_west', -143, { L: 0, R: 15.7 });
    // ---- 근정문(1층 상자와 경사 지붕으로 줄였다)
    const n1 = makeBox(S, { name: 'north', cx: 0, zf: -62, W: 44, Dp: 18, H: 15, e: 5, tr: 2.0, colors: col, outline: OL, sides: { L: 'hang', R: 'hang' },
      art: { front: wallArt([[-13, 9, 9], [0, 9, 9], [13, 9, 9]]), side: wallArt([]) } });
    const nh = makeHip(S, { name: 'north_hip', cx: 0, W: 54, D: 29.2, beta: 26, color: SLATE });
    // ---- 어구와 영제교(판에 붙은 납작한 조각)
    S.piece({ name: 'stream', pts: rect(240, 6), t: 0.6, color: SLATE }).set(flat(-120, 0.05, -42));
    S.piece({ name: 'bridge', pts: rect(14, 12), t: 0.6, color: PAPER, outline: [SLATE, 0.8] }).set(flat(-7, 0.8, -39));
    // ---- 제목과 이름표: 받침 판에 오린 글자 조각을 붙였다
    const titleCard = S.piece({ name: 'title_card', pts: rect(92, 19), t: 1.0, color: OCHRE, back: OCHRE, outline: [SLATE, 1.0] });
    const titleL = S.letters('title_letter', '경복궁 흥례문', 11, { color: SLATE });
    const tagCard = S.piece({ name: 'tag_card', pts: rect(46, 17), t: 1.0, color: PAPER, back: PAPER, outline: [SLATE, 1.0] });
    const tagL = S.letters('tag_letter', '흥례문', 11, { color: SLATE, mirror: true });
    // ---- 나무 2, 사람 2
    const treePts = [[-2, 0], [2, 0], ...arc(0, 22, 10, -78.5, 258.5), [-2, 12.2]];
    const treeArt = (x, w, h) => { x.fillStyle = SLATE; x.fillRect(w / 2 - 2, h - 13, 4, 13); };
    const manPts = (k) => [[-2.6 * k, 0], [2.6 * k, 0], ...arc(0, 9.4 * k, 2.5 * k, -60, 240, 16), [-2.0 * k, 7.2 * k]];
    const small = [
      { pc: S.piece({ name: 'tree0', pts: treePts, t: 1.0, color: GREEN, back: GREEN, art: treeArt, artBack: treeArt, outline: OL }), O: [62, 0.05, -98], l: 1, a: [60, 66] },
      { pc: S.piece({ name: 'tree1', pts: treePts, t: 1.0, color: GREEN, back: GREEN, art: treeArt, artBack: treeArt, outline: OL }), O: [98, 0.05, -100], l: 1, a: [61, 67] },
      { pc: S.piece({ name: 'person0', pts: manPts(1.1), t: 1.0, color: OCHRE, back: OCHRE, outline: [SLATE, 0.7] }), O: [-14, 0.05, 56.5], l: -1, a: [62, 68] },
      { pc: S.piece({ name: 'person1', pts: manPts(0.95), t: 1.0, color: PAPER, back: PAPER, outline: [SLATE, 0.7] }), O: [-3, 0.05, 56.5], l: -1, a: [63, 68] },
    ];
    // ---- 연도 바퀴: 숫자는 원판에 붙인 오린 조각. 원판 가장자리가 판 앞 가장자리 밖으로 4mm 나와 있다
    const WX = -124, WZ = 92, WR = 32, RT = 17, DT = 0.8, LT = 0.6;
    const disc = S.piece({ name: 'wheel', rings: [circle(WR, 96, 0, 0, 0.8, 24), circle(2.2, 24)], t: DT, color: PAPER, ppm: 12,
      art: (x, w, h) => { x.fillStyle = RED; for (let k = 0; k < 24; k++) { x.save(); x.translate(w / 2, h / 2); x.rotate(k * Math.PI / 12); x.beginPath(); x.arc(0, WR - 4, 1.3, 0, Math.PI * 2); x.fill(); x.restore(); } } });
    const years = ['1995', '2001'].map((s, k) => ({ k, L: S.letters(`year${s}`, s, 10, { color: SLATE, t: LT }) }));
    const coverY = 0.05 + DT + 0.05 + LT + 0.25;
    S.piece({ name: 'wheel_cover', rings: [rect(78, 66), rect(34, 16, 39 - 17, 37 - 8), circle(2.2, 24, 39, 20)], t: 1.2, color: OCHRE }).set(flat(-163, coverY, 112));
    for (const [k, lx, ly] of [[0, 1, 1], [1, 71, 1], [2, 1, 59], [3, 71, 59]]) S.piece({ name: `wheel_spacer${k}`, pts: rect(6, 6), t: coverY - 0.1, color: OCHRE }).set(flat(-163 + lx, 0.05, 112 - ly));
    S.piece({ name: 'wheel_axle', pts: circle(1.6, 20), t: coverY + 1.2, color: SLATE }).set(flat(WX, 0.05, WZ));
    S.piece({ name: 'wheel_axle_head', pts: circle(4, 32), t: 0.7, color: SLATE }).set(flat(WX, coverY + 1.2 + 0.1, WZ));
    // ---- 전과 후 덮개
    const PW = 84, PH = 56;
    S.piece({ name: 'after', pts: rect(PW, PH), t: 1.0, color: PAPER, ppm: 16, outline: [SLATE, 1.1], art: (x, w, h) => drawGate(x, w, h) }).set(flat(-30, 0.05, 114));
    const flap = S.piece({ name: 'flap', pts: rect(PH, PW), t: 1.0, color: OCHRE, back: PAPER, ppm: 16, outline: [SLATE, 1.1],
      art: (x) => { x.translate(PH, 0); x.rotate(Math.PI / 2); drawOffice(x, PW, PH, F); } });
    // ---- 띠 2개
    const stA = S.strip({ name: 'stripA', edge: 'right', at: 48, len: 64, rest: 14, color: PAPER, ink: RED });
    const stB = S.strip({ name: 'stripB', edge: 'front', at: 152, len: 46, rest: 14, color: PAPER, ink: RED });
    const KA = 0.7; // 띠 A가 나온 길이(mm) = KA × 아래의 u

    return (t) => {
      const u = 36 * smooth(seg(t, 0.5, 2.3)) + 20 * smooth(seg(t, 2.5, 3.9)) + 12 * smooth(seg(t, 4.1, 4.9));
      const A = (a, b, k = 90) => k * smooth(seg(u, a, b));
      stA.set(KA * u);
      const th1 = A(0, 20), th2 = A(12, 26), thw = A(36, 46), thn = A(40, 50);
      const top = g2.set(th2, g1.set(th1));
      gh.set(top.y, 34 + 1.2 + 6 + top.z, A(24, 29, 28), A(27, 32, 28), A(31, 36, 28));
      for (const w of [wSW, wSE, wE, wW]) w.set(thw);
      const nt = n1.set(thn);
      nh.set(nt.y, -62 + 1.2 + 5 + nt.z, A(48, 51, 26), A(50, 53, 26), A(52, 56, 26));
      const ta = A(56, 62, 82), Mt = hinge(V(-124, 0.05, -76), V(0, 0, -1), ta);
      titleCard.set(Mt); titleL.set(Mt.clone().multiply(T((92 - titleL.w) / 2, (19 - titleL.h) / 2 + 0.3, 1.0 + 0.05)));
      // 이름표는 앞으로 누워 있고 글자는 뒷면(누웠을 때 아랫면)에 붙어 있다. 경첩을 글자 두께만큼 올렸다
      const ga = A(58, 64, 88), Mg = hinge(V(-38, 0.05 + tagL.t + 0.1, 50), V(0, 0, 1), ga);
      tagCard.set(Mg); tagL.set(Mg.clone().multiply(T((46 - tagL.w) / 2, (17 - tagL.h) / 2 + 0.3, -0.05 - tagL.t)));
      for (const s of small) s.pc.set(hinge(V(...s.O), V(0, 0, s.l), A(s.a[0], s.a[1])));
      const turn = 120 * smooth(seg(t, 5.2, 6.4)), Md = flat(WX, 0.05, WZ, turn);
      disc.set(Md);
      for (const y of years) y.L.set(Md.clone().multiply(new THREE.Matrix4().makeRotationZ(rad(-120 * y.k))).multiply(T(-y.L.w / 2, RT - y.L.h / 2, DT + 0.05)));
      const pB = 26 * smooth(seg(t, 6.7, 8.0)), fl = 178 * pB / 26;
      stB.set(pB);
      flap.set(hinge(V(54.4, 1.2, 114), V(-1, 0, 0), fl));
      return { pullA: +(KA * u).toFixed(2), gate1: +th1.toFixed(1), gate2: +th2.toFixed(1), wings: +thw.toFixed(1), north: +thn.toFixed(1), title: +ta.toFixed(1), tag: +ga.toFixed(1), wheel: +turn.toFixed(1), pullB: +pB.toFixed(2), flap: +fl.toFixed(1),
        letters: { title: titleL.n, tag: tagL.n, years: years.map((y) => y.L.n), holes: [titleL.holes, tagL.holes, ...years.map((y) => y.L.holes)] } };
    };
  },
};
