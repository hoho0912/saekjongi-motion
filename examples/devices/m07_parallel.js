// 장치 7 — 나란한 종이 여러 장 함께 일으키기 (새 화면)
// 띠 1개에 이어진 나란한 종이 4장이 같은 각도로 함께 일어난다. 접힌 선은 20mm 간격으로 나란하고 모두 같은 높이에 있다.
//   이 판은 평행사변형으로 잇는다. 종이마다 오른쪽 옆으로 팔이 나와 있고, 팔 끝에서 직각으로 접어 세운 작은 귀(종이의 접힌 선과 직각인 면)에 핀이 꽂힌다.
//   핀 4개가 가로 막대 1개(귀 바깥에 세워 붙인 흰 종이 막대)를 지난다. 접힌 선 4개가 같은 높이에 나란하고 핀이 귀의 같은 곳에 있어서,
//   가로 막대가 기울지 않고 옮겨 가는 동안 4장은 늘 같은 각도다. 띠 끝의 받침에서 잇는 조각(막대) 1개가 가로 막대의 앞 끝을 당긴다.
//   층마다 높이가 다르면 평행사변형이 틀어지므로 이 판은 높이지 않고,
//   처음 각도를 5도로 두어 종이 사이를 띄운다(나란한 두 종이 사이 = 20 × sin 5° = 1.74mm. 색종이를 2장 붙인 종이의 두께 1.45mm보다 크다).
// 값: 처음 각도 TH0 5도, 팔 끝 x 66mm, 귀 [팔 방향 9～16mm, 종이 앞쪽으로 0～7mm], 핀은 귀의 (12.5, 4)mm, 핀 반지름 1.0, 구멍 반지름 1.4,
//   가로 막대 폭 4mm·두께 0.4mm(잇는 조각과 같은 두께), 띠의 막대가 가로 막대에 붙는 곳은 맨 앞 핀보다 4.5mm 앞.
// 그림은 실제 장소가 아니다(문 2장, 산, 하늘).
import { V, Y, Z, frame, hinge, flat, rect, circle, smooth, seg, rad } from '/engine/pm.js';
import { makeLayers, paperStage, PAL, reach, at as atM } from '/engine/layers.js';
const { WHITE, BRICK, OCHRE, TEAL, BLUE } = PAL;
const N = 4, X0 = -70, W = 130, PIN = 2.8, ROD = 30, TH0 = 5;
const A0 = 10, ARM = 5, XE = 66, SP = 12.5, RP = 4, RPIN = 1.0, RH = 1.4, XB = 66.65;
const arch = (w, h, aw, ah) => [[0, 0], [(w - aw) / 2, 0], [(w - aw) / 2, ah - aw / 2], ...Array.from({ length: 13 }, (_, k) => { const a = Math.PI - k * Math.PI / 12; return [w / 2 + (aw / 2) * Math.cos(a), ah - aw / 2 + (aw / 2) * Math.sin(a)]; }), [(w + aw) / 2, 0], [w, 0], [w, h], [0, h]];
const hills = (w, h) => [[0, 0], [w, 0], [w, h * 0.55], [w * 0.8, h], [w * 0.6, h * 0.6], [w * 0.4, h * 0.95], [w * 0.2, h * 0.5], [0, h * 0.8]];
const at = (pts, dx = 0, dy = 0) => pts.map(([x, y]) => [x + X0 + dx, y + dy]);
const archIn = (w, h, aw, ah) => at(arch(w - 2.6, h - 2.2, aw + 2.6, ah + 0.4), 1.3, 0.9);
// 오른쪽 변(x = X0 + W, 아래에서 위로)에 팔을 끼운다: 높이 a～a+ARM, 오른쪽 끝 xe
const withArm = (pts, a, xe) => { const xr = X0 + W, i = pts.findIndex(([x, y]) => Math.abs(x - xr) < 1e-6 && Math.abs(y) < 1e-6);
  return [...pts.slice(0, i + 1), [xr, a], [xe, a], [xe, a + ARM], [xr, a + ARM], ...pts.slice(i + 1)]; };
export default {
  title: '나란한 종이 여러 장 함께 일으키기', duration: 3, stage: paperStage(),
  cameras: [{ az: 16, el: 30, dist: 620, target: [14, 20, 0] }],
  build(S) {
    const LY = makeLayers(S);
    const zh = [40, 20, 0, -20];
    const M = (k, th) => hinge(V(0, 0.65, zh[k]), V(0, 0, -1), th);
    // 종이 k의 각도 th에서 팔 방향 u, 종이 앞쪽 nrm
    const UN = (th) => { const c = Math.cos(rad(th)), s = Math.sin(rad(th)); return [V(0, s, -c), V(0, c, s)]; };
    const pinAt = (k, th) => { const [u, n] = UN(th); return V(XE, 0.65, zh[k]).add(u.multiplyScalar(SP)).add(n.multiplyScalar(RP)); };
    const outl = [at(arch(130, 30, 40, 24)), at(arch(130, 44, 60, 36)), at(hills(130, 56)), at(rect(130, 66))];
    const Ls = outl.map((o, k) => { const L = LY.white(`layer${k}`, withArm(o, A0, XE)); LY.tab(`layer${k}_tab`, [0, zh[k]], V(0, 0, -1), X0 + 2, W - 4); return L; });
    LY.stick(Ls[0], 'paper', archIn(130, 30, 40, 24), BRICK);
    LY.stick(Ls[1], 'paper', archIn(130, 44, 60, 36), OCHRE);
    LY.stick(Ls[2], 'paper', hills(130, 56).map(([x, y]) => [x * 127.4 / 130 + 1.3 + X0, 0.9 + y * 53.4 / 56]), TEAL);
    LY.stick(Ls[3], 'paper', at(rect(127.4, 63.8, 1.3, 0.9)), BLUE); LY.stick(Ls[3], 'sun', at(circle(8, 32, 96, 48)), OCHRE, { ply: 2 });
    // 팔 끝의 귀: 접힌 선과 직각인 면(x = XE～XE+0.6). 로컬 x가 팔 방향, 로컬 y가 종이 앞쪽, 두께가 +x
    const ears = zh.map((z, k) => LY.white(`ear${k}`, [rect(7, 7, A0 - 1, 0), circle(RH, 20, SP, RP)]));
    const pins = zh.map((z, k) => S.piece({ name: `pin${k}`, pts: circle(RPIN, 16), t: XB + 0.4 + 0.1 - XE, color: PAL.INK }));
    const heads = zh.map((z, k) => S.piece({ name: `pinhead${k}`, pts: circle(2.0, 24), t: 0.4, color: PAL.INK }));
    // 가로 막대: x = XB～XB+0.4에 세운 흰 종이. 로컬 x가 위(y), 로컬 y가 +z, 두께가 +x. 핀 자리마다 구멍
    const BL = 3 * 20 + 3 + 8;
    const bar = LY.white('bar', [rect(4, BL, -2, 0), ...[0, 1, 2, 3].map((k) => circle(RH, 20, 0, 3 + (3 - k) * 20))], 0.4);
    const blk = S.piece({ name: 'pin_block', pts: rect(4, 4), t: 2.0, color: WHITE });
    const rd = LY.rod('rod', ROD, 2.4);
    const XR = XB + 0.45; // 띠의 막대: 가로 막대 바깥에 세워 붙는다(두께가 +x)
    const B = (th) => { const p = pinAt(0, th); return V(XR, p.y, p.z + 4.5); };
    const zOf = (Q) => Q.z + Math.sqrt(ROD * ROD - (PIN - Q.y) ** 2);
    const Z0 = zOf(B(TH0)), Z1 = zOf(B(90)), TRAVEL = Z1 - Z0;
    const st = S.strip({ edge: 'front', at: XR + 2.5, len: S.D / 2 - Z0 + 3, rest: 22, width: 4, color: WHITE, ink: BRICK });
    return (t) => {
      const p = TRAVEL * smooth(seg(t, 0.4, 2.2)), zc = Z0 + p;
      st.set(p); blk.set(flat(XR + 0.45, 0.7, zc + 2)); // 받침은 막대 옆(+x)에 붙는다
      const C = V(XR, PIN, zc), th = reach(B, C, ROD, TH0, 90);
      const [u, n] = UN(th), ang = [], gaps = [];
      for (let k = 0; k < N; k++) {
        Ls[k].set(M(k, th)); ang.push(+th.toFixed(3));
        ears[k].set(frame(V(XE, 0.65, zh[k]), u, n));
        const P = pinAt(k, th); pins[k].set(frame(V(XE - 0.05, P.y, P.z), Y, Z)); heads[k].set(frame(V(XB + 0.45, P.y, P.z), Y, Z));
        if (k) gaps.push(+P.distanceTo(pinAt(k - 1, th)).toFixed(4));
      }
      const P3 = pinAt(3, th); bar.set(frame(V(XB, P3.y, P3.z - 3), Y, Z));
      const L = rd.place(C, B(th), Y);
      return { pull: +p.toFixed(2), angles: ang, angleSpread: +(Math.max(...ang) - Math.min(...ang)).toFixed(4), pinGaps: gaps, rodErr: [+(L - ROD).toFixed(4)] };
    };
  },
};
