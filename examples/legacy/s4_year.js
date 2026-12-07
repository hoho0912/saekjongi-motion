// 연도만 담은 컷(4.5초) 「한 컷에 1가지」로 만든 판.
// 판 가운데에 큰 연도 바퀴 1개만 있다. 원판이 180도 돌아 덮개 판의 창에 보이는 연도가 1995에서 2001로 바뀐다. 건물과 다른 글자는 없다.
// 띠는 없다. 원판의 가장자리가 판 앞 가장자리 밖으로 나와 있고, 가장자리의 빨간 점이 도는 것이 보인다.
//
// 연도를 가져온 곳
//   1995  <제작 폴더>/<자료 폴더>/<원고 파일>(이 컷을 쓴 영상 원고) 34행 「1995년부터 철거해」
//   2001  <제작 폴더>/<자료 폴더>/heungnyemun_report/report_text.txt 3669행 「2001년에 중건되었다•」, 3131행(낙성식)
// 화면에는 두 연도가 무엇의 연도인지 적혀 있지 않다(1995는 조선총독부 청사 철거를 시작한 해, 2001은 흥례문을 중건한 해).
import { flat, rect, circle, smooth, seg, rad, THREE } from '/engine/pm.js';

const CREAM = '#e9e1cf', PAPER = '#f6f2e8', RED = '#c44a34', SLATE = '#2e3942', OCHRE = '#e0ad3a';
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

export default {
  title: '연도만 담은 컷 — 1995 → 2001', duration: 4.5,
  stage: { W: 236, D: 190, boardColor: CREAM, tableColor: SLATE, key: 2.4, hemi: 1.7, fill: 0.5 },
  cameras: [{ fov: 22, az: 6, el: 58, dist: 470, target: [0, 2, 12] }],
  build(S) {
    const WZ = 10, WR = 96, RT = 30, DT = 0.8, LT = 0.7, SIZE = 50;
    const disc = S.piece({ name: 'wheel', rings: [circle(WR, 120, 0, 0, 1.0, 30), circle(2.6, 24)], t: DT, color: PAPER, ppm: 10,
      art: (x, w, h) => { x.fillStyle = RED; for (let k = 0; k < 30; k++) { x.save(); x.translate(w / 2, h / 2); x.rotate(k * Math.PI / 15); x.beginPath(); x.arc(0, WR - 5, 2.0, 0, Math.PI * 2); x.fill(); x.restore(); } } });
    const years = ['1995', '2001'].map((s, k) => ({ k, L: S.letters(`year${s}`, s, SIZE, { color: SLATE, t: LT }) }));
    const coverY = 0.05 + DT + 0.05 + LT + 0.25;
    // 덮개 판: 가로 208 × 세로 150. 창 1개(가로 130 × 세로 50)와 축 구멍 1개
    const CW = 208, CH = 150, CZ = 92; // 덮개 판의 앞 가장자리 z
    const ax = CW / 2, ay = CZ - WZ;   // 덮개 판 로컬에서 축이 놓인 곳
    S.piece({ name: 'cover', rings: [rect(CW, CH), rect(130, 50, ax - 65, ay + RT - 25), circle(2.6, 24, ax, ay)], t: 1.2, color: OCHRE, outline: [SLATE, 1.2] }).set(flat(-CW / 2, coverY, CZ));
    for (const [k, lx, ly] of [[0, 1, CH - 9], [1, CW - 9, CH - 9], [2, 1, 1], [3, CW - 9, 1]]) S.piece({ name: `spacer${k}`, pts: rect(8, 8), t: coverY - 0.1, color: OCHRE }).set(flat(-CW / 2 + lx, 0.05, CZ - ly));
    S.piece({ name: 'axle', pts: circle(2.0, 24), t: coverY + 1.2, color: SLATE }).set(flat(0, 0.05, WZ));
    S.piece({ name: 'axle_head', pts: circle(6, 36), t: 0.8, color: SLATE }).set(flat(0, coverY + 1.2 + 0.1, WZ));
    return (t) => {
      const turn = 180 * smooth(seg(t, 0.8, 3.2)), Md = flat(0, 0.05, WZ, turn);
      disc.set(Md);
      for (const y of years) y.L.set(Md.clone().multiply(new THREE.Matrix4().makeRotationZ(rad(-180 * y.k))).multiply(T(-y.L.w / 2, RT - y.L.h / 2, DT + 0.05)));
      return { turn: +turn.toFixed(1), boxH: +years[0].L.h.toFixed(2), boxW: +years[0].L.w.toFixed(2), pieces: years.map((y) => y.L.n), holes: years.map((y) => y.L.holes) };
    };
  },
};
