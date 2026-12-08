// 건물 여러 채 종이 표본 — 경복궁의 남북 축(8.5초).
//
// 화면: s5와 같은 재료다. 흰 카드, 밝은 바탕, 건물 앞모습을 오린 납작한 종이, 덧붙인 색종이, 카드에 붙인 부분과 접힌 선. 건물은 상자로 짓지 않는다.
// 종이 7장을 앞뒤로 세운다(건물 4줄). 뒤 줄일수록 높다: 광화문과 담 → 흥례문과 행각 → 근정문의 행각과 근정문 → 근정전.
// 움직임: 포개져 누운 종이 7장이 앞줄부터 차례로 일어난다. 띠는 없다(건물 장면은 종이가 저절로 일어난다). 옛 건물이 지금 건물로 바뀌는 장면, 글자, 원판, 덮개는 없다.
//
// (아래 R, G, P의 파일은 이 컷을 만들 때의 자료 폴더에 있던 것이고 이 저장소에는 없다)
// R = <제작 폴더>/<자료 폴더>/heungnyemun_report/report_text.txt (보고서 글자 인식본. 글자가 깨진 곳이 있다)
// G = <제작 폴더>/<자료 폴더>/primary_docs/extracted_txt/kr_155297723_2008_ghm_base_att0.hwp.txt
// P = <제작 폴더>/<자료 폴더>/photo/geunjeong (사진마다의 출처와 공식 글은 P/대장.md 1절, 2-1절, 2-2절)
// 넣은 건물, 차례, 모양의 근거
//   차례(남 → 북): 광화문 → 흥례문 → 근정문 → 근정전
//        R 3666행 「홍례푼은 광효딴을 통과썩 근정전a로 향하는 첫 변쩌 궐문으로 이 용융 들어서연 어구흉 가로정러 영제교가 놓여 있고」
//        R 3667행 「영제교 너어로 근정문이 바라보얀다 흉해문 권역의 건을틀과 구조융들응 초선총독부칭사 건립을 워헤 일체에 의해」
//        읽은 뜻: 광화문을 지나 근정전으로 가는 첫째 문이 흥례문이고, 그 안쪽 영제교 너머에 근정문이 있다
//        배치 그림: <제작 폴더>/<자료 폴더>/assets_real/12_vworld_gyeongbokgung_labeled_map.jpg (마당 남쪽에 「흥례문」, 북쪽에 「근정문」 글자)
//        P/대장.md 40행 「근정문 주변으로는 행각(行閣)이 연결되어 근정전을 둘러싸고 있다.」, 49행 「근정문은 경복궁의 중심 건물인 근정전의 남문으로 좌우에 행각이 둘러싸고 있다.」
//   광화문과 좌우의 담: …/assets_real/08_woldae_2024.jpg (홍예 3개가 뚫린 흰 석축, 그 위 지붕 2단의 누각, 좌우로 이어진 담과 담 위의 기와)
//        G 25행 「높이 7m의 석축과 13m의 목조누각으로 시공된다」, 26행 「3개 홍예문의 기단을 설치중이며」
//   흥례문과 행각: …/assets_real/07_heungnyemun_now.jpg, R 1294행 「중충, 정연 3간,측면 2간, 다포양식(외5포 내7포), 1고주5량가. 우진각지팡」(읽은 뜻: 2층, 정면 3칸)
//   근정문: P/geunjeongmun_front_2_RPTC_KOGL1.jpg, P/geunjeongmun_front_1_khs_2021070116083300.jpg, P/geunjeongmun_front_5_khs_openapi_main.jpg, P/geunjeongmun_front_6_khs_1613974.jpg
//        사진에서 가져온 것: 지붕 2단, 정면 3칸(기둥 4개, 가운데 칸이 조금 넓다), 칸마다 문짝(front_6은 닫혀 있다), 위층 벽의 작은 창 한 줄(front_2에서 12개 안팎),
//          위 지붕은 정면에서 윗변이 처마 끝 가까이까지 거의 평평하고 처마 끝이 올라간다, 아래 지붕은 위층 벽 둘레를 두른 처마, 낮은 돌 기단과 앞 계단 3곳.
//          비(기둥 밑에서 용마루 위까지 H): 아래 처마 끝 사이 1.86～1.88H, 위 처마 끝 사이 1.68～1.71H, 위층 벽 약 0.92H, 모서리 기둥 사이 1.10H,
//          기둥 위 0.32H, 아래 처마 아랫변 0.47H, 위층 창 0.60～0.66H, 위 처마 아랫변 0.80～0.83H, 위 처마 끝 0.95H
//        글자로 확인한 것: P/대장.md 47행 「근정문은 앞면 3칸·옆면 2칸의 2층 건물로, 지붕은 앞면에서 볼 때 사다리꼴을 한 우진각지붕이다.」
//          (공식 글이 적은 정면 모양과 사진에서 읽은 윤곽이 다르다. 사진(front_2, front_6)에서는 위 지붕의 윗변이 처마 끝 가까이까지 거의 평평하게 보이고, 그림은 사진을 따랐다), 51행 「근정문은 현존하는 조선시대 궁궐 정전의 남문 중 유일하게 2층 건물로 지어져서」
//   근정문의 좌우 행각: 근정문 사진 4장과 같다
//        사진에서 가져온 것: 단층, 기와지붕, 붉은 기둥, 아래는 밝은 벽돌 벽, 위는 붉은 벽에 모서리를 비스듬히 자른 네모 창이 칸마다 1개, 처마 밑 단청 띠,
//          근정문 바로 옆의 밝은 벽돌 벽과 그 바깥의 문(현판 「月華門」, 「日華門」). 행각 높이는 근정문 높이의 약 0.49(front_5)
//        글자로 확인한 것: P/대장.md 50행 「남행각이 연결되는 곳에 일화문(日華門)과 월화문(月華門)이 있고」, 「벽에 만든 창의 형태는 사각형의 모서리를 사선으로 처리한 것이 특이하다.」
//   근정전: P/geunjeongjeon_front_4_RPTC_KOGL1.jpg, P/geunjeongjeon_front_1_BasileMorin_CC-BY-SA-4.0.jpg, P/geunjeongjeon_front_2_Blmtduddl_CC-BY-SA-3.0.jpg, P/geunjeongjeon_front_7_khs_2021062917265903.jpg
//        사진에서 가져온 것: 지붕 2단, 정면 5칸(기둥 6개, 가운데 칸이 가장 넓다), 칸마다 문(front_4·7은 모두 닫혀 있다), 위층 벽의 작은 창 한 줄(front_1에서 15～16개),
//          위 지붕은 정면에서 가운데 용마루가 높고 양쪽이 한 단 낮다(용마루는 위 처마 폭의 약 0.5), 월대 2단과 단마다 돌 난간, 두 단 모두 가운데 계단.
//          비(위 월대 위 기둥 밑에서 용마루 위까지 H): 아래 처마 끝 사이 2.36～2.40H, 위 처마 끝 사이 2.16～2.20H, 모서리 기둥 사이 1.68H, 위층 벽 약 1.48H,
//          기둥 위 0.22～0.25H, 아래 처마 아랫변 0.36～0.38H, 위층 벽 0.51～0.585H, 위 처마 아랫변 0.73H, 낮은 단 0.88H, 월대 두 단의 높이 합 약 0.29H(front_2)
//        글자로 확인한 것: P/대장.md 35행 「앞면 5칸·옆면 5칸 크기의 2층 건물로 지붕은 옆면에서 볼 때 여덟 팔(八)자 모양인 팔작지붕이다.」,
//          37행 「건물의 기단인 월대의 귀퉁이나 계단 주위 난간기둥에 훌륭한 솜씨로 12지신상을 비롯한 동물상들을 조각해 놓았다.」, R 3594행 「근정전 월대보수」
//   미확인: 모든 건물의 치수(자료에 치수가 없다. 건물 안의 비는 위 사진에서 눈으로 읽은 값이다).
//           건물 사이의 크기 비(두 건물이 한 사진에 같이 나온 사진이 없다). 근정전을 근정문보다 크게, 뒤 줄일수록 높게 한 것은 화면에서 앞 줄에 가리지 않게 하려고 정한 것이다.
//           근정전 월대의 폭: 사진에서는 아래 단이 위 단의 약 1.5배, 위 단이 아래 처마 폭의 1.3～1.5배인데, 카드 폭(262mm)에 넣으려고 아래 단을 위 단의 약 1.28배로 줄였다.
//           월대의 높이도 사진(약 0.29H)보다 낮게(약 0.19H) 그렸다. 근정문 행각의 칸 수(사진에서 끝까지 보이지 않는다. 문 바깥에 3칸만 그렸다).
//           색: 근정문, 행각, 근정전 사진에서는 색을 뽑지 않았다. 아래 색 줄(흥례문 사진에서 뽑은 번호)을 그대로 썼다. 근정전의 초록 살문과 위층 창은 문 색(BROWN)으로 붙였다.
//   넣지 않은 것: 영제교와 어구, 유화문, 기별청, 근정전 둘레의 동·서·북 행각, 근정문 앞 계단 사이의 돌판, 품계석.
import { rect, smooth, seg } from '/engine/pm.js';
import { makeLayers, saek, tileRoof as roof, roofPoly, roofRight, mirror, archPts, grid } from '/engine/layers.js';

const WHITE = '#ffffff', TABW = '#ffffff', SKY = '#ffffff';
// 궁궐 색은 s5의 흥례문 사진에서 뽑은 색에 nearSaek로 가장 비슷한 번호를 그대로 쓴다. 광화문, 근정문, 근정전 사진에서는 따로 뽑지 않았다
const SLATE = saek(21), RED = saek(1), TEAL = saek(7), STONE = saek(20), BROWN = saek(21); // 기와, 기둥과 벽, 지붕 밑 띠, 돌, 문. 「붉은 벽·기둥」과 「초록 단청」은 색 이름으로 부르는 곳이어서 nearSaek(색, { gallae }) → 1(앞 번호 12), 7(앞 번호 20)
// 흰 종이 두께, 색종이 두께, 색종이를 흰 종이에서 띄운 틈, 누웠을 때 종이 사이의 높이 차이
const TB = 0.6, TA = 0.2, GAP = 0.35, LAY = 1.9, N = 7;

// ---- 근정문과 근정전의 기와지붕 1단
// yb 처마 아랫변 가운데의 높이, H 처마 끝의 반 폭, up 처마 끝이 올라간 높이, yt 지붕 윗변의 높이, te 윗변이 끝나는 x,
// sh 팔작지붕이면 [양쪽 낮은 단의 높이, 용마루 반 길이](근정전 위 지붕), 아니면 null(윗변이 처마 끝 가까이까지 평평하다. 근정문 위 지붕과 두 건물의 아래 지붕)
const eaveY = (yb, H, up, m) => (x) => yb - m + up * Math.pow(Math.abs(x) / (H + m), 2.4);
// 흰 종이 윤곽의 오른쪽(아래에서 위로). x0은 처마 아랫변이 시작하는 x, m은 흰 종이의 여백
const tierSide = (yb, H, up, yt, te, sh, x0, m) => {
  const f = eaveY(yb, H, up, m), Hm = H + m, p = [];
  for (let i = 0; i <= 8; i++) { const x = x0 + (Hm - x0) * i / 8; p.push([x, f(x)]); }
  p.push([Hm, yb + up + 1.2 + m]);
  if (sh) p.push([te + m, sh[0] + m], [sh[1] + 0.06 * H + m, sh[0] + m], [sh[1] + m, yt + m]); else p.push([te + m, yt + m]);
  return p;
};
// 지붕 색종이 1장의 점
const tierPoly = (yb, H, up, yt, te, sh) => {
  const f = eaveY(yb, H, up, 0), bot = [];
  for (let i = -12; i <= 12; i++) bot.push([H * i / 12, f(H * i / 12)]);
  const r = [[H, yb + up + 1.2], ...(sh ? [[te, sh[0]], [sh[1] + 0.06 * H, sh[0]], [sh[1], yt]] : [[te, yt]])];
  return [...bot, ...r, ...r.slice().reverse().map(([x, y]) => [-x, y])];
};
const fx = (pts, s) => (s > 0 ? pts : pts.map(([x, y]) => [-x, y]).reverse()); // 오른쪽 조각을 왼쪽으로 뒤집는다
const fr = (rings, s) => rings.map((r) => fx(r, s));
// 모서리를 비스듬히 자른 네모(행각의 창)
const oct = (cx, cy, w, h, c) => [[cx - w / 2 + c, cy - h / 2], [cx + w / 2 - c, cy - h / 2], [cx + w / 2, cy - h / 2 + c], [cx + w / 2, cy + h / 2 - c],
  [cx + w / 2 - c, cy + h / 2], [cx - w / 2 + c, cy + h / 2], [cx - w / 2, cy + h / 2 - c], [cx - w / 2, cy - h / 2 + c]];

export default {
  title: '색종이 팝업 — 경복궁의 남북 축', duration: 8.5,
  stage: { W: 262, D: 250, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330] },
  cameras: [
    { fov: 16, az: 8, el: 34, dist: 705, target: [0, 24, 30] },     // 카드 전체 화면. 근정문과 근정전이 앞 줄에 덜 가리게 위에서 보는 각도를 21도에서 34도로 올리고 거리와 보는 점을 옮겼다
    { fov: 22, az: 24, el: 15, dist: 235, target: [-24, 17, 60] },  // 가까운 화면: 광화문 앞의 카드에 붙인 부분과 접힌 선, 그 뒤의 종이들
  ],
  shotAt: (t) => (t >= 5.6 ? 1 : 0),
  build(S) {
    // 종이 1장. idx 0이 맨 앞 종이. 종이와 카드에 붙인 부분과 색종이, 기와지붕 2단의 전각을 만드는 것은 engine/layers.js가 한다
    const LY = makeLayers(S, { TB, TA, GAP, LAY });
    const layer = (name, outline, zh, idx) => LY.back(name, outline, zh, N - 1 - idx);
    const hall = (name, zh, idx, o) => LY.tiledHall(name, zh, N - 1 - idx, o, { stone: STONE, red: RED, brown: BROWN, teal: TEAL, slate: SLATE });
    const wings = (name, zh, idx, half, h) => layer(name, rect(2 * half, h, -half, 0), zh, idx)
      .add('base', rect(2 * half, h * 0.14, -half, 0.9), STONE).add('wall', rect(2 * half, h * 0.36, -half, 1.0 + h * 0.14), RED)
      .add('roof', [[-half, h * 0.56], [half, h * 0.56], [half, h * 0.64], [half - 2.5, h - 0.8], [-half + 2.5, h - 0.8], [-half, h * 0.64]], SLATE);

    // 근정문의 좌우 행각. 가운데는 근정문 자리여서 낮게 오리고 근정문 앞 계단만 남긴다.
    // half 행각 끝의 x, h 용마루 높이, c 근정문 자리의 반 폭, s0 가운데에 남긴 높이, brick 근정문 옆 벽돌 벽의 폭, door 행각 안의 문(월화문, 일화문)이 있는 칸의 폭, bays 그 바깥의 칸 수
    const gwings = (name, zh, idx, o) => {
      const { half, h, c, s0, brick, door, bays } = o, ye = h * 0.68, yb = h * 0.58, yw = h * 0.34;
      const L = layer(name, mirror([[half, 0], [half, ye], [half - 3, h], [c, h], [c, s0]]), zh, idx);
      L.add('steps', rect(2 * c - 1.8, s0 - 1.3, -c + 0.9, 0.9), STONE);
      const bw = (half - 0.9 - (c + brick + door)) / bays;
      for (const s of [1, -1]) {
        const tg = s > 0 ? 'e' : 'w', x1 = c + brick + door;
        L.add(`roof_${tg}`, fx([[c + 0.9, ye + 0.3], [half - 0.9, ye + 0.3], [half - 3.6, h - 0.9], [c + 0.9, h - 0.9]], s), SLATE);
        L.add(`band_${tg}`, fx(rect(half - c - 1.8, ye - yb - 0.4, c + 0.9, yb + 0.1), s), TEAL);
        const holes = []; for (let i = 0; i < bays; i++) holes.push(oct(x1 + (i + 0.5) * bw, h * 0.46, bw * 0.5, h * 0.15, bw * 0.12));
        L.add(`wall_${tg}`, fr([rect(half - c - 1.8, yb - 1.0, c + 0.9, 0.9), ...holes], s), RED);
        L.add(`brick_${tg}`, fx(rect(brick - 1.2, yb - 1.6, c + 0.9, 1.2), s), STONE, 2);   // 근정문 옆 벽돌 벽
        L.add(`door_${tg}`, fx(rect(door - 2.4, yb * 0.86 - 1.2, c + brick + 1.2, 1.2), s), BROWN, 2); // 월화문(서), 일화문(동)
        for (let i = 0; i < bays; i++) L.add(`panel_${tg}${i}`, fx(rect(bw - 1.8, yw - 1.2, x1 + i * bw + 0.9, 1.2), s), STONE, 2); // 칸마다 아래 벽돌 벽. 그 사이로 붉은 기둥이 남는다
      }
      return L;
    };
    // 근정문. 정면 3칸, 위층 창 12개, 위 지붕은 윗변이 평평하다
    const gate = (name, zh, idx, Hb, B) => {
      const k = (v) => v * Hb, y = (f) => B + k(f), m = 0.9, bb = k(0.62), bw = k(0.58), w2 = k(0.47);
      const r1 = [y(0.47), k(0.93), k(0.145), y(0.62), k(0.80)], r2 = [y(0.80), k(0.84), k(0.15), y(1.0), k(0.79)];
      const L = layer(name, mirror([[bb + m, 0], [bb + m, B], [bw + m, B], ...tierSide(...r1, null, bw + m, m), [w2 + m, y(0.62) + m], ...tierSide(...r2, null, w2 + m, m)]), zh, idx);
      L.add('base', rect(2 * bb, B - 1.1, -bb, 0.9), STONE);
      const cols = [-0.55, -0.193, 0.193, 0.55].map(k), cw = k(0.045);
      for (let i = 0; i < 3; i++) { const a = i === 0 ? cols[0] - cw / 2 : cols[i], b = i === 2 ? cols[3] + cw / 2 : cols[i + 1]; L.add(`door${i}`, rect(b - a, k(0.32), a, B + 0.2), BROWN); }
      cols.forEach((cx, i) => L.add(`col${i}`, rect(cw, k(0.32), cx - cw / 2, B + 0.2), RED, 2));
      L.add('band1', rect(2 * bw - 2, k(0.125), -bw + 1, y(0.33)), TEAL).add('roof1', tierPoly(...r1, null), SLATE);
      L.add('wall2', [rect(2 * w2 - 1.8, k(0.05), -w2 + 0.9, y(0.62) + 0.3), ...grid(-w2 + 0.9, y(0.62) + 0.3, 2 * w2 - 1.8, k(0.05), 1, 12, k(0.035), k(0.028))], RED);
      L.add('band2', rect(2 * w2 - 1.8, k(0.11), -w2 + 0.9, y(0.67) + 0.5), TEAL).add('roof2', tierPoly(...r2, null), SLATE);
      return L;
    };
    // 근정전. 월대 2단(아래 단 반 폭 LH, 위 단 반 폭 UH, 가운데 계단 반 폭 sg) 위에 정면 5칸, 위층 창 15개, 위 지붕은 가운데가 높은 팔작지붕
    const rail = (L, nm, x0, x1, y0, h) => { const n = Math.max(1, Math.round((x1 - x0) / 4.5)), pw = (x1 - x0) / n, holes = [];
      for (let i = 0; i < n; i++) holes.push(rect(pw - 1.3, h * 0.42, x0 + i * pw + 0.65, y0 + h * 0.18));
      L.add(nm, [rect(x1 - x0, h, x0, y0), ...holes], STONE); };
    const hallJ = (name, zh, idx, Hb, o) => {
      const { LH, UH, sg } = o, k = (v) => v * Hb, m = 0.9, B = 12.6, y = (f) => B + k(f), bw = k(0.86), w2 = k(0.74);
      const r1 = [y(0.37), k(1.19), k(0.11), y(0.52), k(1.07)], r2 = [y(0.73), k(1.09), k(0.135), y(1.0), k(1.03), [y(0.885), k(0.55)]];
      const L = layer(name, mirror([[LH + m, 0], [LH + m, 7.4], [UH + m, 7.4], [UH + m, B], [bw + m, B], ...tierSide(...r1, null, bw + m, m), [w2 + m, y(0.52) + m], ...tierSide(...r2, w2 + m, m)]), zh, idx);
      L.add('face0', rect(2 * LH, 3.8, -LH, 0.9), STONE).add('face1', rect(2 * UH, 3.0, -UH, 7.2), STONE);   // 월대 아래 단과 위 단의 돌 면
      L.add('stair0', rect(2 * sg, 3.0, -sg, 1.3), STONE, 2).add('stair1', rect(1.6 * sg, 2.4, -0.8 * sg, 7.5), STONE, 2); // 가운데 계단
      rail(L, 'rail0w', -LH, -sg - 0.5, 5.0, 1.9); rail(L, 'rail0e', sg + 0.5, LH, 5.0, 1.9);                     // 아래 단의 돌 난간
      rail(L, 'rail1w', -UH, -0.8 * sg - 0.5, 10.4, 1.9); rail(L, 'rail1e', 0.8 * sg + 0.5, UH, 10.4, 1.9);       // 위 단의 돌 난간
      const cols = [-0.84, -0.51, -0.195, 0.195, 0.51, 0.84].map(k), cw = k(0.04);
      for (let i = 0; i < 5; i++) { const a = i === 0 ? cols[0] - cw / 2 : cols[i], b = i === 4 ? cols[5] + cw / 2 : cols[i + 1]; L.add(`door${i}`, rect(b - a, k(0.24), a, B + 0.2), BROWN); }
      cols.forEach((cx, i) => L.add(`col${i}`, rect(cw, k(0.24), cx - cw / 2, B + 0.2), RED, 2));
      L.add('band1', rect(2 * bw - 2, k(0.105), -bw + 1, y(0.25)), TEAL).add('roof1', tierPoly(...r1, null), SLATE);
      L.add('wall2', rect(2 * w2 - 1.8, k(0.065), -w2 + 0.9, y(0.52) + 0.3), RED);
      const uc = [-0.72, -0.44, -0.168, 0.168, 0.44, 0.72].map(k), ww = k(0.045), wh = k(0.035);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const cx = uc[i] + (uc[i + 1] - uc[i]) * (j + 1) / 4; L.add(`win${i}${j}`, rect(ww, wh, cx - ww / 2, y(0.52) + 0.3 + (k(0.065) - wh) / 2), BROWN, 2); }
      L.add('band2', rect(2 * w2 - 1.8, k(0.13), -w2 + 0.9, y(0.585) + 0.6), TEAL).add('roof2', tierPoly(...r2), SLATE);
      return L;
    };

    // 1줄: 광화문의 석축과 좌우의 담(앞 종이), 석축 위의 누각(뒤 종이)
    const L0 = layer('gwang_wall', mirror([[125, 0], [125, 11], [36, 11], [36, 18.4]]), 80, 0);
    L0.add('parapet', rect(70, 2.2, -35, 15.4), STONE);
    [-21, 0, 21].forEach((cx, i) => L0.add(`arch${i}`, archPts(cx, 0.9, i === 1 ? 11 : 9.5, i === 1 ? 11.5 : 10.5), BROWN));
    for (const sx of [-1, 1]) L0.add(`cap${sx}`, rect(88, 2.6, sx > 0 ? 36.8 : -124.8, 7.8), SLATE).add(`foot${sx}`, rect(88, 1.8, sx > 0 ? 36.8 : -124.8, 0.9), STONE);
    const g1 = roof(20.4, 40, 26, 7.5, 2.6), g2 = roof(34.2, 34, 13, 8.5, 2.6), g1m = roof(20.4, 40, 26, 7.5, 2.6, 0.9), g2m = roof(34.2, 34, 13, 8.5, 2.6, 0.9);
    const L1 = layer('gwang_tower', mirror([[30, 0], ...roofRight(g1m, 30), [22.9, g1m.topc[5][1]], ...roofRight(g2m, 22.9)]), 71, 1);
    L1.add('band1', rect(56, 1.7, -28, 18.6), TEAL).add('roof1', roofPoly(g1), SLATE).add('wall2', rect(44, 3, -22, 28.6), RED).add('band2', rect(44, 1.9, -22, 32), TEAL).add('roof2', roofPoly(g2), SLATE);
    // 2줄: 흥례문의 행각(앞 종이)과 흥례문(뒤 종이)
    const L2 = wings('heung_wings', 46, 2, 118, 22);
    const L3 = hall('heungnyemun', 36, 3, { s: 1.0, bw: 42, w2: 24, r1half: 50, r1top: 30, r2half: 38, r2top: 15, cols: [-39, -13, 13, 39] });
    // 3줄: 근정문의 행각(앞 종이)과 근정문(뒤 종이). 행각 높이는 근정문 높이(기둥 밑에서 용마루까지 60mm)의 약 0.49(front_5)
    const L4 = gwings('geun_wings', 6, 4, { half: 112, h: 29.4, c: 39.6, s0: 3.0, brick: 10.2, door: 17.4, bays: 3 });
    const L5 = gate('geunjeongmun', -4, 5, 60, 3.4);
    // 4줄: 근정전(월대 2단 위)
    const L6 = hallJ('geunjeongjeon', -44, 6, 65, { LH: 118, UH: 92, sg: 7 });
    const Ls = [L0, L1, L2, L3, L4, L5, L6];

    return (t) => {
      const p = 24 * smooth(seg(t, 0.5, 4.2));
      const ang = Ls.map((L, i) => { const a = 90 * smooth(seg(p, i * 2.6, i * 2.6 + 8.4)); L.set(a); return +a.toFixed(1); }); // 앞 종이부터 일어난다
      return { layers: ang };
    };
  },
};
