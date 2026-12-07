// 색종이 화면 표본 — 조선총독부 청사 종이가 눕고 흥례문 종이가 일어난다(8초)
//
// 화면: 흰 카드 위에 건물 앞모습을 오린 납작한 종이가 앞, 가운데, 뒤로 간격을 두고 세워진다. 건물마다 종이 3장.
//       종이의 바탕은 흰 종이이고, 지붕·기둥·문·창·기단은 색종이 조각을 한 종이 덧붙인 것이다(인쇄한 그림, 윤곽선, 무늬는 없다).
//       종이마다 아래에 카드에 붙인 부분이 있고, 카드에 붙인 부분과 종이가 만나는 곳이 접힌 선이다.
// 움직임: 처음에 조선총독부 청사 종이 3장이 세워져 있다. 청사 종이가 뒤로 눕고, 그 뒤에 누워 있던 흥례문 종이 3장이 일어난다.
// 글자, 연도 원판, 덮개는 없다. 띠는 없다(건물 장면은 종이가 저절로 일어난다).
// 색종이는 엔진 기본값의 얇은 단면 색종이이고 띄우는 틈은 0.35mm다. 흥례문의 기둥은 문 가장자리 위에, 띠는 벽 윗변 위에 겹쳐 붙였다. 꼭짓점은 엔진이 가위로 오린 모양으로 옮긴다.
//
// 건물의 정면을 본 자료
//   흥례문: <제작 폴더>/<자료 폴더>/assets_real/07_heungnyemun_now.jpg
//           사진에서 가져온 것: 지붕 2단(위 지붕이 작다), 처마 끝이 올라간 곡선, 지붕 밑의 푸른 띠, 붉은 기둥 4개와 문 3칸, 돌 기단, 좌우로 길게 이어진 낮은 행각(붉은 벽, 회색 지붕, 돌 기단)
//   조선총독부 청사: 같은 폴더 04_chongdokbu_front.jpg (파일 이름은 정면이지만 비스듬히 찍은 사진이다)
//           사진에서 가져온 것: 가운데의 돔과 그 위의 작은 탑, 돔을 받치는 몸통, 가로로 긴 몸에 줄지어 난 창 3줄, 양 끝이 조금 높은 것, 가운데 현관의 기둥 줄, 아래 단
//   미확인: 치수와 비례(사진을 눈으로 보고 정했다), 청사의 창 수와 기둥 수, 흥례문 2층의 창. 흥례문의 색은 사진에서 부분마다 화소 중앙값을 뽑아 nearSaek로 25색 가운데 가장 비슷한 번호를 썼다.
//   글자로 확인한 것: 흥례문이 2층, 정면 3칸, 우진각지붕이라는 것(…/heungnyemun_report/report_text.txt 1294행 「중충, 정연 3간,측면 2간, 다포양식(외5포 내7포), 1고주5량가. 우진각지팡」의 읽은 뜻)
import { rect, smooth, seg } from '/engine/pm.js';
import { makeLayers, saek, tileRoof as roof, roofPoly, roofRight, mirror, arcPts } from '/engine/layers.js';

const WHITE = '#ffffff', TABW = '#ffffff', SKY = '#ffffff';
// 흥례문 사진(07_heungnyemun_now.jpg)에서 부분마다 뽑은 색에 nearSaek로 가장 비슷한 번호:
//   기와 #47423f → 21 검정, 문 기둥 #7f4f48 → 12 탁한갈색, 문짝 #341816 → 21 검정, 행각 벽 #995042 → 12 탁한갈색,
//   행각 기단 돌 #99826c → 20 밝은회색, 지붕 밑 단청(초록 쪽 화소) #737b54 → 20 밝은회색. 뽑은 곳과 값은 <제작 폴더>/<자료 폴더>/photo/heungnyemun_sampled.json
// 0.7.0 색 번호 예외: 사진에서 색 이름으로 부르는 곳은 그 갈래 안에서 가장 비슷한 번호 — 붉은 기둥과 행각 붉은 벽 nearSaek(#995042, 빨강) → 1, 지붕 밑 초록 단청 nearSaek(#737b54, 초록) → 7. 나머지는 가장 비슷한 번호 그대로
const SLATE = saek(21), RED = saek(1), TEAL = saek(7), STONE = saek(20), BROWN = saek(21); // 기와, 기둥과 벽, 지붕 밑 띠, 기단, 문
const OFFICE_STONE = saek(20); // 조선총독부 청사의 아랫단과 현관 계단. 금속인 곳이 아니어서 은색을 쓰지 않는다
const TB = 0.6, LAY = 1.6; // 흰 종이 두께, 누웠을 때 종이 사이의 높이 차이(기둥과 띠를 한 장 더 겹쳐 붙여 색종이 2장 값). 색종이 두께는 엔진 기본값
export default {
  title: '색종이 팝업 — 조선총독부 청사에서 흥례문으로', duration: 8,
  stage: { W: 250, D: 250, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.6, fill: 0.35 },
  cameras: [
    { fov: 14, az: 8, el: 31, dist: 698, target: [-6, 10, 46] },    // 카드 전체 화면
    { fov: 22, az: 20, el: 17, dist: 190, target: [-8, 22, -20] },  // 가까운 화면: 다 일어난 흥례문 종이
  ],
  shotAt: (t) => (t >= 5.4 ? 1 : 0),
  build(S) {
    // 종이 1장. idx 0이 맨 앞 종이, n은 그 건물의 장 수. 종이와 카드에 붙인 부분과 색종이를 만드는 것은 engine/layers.js가 한다
    const LY = makeLayers(S, { TB, GAP: 0.35, LAY, crease: ['#989698', 1.9, 0.45], darken: 0 });
    const layer = (name, outline, zh, idx, n) => LY.back(name, outline, zh, n - 1 - idx);

    // ---------------- 조선총독부 청사: 앞(현관), 가운데(긴 몸), 뒤(돔)
    const cA = layer('office_porch', [[-24, 0], [24, 0], [24, 27], [0, 32.5], [-24, 27]], 84, 0, 3);
    cA.add('steps', rect(48, 4, -24, 0), OFFICE_STONE).add('beam', rect(44, 2, -22, 23.4), OFFICE_STONE);
    [-16, -8, 0, 8, 16].forEach((cx, k) => cA.add(`gap${k}`, rect(5.4, 16, cx - 2.7, 6), SLATE));
    const cB = layer('office_body', mirror([[112, 0], [112, 34], [92, 34], [92, 30], [20, 30], [20, 36]]), 72, 1, 3);
    cB.add('base', rect(224, 5, -112, 0), OFFICE_STONE);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 23; k++) { const cx = -103.4 + k * 9.4; if (Math.abs(cx) < 26) continue; cB.add(`win${r}_${k}`, rect(4.4, 4.6, cx - 2.2, 8.2 + r * 7), SLATE); }
    const cC = layer('office_dome', mirror([[17, 0], [17, 44.5], ...arcPts(0, 44.5, 16.8, 0, 78, 10), [3.4, 67.2]]), 60, 2, 3);
    cC.add('dome', [...arcPts(0, 45, 15, 0, 180, 24)], SLATE).add('lantern', rect(5, 6.4, -2.5, 60.4), SLATE);
    [-10.2, -2.2, 5.8].forEach((x, k) => cC.add(`win${k}`, rect(4.4, 6.4, x, 36.6), SLATE));

    // ---------------- 흥례문: 앞(기단, 기둥 4개, 문 3칸), 가운데(지붕 2단과 2층), 뒤(좌우 행각)
    const rl = roof(20, 50, 30, 9, 3), ru = roof(38.2, 38, 15, 10, 3), rlm = roof(20, 50, 30, 9, 3, 0.9), rum = roof(38.2, 38, 15, 10, 3, 0.9);
    const gA = layer('gate_front', rect(84, 20.5, -42, 0), -16, 0, 3);
    gA.add('base', rect(84, 4, -42, 0), STONE);
    [-26, 0, 26].forEach((cx, k) => gA.add(`door${k}`, rect(24.2, 11.8, cx - 12.1, 4.2), BROWN)); // 문을 먼저 붙이고
    [-39, -13, 13, 39].forEach((cx, k) => gA.add(`col${k}`, rect(3, 16.1, cx - 1.5, 4.2), RED, 2)); // 기둥을 문 가장자리 위에 겹쳐 붙인다(0.6mm씩)
    const gB = layer('gate_roofs', mirror([[41, 0], ...roofRight(rlm, 41), [24.9, rlm.topc[5][1]], ...roofRight(rum, 24.9)]), -28, 1, 3);
    gB.add('wall1', rect(78, 13, -39, 4), RED).add('band1', rect(76, 2.6, -38, 16.4), TEAL, 2).add('roof1', roofPoly(rl), SLATE) // 띠는 벽 윗변 위에 겹쳐 붙인다
      .add('wall2', rect(48, 5.6, -24, 29.7), RED).add('band2', rect(48, 2.4, -24, 34.7), TEAL, 2).add('roof2', roofPoly(ru), SLATE);
    const gC = layer('gate_wings', rect(236, 21.6, -118, 0), -40, 2, 3);
    gC.add('base', rect(236, 3, -118, 0), STONE).add('wall', rect(236, 8.6, -118, 3.2), RED)
      .add('roof', [[-118, 12.1], [118, 12.1], [118, 14], [115.5, 20.8], [-115.5, 20.8], [-118, 14]], SLATE);

    const TRAVEL = 24; // 진행 값 p의 끝 값. 종이의 각도는 p의 구간으로 준다
    return (t) => {
      const p = TRAVEL * smooth(seg(t, 0.6, 3.6));
      // 청사는 뒤 종이부터 눕는다(누우면 앞 종이가 위에 포개진다). 흥례문은 앞 종이부터 일어난다(누웠을 때 앞 종이가 위에 있다)
      const down = (a, b) => 90 - 90 * smooth(seg(p, a, b)), up = (a, b) => 90 * smooth(seg(p, a, b));
      const o = [down(3, 15), down(1.5, 13.5), down(0, 12)], g = [up(7, 19), up(9, 21), up(12, 24)];
      cA.set(o[0]); cB.set(o[1]); cC.set(o[2]);
      gA.set(g[0]); gB.set(g[1]); gC.set(g[2]);
      return { office: o.map((v) => +v.toFixed(1)), gate: g.map((v) => +v.toFixed(1)) };
    };
  },
};
