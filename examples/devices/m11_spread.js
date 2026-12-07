// 장치 11 — 가운데를 오린 종이 앞뒤로 벌리기 (새 화면)
// 가운데가 뚫린 흰 종이 3장과 맨 뒤 종이 1장. 포개져 앞으로 누워 있다가 함께 일어나고, 그 뒤 띠가 나오는 만큼 앞뒤로 벌어진다.
// 앞으로 눕는 종이라 카메라에서 뒷면이 보인다. 색종이는 뒷면에 붙였다. 누웠을 때 뒤 종이일수록 한 층(1.9mm)씩 높게 포갰다.
// 띠와 종이를 잇는 조각과 종이마다 카드 위를 미끄러지는 받침을 넣었다.
//   종이마다 받침(흰 종이 띠, 폭 16mm) 1개가 카드 위를 앞뒤로 미끄러진다. 종이는 받침 위의 붙인 부분에서 꺾인 곳을 지나 접혀 올라가 있다.
//   받침 4개는 서로 다른 가로 자리(x 39, 13, -13, -39)에 있어 미끄러져도 서로 겹치지 않는다. 종이의 밑변은 받침이 있는 곳에서만 붙어 있고, 나머지는 카드에서 2.1mm 떠 있다.
//   잇는 조각: 카드 위의 축(x 0, z 5)에 꽂힌 흰 지렛대 1개가 받침 4개 위에 누워 있다. 받침마다 세운 핀이 지렛대의 홈을 지난다.
//   띠는 카드 앞 가장자리(x 62)에 있고, 띠 끝의 핀도 지렛대의 홈을 지난다. 띠가 나오면 지렛대가 돌고, 축에서 오른쪽의 핀은 앞으로, 왼쪽의 핀은 뒤로 간다.
//   종이 i가 움직이는 거리 = 핀의 x × tan(지렛대 각도). 띠가 나온 거리 = 62 × tan(지렛대 각도). 맨 앞 종이는 앞으로 30mm, 맨 뒤 종이는 뒤로 30mm 간다.
//   지렛대와 핀 머리는 종이의 떠 있는 밑변 아래를 지난다(지렛대 윗면 1.35mm, 핀 머리 윗면 1.8mm, 종이 밑변 2.1mm).
// 엔진의 꺾인 띠는 붙인 부분 윗면을 카드에서 0.55mm로 보고 처음 자리에 놓는다. 이 장치는 붙인 부분이 받침 위(0.5mm 위)에 있고 받침이 미끄러지므로,
//   종이를 처음 자리에 0.5mm 낮춰 엔진에 놓게 한 뒤 종이, 색종이, 붙인 부분, 꺾인 띠를 함께 (위로 0.5, 앞뒤로 그 종이가 움직인 거리)만큼 옮긴다.
// 값: 꺾인 띠 4장(makeLayers의 bend.n), 핀의 x 간격 K 26mm(핀 x 39, 13, -13, -39), 지렛대 각도의 tan 최대 0.77(37.6도), 축 (0, 5), 띠의 x 62, 받침 폭 16mm,
//   접힌 선과 핀 사이 27, 25, 23, 21mm(누웠을 때 종이 사이 2mm), 핀 뒤로 받침이 이어지는 길이 10mm, 섰을 때 종이 밑변 높이 2.1mm(엔진에 주는 높이 1.6 + 받침 0.5),
//   지렛대 폭 10mm·두께 0.6mm·높이 0.75mm, 핀 반지름 1.2, 핀 머리 반지름 2.0, 홈 폭 3.2mm, 일어나는 때 0.3～1.3초, 벌어지는 때 1.5～2.7초.
// 그림은 실제 장소가 아니다.
import { V, Y, frame, hinge, flat, rect, circle, roundRect, smooth, seg, rad, THREE } from '/engine/pm.js';
import { makeLayers, paperStage, PAL } from '/engine/layers.js';
const { WHITE, BRICK, OCHRE, TEAL, BLUE, INK } = PAL;
const LAY = 1.9, W = 100, H = 64;
const K = 26, TMAX = 0.77, PZ = 5, XS = 62, UP = 0.5, HB = 1.6, CW = 7, SB = 10, LV0 = -56, LV1 = 86, LWD = 10;
const XK = [1.5, 0.5, -0.5, -1.5].map((v) => v * K); // 종이 0(맨 앞)～3(맨 뒤)의 받침과 핀의 x
const CK = [27, 25, 23, 21]; // 접힌 선이 핀보다 앞에 있는 거리
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
const frameRings = (m) => [rect(W, H), roundRect(W - 2 * m, H - m - 8, 6, m, 8)];
const paperRings = (m) => [rect(W - 2.6, H - 2.2, 1.3, 0.9), roundRect(W - 2 * m + 2.6, H - m - 8 + 2.6, 6, m - 1.3, 8 - 1.3)];
export default {
  title: '가운데를 오린 종이 앞뒤로 벌리기', duration: 3, stage: paperStage(),
  cameras: [{ az: 14, el: 24, dist: 620, target: [14, 24, 10] }],
  build(S) {
    const LY = makeLayers(S, { bend: { n: 4 } }), B = { back: true }; // 꺾인 띠 4장: 엔진 기본 6장이면 누운 동안(0～16번) 낮은 종이 3장의 마지막 띠가 종이 밑변을 파고든다(dev_work2 시험)
    const cards = [
      LY.stick(LY.white('panel0', frameRings(10)), 'paper', paperRings(10), BRICK, B),
      LY.stick(LY.white('panel1', frameRings(20)), 'paper', paperRings(20), OCHRE, B),
      LY.stick(LY.white('panel2', frameRings(30)), 'paper', paperRings(30), TEAL, B),
      LY.stick(LY.stick(LY.white('panel3', rect(W, H)), 'paper', rect(W - 2.6, H - 2.2, 1.3, 0.9), BLUE, B), 'sun', circle(8, 32, W / 2, 21), OCHRE, { back: true, ply: 2 }),
    ];
    // 붙인 부분: 종이마다 받침의 가로 자리(XK ± 7)에만. 종이를 먼저 만들어야 엔진이 꺾인 띠를 둔다
    const tabs = XK.map((x, i) => LY.tab(`panel${i}_tab`, [0, PZ + CK[i]], V(0, 0, 1), -(x + CW), 2 * CW));
    const tabBase = tabs.map((tb) => tb.mesh.matrix.clone());
    const G = XK.map((x, i) => S.pieces.filter((p) => p.name.startsWith(`panel${i}`) && p.name !== `panel${i}_tab`));
    // 받침: 접힌 선 0.8mm 뒤에서 핀 뒤 10mm까지. 붙인 부분이 그 위에 붙는다
    const sleds = XK.map((x, i) => LY.white(`sled${i}`, rect(2 * CW + 2, CK[i] - 0.8 + SB), 0.5));
    const pins = XK.map((x, i) => S.piece({ name: `spin${i}`, pts: circle(1.2, 16), t: 0.85, color: INK }));
    const heads = XK.map((x, i) => S.piece({ name: `shead${i}`, pts: circle(2.0, 24), t: 0.4, color: INK }));
    // 지렛대: 축에서 +x 쪽으로 86, -x 쪽으로 56. 핀마다 홈(핀이 축에서 떨어진 거리 |x|～|x|/cos(최대 각도))
    const CM = 1 / Math.sqrt(1 + TMAX * TMAX);
    const slot = (d) => { const a = Math.abs(d) - 1.8, b = Math.abs(d) / CM + 1.8; return d > 0 ? roundRect(b - a, 3.2, 1.6, a, -1.6, 4) : roundRect(b - a, 3.2, 1.6, -b, -1.6, 4); };
    const SLOTS = [...XK, XS].map((d) => [+(Math.abs(d) - 1.8).toFixed(2), +(Math.abs(d) / CM + 1.8).toFixed(2)]);
    const lever = LY.white('lever', [roundRect(LV1 - LV0, LWD, 5, LV0, -LWD / 2), circle(1.9, 20), ...XK.map(slot), slot(XS)], 0.6);
    S.piece({ name: 'pivot', pts: circle(1.5, 20), t: 1.35, color: INK }).set(flat(0, 0.05, PZ));
    S.piece({ name: 'pivot_head', pts: circle(3.6, 28), t: 0.5, color: INK }).set(flat(0, 1.4, PZ));
    const spin = S.piece({ name: 'strip_pin', pts: circle(1.2, 16), t: 0.75, color: INK });
    const shead = S.piece({ name: 'strip_pinhead', pts: circle(2.0, 24), t: 0.4, color: INK });
    const st = S.strip({ edge: 'front', at: XS, len: S.D / 2 - (PZ - 6), rest: 22, width: 10, color: WHITE, ink: BRICK });
    return (t) => {
      const th = 90 * smooth(seg(t, 0.3, 1.3)), c = Math.cos(rad(th));
      const k = smooth(seg(t, 1.5, 2.7)), tn = TMAX * k, phi = Math.atan(tn), p = XS * tn;
      st.set(p); spin.set(flat(XS, 0.65, PZ + p)); shead.set(flat(XS, 1.4, PZ + p));
      const e = V(Math.cos(phi), 0, Math.sin(phi));
      lever.set(frame(V(0, 0.75, PZ), e, new THREE.Vector3().crossVectors(Y, e)));
      const folds = [];
      for (let i = 0; i < 4; i++) {
        const dz = XK[i] * tn, fz = PZ + CK[i];
        cards[i].set(hinge(V(50, HB + 1.3 * c * c + i * LAY * c * c, fz), V(0, 0, 1), th));
        const M = T(0, UP, dz);
        for (const q of G[i]) q.mesh.matrix.premultiply(M);
        tabs[i].mesh.matrix.copy(tabBase[i]).premultiply(M);
        sleds[i].set(flat(XK[i] - CW - 1, 0.05, fz - 0.8 + dz));
        pins[i].set(flat(XK[i], 0.55, PZ + dz)); heads[i].set(flat(XK[i], 1.4, PZ + dz));
        folds.push(+(fz + dz).toFixed(3));
      }
      const r = [...XK, XS].map((d) => +(Math.abs(d) / Math.cos(phi)).toFixed(3)); // 핀이 축에서 떨어진 거리. 홈(slots) 안에 있어야 이어진 것이다
      const inSlot = r.every((v, j) => v >= SLOTS[j][0] + 1.2 && v <= SLOTS[j][1] - 1.2);
      return { angle: +th.toFixed(2), lever: +(phi * 180 / Math.PI).toFixed(3), pull: +p.toFixed(3), folds, gaps: folds.slice(1).map((f, j) => +(folds[j] - f).toFixed(3)),
        moved: XK.map((x) => +(x * tn).toFixed(3)), r, slots: SLOTS, inSlot };
    };
  },
};
