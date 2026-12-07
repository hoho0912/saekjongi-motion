// 색종이 4장·5장 겹쳐 붙이기 확인 장면. 실제 건물이 아닌 시험 화면이다.
// 흰 종이 3장을 앞뒤로 세운다. 맨 뒤(층 0)와 맨 앞(층 2)은 색종이 5장, 가운데(층 1)는 4장을 겹쳐 붙였다(가운데로 갈수록 작은 네모).
// 한 층 높이는 값 파일 「한_층_높이_mm」의 식으로 장 수마다 계산한다: 흰 종이 + 띄우는 틈 + 색종이 + 여유 + (장 수 − 1) × (색종이 사이 틈 + 색종이).
// 위에 포개지는 종이는 그 아래 종이의 장 수(가장 큰 것 5장)의 값을 받는다. 누운 프레임과 선 프레임 모두 겹침 0이어야 한다.
import { rect, smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage, saek } from '/engine/layers.js';
const TB = 0.6, TA = 0.2, GAP = 0.35, PLYGAP = 0.1, MARGIN = 0.15;
const lay = (n) => TB + GAP + TA + MARGIN + (n - 1) * (PLYGAP + TA); // 4장 2.2mm, 5장 2.5mm
const COL = [saek(1), saek(2), saek(3), saek(6), saek(8)]; // 1장째～5장째
export default {
  title: '색종이 4장·5장 겹쳐 붙이기', duration: 4, stage: paperStage({ W: 220, D: 200 }),
  cameras: [{ fov: 16, az: 10, el: 30, dist: 640, target: [0, 18, 0] }, { fov: 22, az: 24, el: 14, dist: 200, target: [10, 22, 30] }],
  shotAt: (t) => (t >= 3.0 ? 1 : 0),
  notes: { lay4: +lay(4).toFixed(2), lay5: +lay(5).toFixed(2) },
  build(S) {
    const LY = makeLayers(S, { TB, TA, GAP, plyGap: PLYGAP, LAY: lay(5) });
    const paper = (name, zh, level, n, x0) => {
      const L = LY.back(name, rect(70, 60, x0, 0), zh, level);
      for (let k = 0; k < n; k++) { const w = 64 - k * 12, h = 54 - k * 10; L.add(`ply${k + 1}`, rect(w, h, x0 + 35 - w / 2, 3 + k * 5), COL[k], k + 1); }
      return L;
    };
    const P = [paper('front5', 34, 2, 5, -60), paper('mid4', 10, 1, 4, -20), paper('back5', -14, 0, 5, 10)];
    return (t) => { const p = 12 * smooth(seg(t, 0.3, 2.6)); const a = P.map((L, i) => +L.set(90 * smooth(seg(p, i * 2.5, i * 2.5 + 7))).toFixed(1)); return { a, lay4: +lay(4).toFixed(2), lay5: +lay(5).toFixed(2) }; };
  },
};
