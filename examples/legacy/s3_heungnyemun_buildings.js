// 건물만 담은 컷 — 흥례문과 그 둘레(7초) 「한 컷에 1가지」로 다시 만든 판.
// 이 컷에는 건물, 어구와 영제교, 띠 1개만 있다. 글자, 연도 바퀴, 전과 후 덮개, 사람, 나무는 없다.
//
// R = <제작 폴더>/<자료 폴더>/heungnyemun_report/report_text.txt (보고서 글자 인식본. 글자가 깨진 곳이 있다)
// 넣은 건물과 배치의 근거(s2_heungnyemun.js와 같다)
//   흥례문                   R 1294행. 파일의 글자는 「중충, 정연 3간,측면 2간, 다포양식(외5포 내7포), 1고주5량가. 우진각지팡」. 읽은 뜻: 2층, 정면 3칸, 우진각지붕
//   남행각 2채, 동행각, 서행각  R 3649행 「흥 해문, 홍려l문 동,서,남행각, 유화문, 기멸청.영제교,이구 01 Om) 복원.」, 631·636·642·647행(사진 제목)
//                            문 좌우에 행각이 이어진 모습: <제작 폴더>/<자료 폴더>/assets_real/07_heungnyemun_now.jpg
//   어구와 영제교, 근정문      R 3666행 「홍례푼은 광효딴을 통과썩 근정전a로 향하는 첫 변쩌 궐문으로 이 용융 들어서연 어구흉 가로정러 영제교가 놓여 있고」,
//                            3667행 「영제교 너어로 근정문이 바라보얀다 흉해문 권역의 건을틀과 구조융들응 초선총독부칭사 건립을 워헤 일체에 의해」
//                            읽은 뜻: 흥례문 안쪽에 어구가 있고 그 위에 영제교가 있으며, 영제교 북쪽에 근정문이 있다
//   마당의 남쪽에 「흥례문」, 북쪽에 「근정문」 글자가 있고 마당의 네 변이 건물로 둘러싸인 배치: <제작 폴더>/<자료 폴더>/assets_real/12_vworld_gyeongbokgung_labeled_map.jpg
//   미확인: 건물의 치수와 비례, 행각의 칸 수, 근정문의 층수와 지붕. 근정문은 문으로 읽히게 흥례문 1층과 비슷한 크기의 1층 상자에 경사 지붕을 올렸다(층수는 확인하지 않은 채다).
//   넣지 않은 것: 유화문과 기별청, 근정문 좌우의 건물.
//   줄인 것: 행각의 앞면이 문 앞면보다 10mm 뒤에 있다. 동·서행각은 남행각보다 2mm 낮다. 1층 지붕과 행각의 지붕은 수평 판이다.
//
// 차례: 납작한 판 0.5초 → 띠: 흥례문(1층, 2층, 경사 지붕) → 행각 4채와 근정문 → 멈춘 화면
import { V, flat, rect, smooth, seg } from '/engine/pm.js';
import { makeBox, makeHip } from '/engine/kit.js';

const CREAM = '#e9e1cf', PAPER = '#f6f2e8', RED = '#c44a34', SLATE = '#2e3942', OCHRE = '#e0ad3a';
const DZ = 40; // s2의 배치를 판 가운데로 옮긴 거리

export default {
  title: '흥례문과 그 둘레 — 건물만 담은 컷', duration: 7,
  stage: { W: 330, D: 212, boardColor: CREAM, tableColor: SLATE, key: 2.4, hemi: 1.7, fill: 0.5 },
  cameras: [{ fov: 22, az: 8, el: 46, dist: 625, target: [20, 10, 2] }],
  build(S) {
    const OL = [SLATE, 0.9];
    const wallArt = (doors) => (x, w, h) => {
      x.fillStyle = OCHRE; x.fillRect(0, 0, w, 2.2);
      x.fillStyle = PAPER; x.fillRect(0, h - 2.8, w, 2.8);
      x.fillStyle = SLATE; for (const d of doors) x.fillRect(w / 2 + d[0] - d[1] / 2, h - 2.8 - d[2], d[1], d[2]);
    };
    const posts = (n, step) => Array.from({ length: n }, (_, k) => [(k - (n - 1) / 2) * step, 3, 7]);
    const col = { wall: RED, inner: PAPER, roof: SLATE };
    // ---- 흥례문
    const g1 = makeBox(S, { name: 'gate1', cx: 0, zf: 40 + DZ, W: 70, Dp: 30, H: 24, e: 7, tr: 2.2, colors: col, outline: OL, sides: { L: 'hang', R: 'hang' },
      art: { front: wallArt([[-22, 16, 16], [0, 16, 16], [22, 16, 16]]), side: wallArt([]) } });
    const g2 = makeBox(S, { name: 'gate2', cx: 0, zf: 34 + DZ, W: 46, Dp: 18, H: 12, e: 6, tr: 2.2, colors: col, outline: OL, sides: { L: 'hang', R: 'hang' },
      art: { front: wallArt([[-15, 9, 5.5], [0, 9, 5.5], [15, 9, 5.5]]), side: wallArt([]) } });
    const gh = makeHip(S, { name: 'gate_hip', cx: 0, W: 58, D: 31.2, beta: 28, color: SLATE });
    // ---- 남행각 2채, 동행각, 서행각
    const wingS = (name, cx, ri) => makeBox(S, { name, cx, zf: 30 + DZ, W: 95.5, Dp: 14, H: 13, e: 3, colors: col, outline: OL, sides: { L: null, R: null }, back: false, roofInset: ri,
      art: { front: wallArt(posts(8, 12)) } });
    const wSW = wingS('wing_south_w', -84.75, { L: 3, R: 8.5 }), wSE = wingS('wing_south_e', 84.75, { L: 8.5, R: 3 });
    const wingEW = (name, cx, trim) => makeBox(S, { name, cx, zf: 30 + DZ, W: 14, Dp: 92, H: 11, e: 3, colors: col, outline: OL, back: false, trim,
      art: { front: wallArt([]), side: wallArt(posts(7, 12)) } });
    const wE = wingEW('wing_east', 143, { L: 15.7, R: 0 }), wW = wingEW('wing_west', -143, { L: 0, R: 15.7 });
    // ---- 근정문: 흥례문 1층과 비슷한 크기의 1층 상자와 경사 지붕
    const NZ = -30;
    const n1 = makeBox(S, { name: 'north', cx: 0, zf: NZ, W: 60, Dp: 24, H: 20, e: 6, tr: 2.2, colors: col, outline: OL, sides: { L: 'hang', R: 'hang' },
      art: { front: wallArt([[-19, 13, 13], [0, 13, 13], [19, 13, 13]]), side: wallArt([]) } });
    const nh = makeHip(S, { name: 'north_hip', cx: 0, W: 72, D: 37.2, beta: 27, color: SLATE });
    // ---- 어구와 영제교
    S.piece({ name: 'stream', pts: rect(236, 7), t: 0.6, color: SLATE }).set(flat(-118, 0.05, -9));
    S.piece({ name: 'bridge', pts: rect(18, 15), t: 0.6, color: PAPER, outline: [SLATE, 0.9] }).set(flat(-9, 0.8, -5));
    // ---- 띠 1개
    const st = S.strip({ name: 'strip', edge: 'right', at: 92, len: 46, rest: 10, width: 12, color: PAPER, ink: RED });
    const K = 0.5; // 띠가 나온 길이(mm) = K × 아래의 u

    return (t) => {
      const u = 36 * smooth(seg(t, 0.5, 2.4)) + 26 * smooth(seg(t, 2.6, 4.4));
      const A = (a, b, k = 90) => k * smooth(seg(u, a, b));
      st.set(K * u);
      const th1 = A(0, 20), th2 = A(12, 26), thw = A(36, 46), thn = A(40, 52);
      const top = g2.set(th2, g1.set(th1));
      gh.set(top.y, 34 + DZ + 1.2 + 6 + top.z, A(24, 29, 28), A(27, 32, 28), A(31, 36, 28));
      for (const w of [wSW, wSE, wE, wW]) w.set(thw);
      const nt = n1.set(thn);
      nh.set(nt.y, NZ + 1.2 + 6 + nt.z, A(50, 54, 27), A(53, 57, 27), A(56, 62, 27));
      return { pull: +(K * u).toFixed(2), gate1: +th1.toFixed(1), gate2: +th2.toFixed(1), wings: +thw.toFixed(1), north: +thn.toFixed(1) };
    };
  },
};
