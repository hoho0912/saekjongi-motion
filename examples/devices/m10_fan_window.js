// 장치 10 — 부채 모양 창 밑에서 원판 돌리기 (새 화면)
// 부채 2장이 서로의 틈으로 엇갈려 들어가, 다 돈 뒤에는 창 안이 모두 다른 색으로 바뀐다. 띠를 넣었다.
// 짜임
//   덮은 종이에 반원 모양의 창 1개(축에서 12～37mm, 카메라 쪽 절반)가 뚫려 있다.
//   부채 A(고정, 청록 색종이 날개 6장)와 부채 B(돈다, 황토색 색종이 날개 7장)가 축에 꽂혀 있다. 날개는 30도짜리 부채 모양이고, 날개마다 높이가 다르다.
//   높이는 아래에서 B1, A1, B2, A2, …, B6, A6, B7이다. 처음에 B의 날개 k는 A의 날개 k 바로 밑에 숨어 있다.
//   띠가 나오면 B가 30도 돌아, 날개 k는 A의 날개 k와 k-1 사이의 틈으로 들어가 A의 날개 k-1 위를 덮는다. 다 돌면 창 안은 모두 B의 날개다.
//   B의 날개 1장은 높이가 A의 날개 k-1과 k 사이여서, 도는 동안 다른 날개와 같은 높이에 오지 않는다.
//   B1은 처음에 창 밖(덮은 종이 밑)의 A1 앞 칸에 있다가 더 밖으로 나가고, B7은 창 밖에서 A6 위로 들어온다.
//   날개는 이웃 칸과 겹치게 도는 반대쪽으로 3도 더 넓다(그 3도는 처음과 끝에 늘 위의 날개 밑에 있다).
//   B의 날개는 그 밑의 흰 원판(반지름 56)과 함께 돈다. 원판 가장자리는 카드 오른쪽 밖으로 나와 있고(카드 가장자리 x 150, 원판 끝 x 156) 덮은 종이는 x 140에서 끝난다.
//   띠는 카드 오른쪽 가장자리를 따라(x 146) 앞으로 나온다. 띠 끝의 핀이 원판의 지름 방향 홈(덮은 종이 밖, 축에서 44～49mm)을 밀어 원판이 돈다.
//   원판 각도 = atan((5 - 핀의 z) / 46). 원판은 띠 위를 지나가게 0.75mm 띄웠다.
// 값: 날개 30도·반지름 2.6～39.5·두께 0.2(색종이), 날개 높이 간격 0.28mm(맨 아래 1.4mm), 겹치는 3도, 창 반지름 12～37,
//   부채 A 색 7 청록, 부채 B 색 14 밝은황갈색, 원판 반지름 56·두께 0.5·높이 0.75, 덮은 종이 높이 5.1mm(받침 5.05mm), 띠 x 146·폭 6mm, 원판 +15도 → -15도.
import { flat, rect, circle, roundRect, smooth, seg, rad, THREE } from '/engine/pm.js';
import { makeLayers, paperStage, PAL, saek } from '/engine/layers.js';
const { WHITE, INK, SAND } = PAL;
const CA = saek(7), CB = saek(14);
const CX = 100, CZ = 5, R = 56, XL = 146, DL = XL - CX, A0 = 15, A1 = -15, SP = 30, OV = 3, RI = 2.6, RO = 39.5, WI = 12, WO = 37, Y0 = 1.4, DY = 0.28, YC = 5.1;
const zOf = (ry) => CZ - DL * Math.tan(rad(ry));
// 부채 모양(로컬 각도 a0～a1도, 반지름 r0～r1). flat(…, ry)로 놓으면 세계에서 (x, -z) 각도가 a + ry다
const fan = (a0, a1, r0, r1, n = 12) => { const p = []; for (let i = 0; i <= n; i++) { const a = rad(a0 + (a1 - a0) * i / n); p.push([r1 * Math.cos(a), r1 * Math.sin(a)]); } for (let i = n; i >= 0; i--) { const a = rad(a0 + (a1 - a0) * i / n); p.push([r0 * Math.cos(a), r0 * Math.sin(a)]); } return p; };
export default {
  title: '부채 모양 창 밑에서 원판 돌리기', duration: 3, stage: paperStage(),
  cameras: [{ az: 10, el: 48, dist: 520, target: [56, 4, 12] }],
  build(S) {
    const LY = makeLayers(S), dark = (c) => '#' + new THREE.Color(c).lerp(new THREE.Color('#000000'), LY.o.darken).getHexString();
    const blade = (name, pts, color) => S.piece({ name, pts, t: 0.2, color, back: LY.o.white, side: dark(color), step: 1 });
    // 부채 A: 날개 k(1～6)는 세계 각도 180 + 30(k-1) ～ 180 + 30k + 3. 높이 단 2k-1
    const A = []; for (let k = 1; k <= 6; k++) A.push(blade(`fanA${k}`, fan(180 + SP * (k - 1), 180 + SP * k + OV, RI, RO), CA).set(flat(CX, Y0 + DY * (2 * k - 1), CZ)));
    // 부채 B: 날개 k(1～7)는 처음(원판 +15도)에 A의 날개 k 칸에 있다. 높이 단 2(k-1)
    const B = []; for (let k = 1; k <= 7; k++) B.push({ k, p: blade(`fanB${k}`, fan(180 - A0 + SP * (k - 1), 180 - A0 + SP * k + OV, RI, RO), CB) });
    const S0 = DL - 1.8, S1 = DL / Math.cos(rad(A0)) + 1.8;
    const disc = LY.white('disc', [circle(R, 128), circle(2.2, 24), roundRect(S1 - S0, 3.2, 1.6, S0, -1.6, 4)], 0.5);
    // 덮은 종이 x 40～140, z 62～-52. 로컬 (u, v) → 세계 (40 + u, 62 - v). 창은 세계 각도 180～360, 반지름 12～37
    const win = (r0, r1, a0, a1) => fan(a0, a1, r0, r1, 24).map(([x, y]) => [CX - 40 + x, 62 - CZ + y]);
    const cover = LY.white('cover', [rect(100, 114), win(WI, WO, 180, 360), circle(2.2, 24, CX - 40, 62 - CZ)]);
    LY.stick(cover, 'top', [rect(94, 108, 3, 3), win(WI - 1.4, WO + 1.4, 178, 362), circle(5.8, 32, CX - 40, 62 - CZ)], SAND);
    cover.set(flat(40, YC, 62));
    for (const [k, lx, ly] of [[0, 1, 1], [1, 92, 1], [2, 1, 106], [3, 92, 106]]) LY.white(`spacer${k}`, rect(7, 7), 5.05).set(flat(40 + lx, 0.05, 62 - ly));
    LY.white('hub', [circle(6, 32), circle(2.2, 24)], 0.65).set(flat(CX, 0.05, CZ));
    S.piece({ name: 'axle', pts: circle(1.6, 20), t: 6.25, color: INK }).set(flat(CX, 0.05, CZ));
    S.piece({ name: 'axle_head', pts: circle(4.5, 32), t: 0.7, color: INK }).set(flat(CX, 6.35, CZ));
    const pin = S.piece({ name: 'strip_pin', pts: circle(1.2, 16), t: 0.65, color: INK });
    const head = S.piece({ name: 'strip_pinhead', pts: circle(2.0, 24), t: 0.4, color: INK });
    const Z0 = zOf(A0), TRAVEL = zOf(A1) - Z0;
    const st = S.strip({ edge: 'front', at: XL, len: S.D / 2 - (Z0 - 5), rest: 22, width: 6, color: WHITE, ink: INK });
    return (t) => {
      const p = TRAVEL * smooth(seg(t, 0.4, 2.2)), zp = Z0 + p, ry = Math.atan2(CZ - zp, DL) * 180 / Math.PI;
      st.set(p); pin.set(flat(XL, 0.65, zp)); head.set(flat(XL, 1.3, zp));
      disc.set(flat(CX, 0.75, CZ, ry));
      for (const b of B) b.p.set(flat(CX, Y0 + DY * 2 * (b.k - 1), CZ, ry));
      const r = Math.hypot(XL - CX, zp - CZ); // 핀이 축에서 떨어진 거리. 홈 [S0 + 1.2, S1 - 1.2] 안이어야 이어진 것이다
      return { turn: +(A0 - ry).toFixed(3), disc: +ry.toFixed(3), pull: +p.toFixed(3), r: +r.toFixed(3), slot: [+S0.toFixed(2), +S1.toFixed(2)], inSlot: r >= S0 + 1.2 && r <= S1 - 1.2 };
    };
  },
};
