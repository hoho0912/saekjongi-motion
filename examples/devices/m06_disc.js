// 장치 6 — 창 1개 밑에서 원판 돌리기 (새 화면)
// 흰 원판이 축을 중심으로 돌고, 덮은 종이의 창으로 원판에 붙인 색종이 동그라미가 노랑 → 연파랑 → 밝은회분홍으로 바뀌고 동그라미 위의 연도(1910 → 1960 → 2010)가 바뀌어 보인다.
// 앞 표본은 원판에 숫자를 인쇄했다. 새 화면은 인쇄를 하지 않으므로 숫자 대신 색종이 동그라미를 붙였다.
// 띠를 넣었다.
//   원판의 가장자리는 카드 오른쪽 밖으로 나와 있고(카드 가장자리 x 150, 원판 끝 x 164), 덮은 종이는 x 140에서 끝난다.
//   띠는 카드 오른쪽 가장자리를 따라(x 144) 앞으로 나온다. 띠 끝의 핀이 원판의 지름 방향 홈(덮은 종이 밖, 축에서 24～39mm)을 지나,
//   띠가 나오면 핀이 홈을 밀어 원판이 돈다. 원판의 각도 = atan((5 - 핀의 z) / 26)(축에서 띠의 줄까지 26mm). 원판은 띠 위를 지나가게 0.75mm 띄웠다.
//   창과 색종이 동그라미는 축의 왼쪽(띠의 반대쪽)으로 옮겼다. 원판이 도는 동안 동그라미가 덮은 종이 밖(x 140보다 오른쪽)으로 나오지 않는다.
// 동그라미마다 검정 색종이로 오린 연도(numberShape, 높이 5.8mm)를 한 장 더 붙였다(ply 2). 연도는 창에 왔을 때 바로 서서 읽히게 동그라미마다 돌려 붙인다.
//   동그라미의 색은 검정 숫자가 읽히게 밝은 색(4 노랑, 17 연파랑, 16 밝은회분홍)으로 바꾸고 반지름을 8 → 9mm로 늘렸다(연도 네 글자가 동그라미 안에 든다. 옆 동그라미는 창 밖에 머문다).
//   연도 1910, 1960, 2010은 시험 값이다(실제 장소의 연도가 아니다). 창은 원판보다 약 1.8mm 높아 비스듬히 보면 옆 동그라미가 창 위쪽에 비쳐서 창의 세로를 20 → 14mm로 줄였다.
// 값: 도는 각도 90도(+45도 → -45도), 동그라미 3개를 45도 간격, 덮은 종이의 오른쪽 끝 x 140, 띠의 x 144·폭 6mm, 원판 높이 0.75mm,
//   덮은 종이 높이 2.6mm(받침 2.5mm), 홈 폭 3.2mm, 핀 반지름 1.2, 핀 머리 반지름 2.0, 원판 밑 가운데 받침 반지름 6.
import { flat, rect, circle, roundRect, smooth, seg, rad } from '/engine/pm.js';
import { makeLayers, paperStage, PAL, saek, numberShape } from '/engine/layers.js';
const { WHITE, BRICK, OCHRE, TEAL, INK } = PAL;
const YEARS = ['1910', '1960', '2010'], H = 5.8, YW = 4 * 0.6 * H + 3 * 0.15 * H; // 연도와 글자 높이, 연도의 폭
const CX = 118, CZ = 5, R = 46, RT = 27, XL = 144, DL = XL - CX, A0 = 45, A1 = -45;
const zOf = (ry) => CZ - DL * Math.tan(rad(ry)); // 원판 각도 ry일 때 홈이 띠의 줄과 만나는 z
export default {
  title: '창 1개 밑에서 원판 돌리기', duration: 3, stage: paperStage(),
  cameras: [{ az: 12, el: 44, dist: 620, target: [14, 4, 8] }],
  build(S) {
    const LY = makeLayers(S), cols = [saek(4), saek(17), saek(16)];
    const S0 = DL - 1.8, S1 = DL / Math.cos(rad(A0)) + 1.8;
    const disc = LY.white('disc', [circle(R, 96, 0, 0, 1.0, 24), circle(2.2, 24), roundRect(S1 - S0, 3.2, 1.6, S0, -1.6, 4)], 0.8);
    // 동그라미 k는 원판이 A0 - 45k도일 때 창(축의 왼쪽, 세계 각도 180도)에 온다
    // 연도 k는 창(축 기준 (-RT, 0))에 바로 선 모양으로 짜서, 원판의 각도 A0 - 45k만큼 거꾸로 돌려 원판에 붙인다
    for (let k = 0; k < 3; k++) {
      const a = rad(180 - A0 + 45 * k), f = rad(45 * k - A0), rot = ([x, y]) => [x * Math.cos(f) - y * Math.sin(f), x * Math.sin(f) + y * Math.cos(f)];
      LY.stick(disc, `dot${k}`, circle(9, 32, RT * Math.cos(a), RT * Math.sin(a)), cols[k]);
      numberShape(YEARS[k], H).forEach((r, i) => LY.stick(disc, `year${k}_${i}`, r.map((ring) => ring.map(([x, y]) => rot([x - RT - YW / 2, y - H / 2]))), INK, { ply: 2 }));
    }
    // 덮은 종이: 창 1개(축의 왼쪽 27mm)와 축 구멍 1개. x 44～140
    const cover = LY.white('cover', [rect(96, 110), rect(22, 14, (CX - RT - 44) - 11, 55 - 7), circle(2.2, 24, 74, 55)]);
    LY.stick(cover, 'top', [rect(90, 104, 3, 3), rect(24.4, 16.4, (CX - RT - 44) - 12.2, 55 - 8.2), circle(6, 32, 74, 55)], INK);
    cover.set(flat(44, 2.6, 60));
    for (const [k, lx, ly] of [[0, 1, 1], [1, 88, 1], [2, 1, 102], [3, 88, 102]]) LY.white(`spacer${k}`, rect(7, 7), 2.5).set(flat(44 + lx, 0.05, 60 - ly));
    LY.white('hub', [circle(6, 32), circle(2.2, 24)], 0.65).set(flat(CX, 0.05, CZ));
    S.piece({ name: 'axle', pts: circle(1.6, 20), t: 3.2, color: INK }).set(flat(CX, 0.05, CZ));
    S.piece({ name: 'axle_head', pts: circle(4.5, 32), t: 0.7, color: INK }).set(flat(CX, 3.3, CZ));
    const pin = S.piece({ name: 'strip_pin', pts: circle(1.2, 16), t: 0.95, color: INK });
    const head = S.piece({ name: 'strip_pinhead', pts: circle(2.0, 24), t: 0.4, color: INK });
    const Z0 = zOf(A0), TRAVEL = zOf(A1) - Z0;
    const st = S.strip({ edge: 'front', at: XL, len: S.D / 2 - (Z0 - 5), rest: 22, width: 6, color: WHITE, ink: BRICK });
    return (t) => {
      const p = TRAVEL * smooth(seg(t, 0.4, 2.2)), zp = Z0 + p, ry = Math.atan2(CZ - zp, DL) * 180 / Math.PI;
      st.set(p); pin.set(flat(XL, 0.65, zp)); head.set(flat(XL, 1.6, zp));
      disc.set(flat(CX, 0.75, CZ, ry));
      const r = Math.hypot(XL - CX, zp - CZ); // 핀이 축에서 떨어진 거리. 홈 [S0 + 1.2, S1 - 1.2] 안이어야 이어진 것이다
      return { turn: +(A0 - ry).toFixed(3), disc: +ry.toFixed(3), pull: +p.toFixed(3), r: +r.toFixed(3), slot: [+S0.toFixed(2), +S1.toFixed(2)], inSlot: r >= S0 + 1.2 && r <= S1 - 1.2 };
    };
  },
};
