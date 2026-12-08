// 길가 건물 줄 — 서울 세종대로 동쪽(광화문 앞)의 건물 4채(8.5초)
// 실제 거리 1곳을 자료로 확인해 옮긴 첫 길가 건물 줄이다. 본보기 s7을 바탕으로 썼다. 글자와 간판 글씨는 없다.
// 왼쪽이 북쪽, 오른쪽이 남쪽이다(광화문광장 쪽에서 동쪽을 보고 선 차례). 건물 사이에 삼봉로와 광화문역 앞 길이 있다.
//
// 자료 폴더: P = <자료 폴더>/photo/sejongdaero_east/ (P/로 시작하는 파일은 이 컷을 만들 때의 자료 폴더에 있던 것이고 이 저장소에는 없다)
// 차례의 근거
//   P/대장.md 9～16행(카카오맵 화면에서 읽은 차례), 지도 그림 P/map_kakao_general_north.png, map_kakao_general_south.png, map_kakao_skyview_south.png
//   건물 앞면 길이와 건물 사이 거리, 길에서 물러난 거리는 map_kakao_general_south.png의 건물 윤곽에서 화소를 세어(축척 막대 30m = 58화소, 1화소 0.517m) 아래 MAP에 적었다
// 건물의 앞모습을 본 자료
//   대한민국역사박물관: P/01_역사박물관_공용_2016.jpg(앞모습), 02_역사박물관_공용_2024.jpg(세종대로 건너편에서 비스듬히), 07_미국대사관_카카오로드뷰_202606.png(왼쪽 끝)
//           사진에서 가져온 것: 평지붕, 가로로 긴 몸, 루버 띠 5줄 + 맨 위 유리 띠 1줄 + 1층(화강석과 유리) = 가로 띠 7줄, 가운데 아래 출입구 차양, 왼쪽(북쪽) 아래 계단이 있는 빈 곳, 2024년 사진의 큰 화면
//           01이 세종대로 쪽 면인지: 02(세종대로 건너편)와 01을 대어 보아 왼쪽 끝 계단, 화강석 벽의 세로 유리, 가운데 출입구 차양의 자리가 같아 같은 면으로 읽었다(제 읽기)
//   글자로 확인한 것: P/대장.md 52행 「규모 : 지상 8층」(원문 파일 P/원문_층수/much_건축물_M07060000000.txt)
//           02(세종대로 건너편)를 원본 크기로 잘라 1층 + 루버 띠 6줄 + 지붕 위로 물러난 유리 층 = 8줄로 셌고 원문 8층과 맞는다. 01은 올려 찍어 물러난 층이 가려 7줄로 보인다
//   주한미국대사관: P/05_미국대사관_공용_2010.jpg(앞모습), 03, 04(2011), 06_미국대사관_공용_2024.jpg(색), 07_미국대사관_카카오로드뷰_202606.png(색)
//           사진에서 가져온 것: 창 7줄(2～8층) + 담장에 가린 1층 = 8개 층, 창 9칸 + 왼쪽에서 4째 칸의 세로 격자 1칸, 평지붕 위 왼쪽 가운데의 옥탑, 담장
//           색은 2024년과 2026년 사진(회색 벽, 어두운 창, 회색 격자)을 따랐다. 2010～2011년 사진은 갈색 틀과 황토색 벽이다
//   글자로 확인한 것: 없음. P/대장.md 53행 「받지 못했다」. 8층은 사진에서 센 것이다
//   KT광화문빌딩 WEST: P/08_KT광화문빌딩West_카카오로드뷰_202606.png(지금 모습, 비스듬히 올려 본 화면), 09_KT광화문빌딩West_공용_2006.jpg(리모델링 전, 층 수를 센 것)
//           사진에서 가져온 것: 평지붕, 파란 유리 면, 지붕 위 세로 지느러미(지붕 끝 톱니), 광고판 2개(08). 09에서 창 줄 13줄 + 1층 = 14개 층과 맨 위 창 없는 띠를 셌다
//   글자로 확인한 것: P/대장.md 54행 「이 건물은 지하 3층부터 지상 15층까지 총 19개 층으로 이뤄져 있으며」(신문 기사, 등급 미확보, 참고로만). 지하 3 + 지상 15 = 18이어서 「총 19개 층」과 맞지 않는다
//   교보생명 본사사옥: P/12_교보빌딩_카카오로드뷰_202606.png(세종대로 쪽 면, 앞모습에 가까움), 10_교보빌딩_공용_2024.jpg, 11_교보빌딩_공용_2022.jpg
//           사진에서 가져온 것: 평지붕, 황갈색 벽과 파란 유리 창이 번갈아 가는 가로 띠, 북쪽(왼쪽) 아래의 어두운 기둥이 선 빈 곳(1～3층)
//   글자로 확인한 것: P/대장.md 55행 「층수 / 지상 24층, 지하 4층 / * 2011년 1월 리모델링 완료」(원문 파일 P/원문_층수/kyobobldg_intro.txt)
//   미확인: 높이. 네 건물 모두 높이 수치가 없다(대장.md 81행). 한 층 높이를 네 건물 모두 3.3m로 같게 두고 층수에 곱했다.
//           3.3m는 미국대사관 앞모습(05)에서 창 1칸 폭과 한 층 높이의 비(약 2 : 1)와 지도에서 센 앞면 길이(62m)에서 계산한 것이다.
//           교보빌딩과 KT의 실제 한 층 높이는 확인하지 않았다. 역사박물관의 한 층 높이도 확인하지 않았다.
//           폭과 높이의 비를 사진과 대어 본 것: KT는 09에서 폭이 층 간격의 약 22.6배(장면 28.7배), 교보는 12에서 폭 : 높이 1.47 이상(장면 1.18).
//           09는 비스듬하고 12는 넓은 각도로 휘어 있어 가르지 못했고, 한 층 높이를 같게 둔 것을 바꾸지 않았다
//   미확인: 역사박물관 사진의 큰 화면은 내용이 바뀌는 화면이다(2024년 사진은 보라 바다, 2026년 로드뷰는 파란 글자). 2024년 사진의 색으로 칠했다
//   미확인: KT 광고판은 2026-06 광고의 모습이다. 왼쪽 광고판의 가로 자리, 지느러미의 간격(2.2mm)과 높이(0.9mm)는 08에서 수치로 읽지 못해 정한 값이다
//   넣지 않은 것: 의정부지 유적전시관(사진이 없다, 대장.md 9행), 교보빌딩 남서쪽 모퉁이의 칭경기념비 비각(넣는 건물 4채에 들지 않는다), 길가의 가로수와 가로등, 건물 뒤의 건물들
//
// 색(nearSaek로 계산한 번호. 뽑은 곳과 값은 street_work/sampled_colors.json, 뽑은 곳 그림은 street_work/regions_*.png)
//   20 밝은회색: 박물관 루버 #b0b5b5(noMetal), 박물관 1층 화강석 #979a9b, 대사관 벽 #959a99(noMetal), 대사관 격자 #858686, 길 #8e8a8a
//   21 검정: 대사관 창 #293232, 교보 1층 빈 곳의 기둥 #1d1f1d, 박물관 출입구 차양(차양 밑 그늘. 뽑지 않고 21로 두었다)
//   8 선명한파랑: 박물관 화면 #666992, KT 유리 #3b72a6(갈래 파랑), 교보 유리 #41769f(갈래 파랑)
//   20 밝은회색: 박물관 지붕 위 물러난 유리 층 #537589(02)
//   17 연파랑: KT 광고판 흰 면 #cedafd(08의 큰 광고판 흰 면과 왼쪽 광고판 밝은 쪽을 함께 뽑음, noMetal), 9 밝은남색: 큰 광고판의 어두운 사진 면 #304b6c(noMetal)
//   16 밝은회분홍: 교보 벽 #e7c796(noMetal. 갈래 없이는 24 금색. 갈래 갈색으로는 14이나, 사람들이 그 벽을 색 이름으로 부른다는 자료가 없어 쓰지 않았다)
import { flat, rect, smooth, seg } from '/engine/pm.js';
import { makeLayers, saek, nearSaek } from '/engine/layers.js';

const WHITE = '#ffffff', SKY = '#ffffff';
const N = {
  louver: nearSaek('#b0b5b5', { noMetal: true }), granite: nearSaek('#979a9b', { noMetal: true }), screen: nearSaek('#666992', { noMetal: true }),
  embWall: nearSaek('#959a99', { noMetal: true }), embWin: nearSaek('#293232', { noMetal: true }), lattice: nearSaek('#858686', { noMetal: true }),
  ktGlass: nearSaek('#3b72a6', { gallae: '파랑' }), kyTan: nearSaek('#e7c796', { noMetal: true }), kyGlass: nearSaek('#41769f', { gallae: '파랑' }),
  kyLobby: nearSaek('#1d1f1d', { noMetal: true }), road: nearSaek('#8e8a8a', { noMetal: true }),
  topGlass: nearSaek('#537589', { noMetal: true }), boardWhite: nearSaek('#cedafd', { noMetal: true }), boardDark: nearSaek('#304b6c', { noMetal: true }),
};
const C = Object.fromEntries(Object.entries(N).map(([k, n]) => [k, saek(n)]));
const INK = saek(21);
const TB = 0.6, TA = 0.2, GAP = 0.35, LAY = 1.9; // 색종이 3장까지(KT 광고판의 어두운 면이 3장째). 4채 모두 층 0이어서 화면에는 쓰이지 않는다

// 지도(map_kakao_general_south.png)에서 화소를 세어 얻은 값. y는 그림의 세로 화소(북쪽이 작다), face는 건물 서쪽 면의 가로 화소(작을수록 세종대로에 가깝다)
const MAP = { mPerPx: 30 / 58, museum: [138, 262, 1021], embassy: [302, 422, 1012], kt: [502, 685, 1000], kyobo: [762, 942, 1015],
  sambongro: [452, 475], stationRoad: [690, 715], curb: 965 };
const S_MM = 0.625;                 // 1m = 0.625mm. 줄 길이(박물관 북쪽 끝～교보 남쪽 끝 416m)가 260mm가 되게 정했다
const X0 = -130, Y0 = MAP.museum[0];
const xAt = (y) => X0 + (y - Y0) * MAP.mPerPx * S_MM;   // 지도 세로 화소 → 카드의 x(mm)
const FLOOR = 3.3 * S_MM;            // 한 층 높이(mm). 위 주석의 「미확인」
const ZH0 = 20;                      // 박물관의 접힌 선 z. 다른 건물은 길에서 물러난 거리의 차만큼 앞뒤로 둔다
const zhOf = (face) => ZH0 + (MAP.museum[2] - face) * MAP.mPerPx * S_MM;

export default {
  title: '색종이 팝업 — 세종대로 동쪽 길가 건물 줄', duration: 8.5,
  stage: { W: 268, D: 132, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330] },
  cameras: [
    { fov: 12, az: 6, el: 27, dist: 812, target: [0, 6, 18] },     // 카드 전체 화면
    { fov: 22, az: 20, el: 13, dist: 120, target: [-52, 9, 23] },  // 가까운 화면: 대사관(겹쳐 붙인 창, 격자, 카드에 붙인 부분)
  ],
  shotAt: (t) => (t >= 5.6 ? 1 : 0),
  build(S) {
    const LY = makeLayers(S, { TB, TA, GAP, LAY, tabInset: 2, tabMin: 3, window: INK, base: C.granite });
    const all = [];
    const bx = (key) => { const [y0, y1, face] = MAP[key]; return { x: xAt(y0), w: xAt(y1) - xAt(y0), zh: zhOf(face) }; };

    // ---------------- 대한민국역사박물관(북쪽 끝). 사진 02를 원본 크기로 잘라(crops2/m02_500_420.png) 센 것대로 그린다:
    //   1층(화강석과 유리, 루버 띠의 약 1.6배 높이) + 루버 띠 6줄(맨 위 띠에 간판 자리) + 지붕 위로 물러난 유리 층 1줄 = 8줄 = 원문 「지상 8층」
    //   사진 01(crops2/m01_left_140_180.png, m01_right_1300_180.png)은 아래에서 올려 찍어 물러난 유리 층이 보이지 않고 1층 + 루버 띠 6줄 = 7줄로 보인다
    {
      const { x, w, zh } = bx('museum'), h = 8 * FLOOR, m = 1.0;
      const u = h / (1.6 + 6 + 0.85), hMain = (1.6 + 6) * u, tL = x + w * 0.33, tR = x + w * 0.96;   // 물러난 층: 02에서 폭의 0.33～0.96
      const L = LY.back('museum', [[x, 0], [x + w, 0], [x + w, hMain], [tR, hMain], [tR, h], [tL, h], [tL, hMain], [x, hMain]], zh, 0); all.push(L);
      const fx = x + m, fw = w - 2 * m, gy = 0.9, b0 = 1.6 * u, top = hMain - 0.8;
      const yb = (k) => b0 + k * u;                                   // k째 루버 띠의 아랫변(k = 0～5)
      const slits = []; for (let k = 1; k <= 5; k++) slits.push(rect(fw - 1.6, 0.45, fx + 0.8, yb(k) - 0.22));
      L.add('louver', [rect(fw, top - b0, fx, b0), ...slits], C.louver);
      L.add('base', rect(fw, b0 - gy - 0.4, fx, gy), C.granite);                                   // 1층 화강석
      L.add('topGlass', rect(tR - tL - 1.8, h - hMain + 0.1, tL + 0.9, hMain - 0.5), C.topGlass);   // 루버 벽 윗변(hMain − 0.8)과 0.3 띄움   // 물러난 유리 층(02, #537589)
      L.add('glassRow', rect(fw * 0.48, u * 0.5, fx + fw * 0.14, yb(5) + u * 0.12), INK, 2);       // 맨 위 루버 띠의 유리 창 줄(02의 화면 위)
      L.add('canopy', rect(fw * 0.34, 0.7, fx + fw * 0.36, gy + b0 * 0.45), INK, 2);               // 가운데 출입구 차양
      L.add('stairVoid', rect(fw * 0.1, b0 - gy - 0.7, fx + 0.6, gy + 0.3), INK, 2);               // 왼쪽(북쪽) 아래 계단이 있는 빈 곳
      L.add('screen', rect(fw * 0.73, u * 2.6, fx + fw * 0.02, yb(2) + 0.1), C.screen, 2);         // 큰 화면(02, 2024): 루버 띠 3째～5째의 6할
    }
    // ---------------- 주한미국대사관. 회색 벽 1장 위에 어두운 창 7줄 × 9칸을 한 장 더 붙인다. 왼쪽에서 4째 칸은 격자(벽에 작은 구멍)
    {
      const { x, w, zh } = bx('embassy'), floors = 8, h = floors * FLOOR, m = 0.9;
      const pL = x + w * 0.37, pR = x + w * 0.57, pH = 1.8;   // 옥탑(05에서 지붕 폭의 0.37～0.57)
      const L = LY.back('embassy', [[x, 0], [x + w, 0], [x + w, h], [pR, h], [pR, h + pH], [pL, h + pH], [pL, h], [x, h]], zh, 0); all.push(L);
      const fx = x + m, fw = w - 2 * m, fy = 0.9, fh = h - 0.6 - fy, slot = fw / 10, fl = fh / floors;
      const lat = []; // 격자: 4째 칸(0부터 3), 2～8층에 층마다 2줄 × 3칸의 작은 구멍
      for (let f = 1; f < floors; f++) for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++)
        lat.push(rect(slot * 0.18, fl * 0.26, fx + 3 * slot + slot * (0.14 + c * 0.27), fy + f * fl + fl * (0.14 + r * 0.44)));
      L.add('wall', [rect(fw, fh, fx, fy), ...lat], C.embWall);
      let k = 0;
      for (let f = 1; f < floors; f++) for (let s = 0; s < 10; s++) { if (s === 3) continue;
        L.add(`win${k++}`, rect(slot * 0.8, fl * 0.42, fx + s * slot + slot * 0.1, fy + f * fl + fl * 0.46), C.embWin, 2); }
    }
    // ---------------- KT광화문빌딩 WEST. 사진 09를 원본 크기로 잘라(crops2/kt09_1380_60.png) 센 층 = 창 줄 13줄 + 1층(가게) = 14개 층,
    //   그 위에 창 없는 띠(간판 자리, 창 줄 간격의 약 1.3배)가 있다. 사진 08(crops2/kt08_600_120.png)의 유리 칸 줄은 층과 1 : 1인지 가르지 못해 층 수로 쓰지 않았다.
    //   종이: 파란 유리 1장에 14개 층을 가르는 가는 틈 + 맨 위 띠(1.3층). 지붕 위 세로 지느러미(08의 지붕 끝 톱니)는 흰 종이 윤곽의 이로, 광고판 2개(08)는 색종이로 붙인다
    {
      const { x, w, zh } = bx('kt'), floors = 14, topBand = 1.3, hb = (floors + topBand) * FLOOR, m = 1.0;
      const finH = 0.9, finW = 0.6, finStep = 2.2, nFin = Math.floor((w - 2) / finStep);
      const out = [[x, 0], [x + w, 0], [x + w, hb]];
      for (let i = nFin - 1; i >= 0; i--) { const fxx = x + 1 + (w - 2 - (nFin - 1) * finStep) / 2 + i * finStep; out.push([fxx + finW / 2, hb], [fxx + finW / 2, hb + finH], [fxx - finW / 2, hb + finH], [fxx - finW / 2, hb]); }
      out.push([x, hb]);
      const L = LY.back('kt', out, zh, 0); all.push(L);
      const fx = x + m, fw = w - 2 * m, fy = 0.9, fh = hb - 0.7 - fy, fl = (fh) / (floors + topBand);
      const slits = []; for (let f = 1; f <= floors; f++) slits.push(rect(fw - 1.6, 0.4, fx + 0.8, fy + f * fl - 0.2));
      L.add('glass', [rect(fw, fh, fx, fy), ...slits], C.ktGlass);
      // 광고판(08, 2026-06 광고): 큰 것은 남쪽(오른쪽) 폭의 0.60～0.97, 높이의 0.39～0.70. 왼쪽 흰 면 전체 + 왼쪽 위 어두운 사진 면(폭의 63%, 위 60%)
      const bx0 = fx + fw * 0.60, bw = fw * 0.37, by0 = hb * 0.39, bh = hb * 0.31;
      L.add('boardBig', rect(bw, bh, bx0, by0), C.boardWhite, 2);
      L.add('boardDark', rect(bw * 0.62, bh * 0.56, bx0 + bw * 0.03, by0 + bh * 0.4), C.boardDark, 3);
      L.add('boardLeft', rect(fw * 0.2, hb * 0.32, fx + fw * 0.07, hb * 0.36), C.boardWhite, 2);   // 왼쪽 것: 08에서 왼쪽이 화면 밖이어서 가로 자리는 정한 값이다
    }
    // ---------------- 교보생명 본사사옥(남쪽 끝). 황갈색 벽 1장 위에 파란 창 줄 24줄을 한 장 더 붙인다. 북쪽(왼쪽) 아래 1～3층은 어두운 빈 곳
    {
      const { x, w, zh } = bx('kyobo'), floors = 24, h = floors * FLOOR, m = 1.0;
      const L = LY.back('kyobo', rect(w, h, x, 0), zh, 0); all.push(L);
      const fx = x + m, fw = w - 2 * m, fy = 0.9, fh = h - 0.7 - fy, fl = fh / floors, lobbyW = fw * 0.42;
      L.add('wall', rect(fw, fh, fx, fy), C.kyTan);
      L.add('lobby', rect(lobbyW - 0.6, 3 * fl - 0.3, fx + 0.6, fy + 0.3), C.kyLobby, 2);
      for (let f = 0; f < floors; f++) { const y = fy + f * fl + fl * 0.48, x0 = f < 3 ? fx + lobbyW + 0.4 : fx + 0.6;
        L.add(`band${f}`, rect(fx + fw - 0.6 - x0, fl * 0.42, x0, y), C.kyGlass, 2); }
    }
    // ---------------- 길(카드에 붙인 납작한 조각): 세종대로(앞), 삼봉로와 광화문역 앞 길(건물 사이로 뒤까지)
    const curbZ = ZH0 + (MAP.museum[2] - MAP.curb) * MAP.mPerPx * S_MM;   // 세종대로 동쪽 가장자리의 z
    const roadFrontZ = Math.max(curbZ, ...all.map((L) => L.zh + 9));       // 카드에 붙인 부분과 겹치지 않게
    S.piece({ name: 'sejongdaero', pts: rect(262, 66 - roadFrontZ, -131, 0), t: 0.4, color: C.road }).set(flat(0, 0.05, 66));
    for (const [nm, key] of [['sambongro', 'sambongro'], ['stationRoad', 'stationRoad']]) {
      const [y0, y1] = MAP[key], x0 = xAt(y0), x1 = xAt(y1);
      S.piece({ name: nm, pts: rect(x1 - x0, roadFrontZ - 0.3 + 65, x0, 0), t: 0.4, color: C.road }).set(flat(0, 0.05, roadFrontZ - 0.3));
    }

    // 일어나는 차례: 북쪽(왼쪽)부터 1채씩. 건물 사이가 떨어져 있어 누웠을 때 포개지지 않으므로 4채 모두 층 0이다
    all.forEach((L, i) => { L.delay = i * 4; });
    return (t) => {
      const p = 24 * smooth(seg(t, 0.5, 4.4));
      const a = all.map((L) => +L.set(90 * smooth(seg(p, L.delay, L.delay + 12))).toFixed(1));
      return { p: +p.toFixed(2), up: a.filter((v) => v > 89.9).length, of: a.length, ang: a.join(','), colors: Object.entries(N).map(([k, n]) => k + ':' + n).join(' '),
        x: all.map((L) => `${L.name}:${L.x0.toFixed(1)}～${L.x1.toFixed(1)} zh ${L.zh.toFixed(1)}`).join(' ') };
    };
  },
};
