// 옛 건물이 지금 건물로 바뀌는 장면 — 건물이 여러 채인 것(8.5초)
// s5_layers_heungnyemun.js의 방식으로 옛 건물 3채가 눕고 지금 건물 3채가 일어난다. 건물마다 종이 2장(앞 종이와 뒤 종이).
// 실제 장소가 아닌 시험 화면이다. 실제 건물을 옮기지 않았고 글자는 없다. 띠는 없다(건물 장면은 종이가 저절로 일어난다).
//
// 배치(s5처럼 옛 건물을 앞에, 지금 건물을 뒤에 둔다)
//   옛 건물 줄: 접힌 선 z 84(앞 종이)와 72(뒤 종이). 누우면 뒤쪽 카드(z 23.7까지)를 덮는다.
//   지금 건물 줄: 접힌 선 z 8(앞 종이)와 −4(뒤 종이). 누운 동안 그 뒤(z −95.5까지)에 놓인다. 앞 종이의 카드에 붙인 부분은 z 8～16이다.
//   건물 3채의 x 구간은 왼쪽 −126～−50, 가운데 −38～38, 오른쪽 50～126이고 서로 겹치지 않는다. 옛 건물과 지금 건물은 같은 구간에 앞뒤로 놓인다.
// 누운 곳이 겹치지 않게 정한 층과 차례
//   다른 건물끼리는 x 구간이 떨어져 있고, 옛 건물 줄이 덮는 곳(z 23.7～84)과 지금 건물 줄이 덮는 곳(z −95.5～8)이 떨어져 있어 층을 나눌 필요가 없다.
//   한 건물 안에서는 앞 종이가 누우면 뒤 종이 위에 포개지므로 앞 종이가 층 1, 뒤 종이가 층 0이다(6채 모두).
//   옛 건물은 뒤 종이부터 눕고(1.5 늦게 앞 종이), 지금 건물은 앞 종이부터 일어난다(2 늦게 뒤 종이). 건물은 왼쪽부터 1채씩, 진행 값 6 간격이다.
//   옛 건물 1채가 눕기 시작하고 진행 값 6 뒤에 같은 구간의 지금 건물이 일어나기 시작한다.
//
// 값(값 파일에 없는 것)
//   카드 270 × 250mm. 접힌 선 z 84, 72, 8, −4. 건물 6채(종이 12장)의 폭, 높이, 지붕, 창의 줄과 칸(아래 building 값). 색은 PAL의 색만 쓴다.
//   진행 값 p의 끝 30, p가 움직이는 구간 0.5～5.0초, 건물 사이의 p 간격 6, 종이 1장이 눕거나 일어나는 p의 길이 8. 가까운 화면 5.6초부터, 길이 8.5초(값 파일 「컷」의 길이와 넘기는 시각). 카메라 2개의 값.
import { smooth, seg } from '/engine/pm.js';
import { makeLayers, PAL } from '/engine/layers.js';

const { WHITE, SKY, BRICK, OCHRE, TEAL, BLUE, INK, SAND } = PAL; // 색종이 색: 12 탁한갈색, 14 밝은황갈색, 7 청록, 20 밝은회색, 21 검정, 16 밝은회분홍(금속이 아닌 곳)
export default {
  title: '색종이 팝업 — 옛 건물 3채가 지금 건물 3채로(시험 화면)', duration: 8.5,
  stage: { W: 270, D: 250, boardColor: WHITE, tableColor: SKY, key: 2.0, hemi: 1.95, fill: 0.35, keyPos: [330, 250, 330] },
  cameras: [
    { fov: 13.4, az: 6, el: 26, dist: 820, target: [0, 24, 8] },   // 카드 전체 화면
    { fov: 22, az: 16, el: 14, dist: 400, target: [0, 42, -4] },   // 가까운 화면: 가운데 지금 건물과 그 앞에 누운 옛 건물
  ],
  shotAt: (t) => (t >= 5.6 ? 1 : 0),
  build(S) {
    const LY = makeLayers(S, { window: INK, base: SAND });
    // [뒤 종이, 앞 종이]. 뒤 종이가 층 0, 앞 종이가 층 1
    const old = [
      [LY.building('oldA_back', 72, 0, { x: -126, w: 76, h: 24, roof: 'gable', wall: BRICK, rows: 2, cols: 5, ww: 5, wh: 5.5, base: 3 }),
        LY.building('oldA_front', 84, 1, { x: -104, w: 32, h: 13, roof: 'gable', wall: OCHRE, rows: 1, cols: 2, ww: 5, wh: 6 })],
      [LY.building('oldB_back', 72, 0, { x: -38, w: 76, h: 30, roof: 'parapet', wall: OCHRE, rows: 2, cols: 6, ww: 5, wh: 6.5, base: 3.4 }),
        LY.building('oldB_front', 84, 1, { x: -14, w: 28, h: 12, roof: 'flat', wall: BRICK, rows: 1, cols: 1, ww: 8, wh: 7 })],
      [LY.building('oldC_back', 72, 0, { x: 50, w: 76, h: 26, roof: 'pent', wall: TEAL, rows: 2, cols: 5, ww: 5, wh: 6, roofColor: BRICK }),
        LY.building('oldC_front', 84, 1, { x: 74, w: 28, h: 12, roof: 'gable', wall: SAND, rows: 1, cols: 1, ww: 7, wh: 6 })],
    ];
    const now = [
      [LY.building('nowA_back', -4, 0, { x: -126, w: 76, h: 66, roof: 'flat', wall: BLUE, rows: 8, cols: 6, ww: 4.4, wh: 5, base: 4 }),
        LY.building('nowA_front', 8, 1, { x: -116, w: 56, h: 14, roof: 'flat', wall: TEAL, rows: 1, cols: 4, ww: 6, wh: 6 })],
      [LY.building('nowB_back', -4, 0, { x: -38, w: 76, h: 84, roof: 'pent', wall: SAND, rows: 10, cols: 6, ww: 4.2, wh: 5, base: 5, baseColor: BRICK, roofColor: OCHRE }),
        LY.building('nowB_front', 8, 1, { x: -28, w: 56, h: 16, roof: 'parapet', wall: BRICK, rows: 1, cols: 4, ww: 6, wh: 7 })],
      [LY.building('nowC_back', -4, 0, { x: 50, w: 76, h: 58, roof: 'parapet', wall: TEAL, rows: 6, cols: 5, ww: 5, wh: 5.4, base: 4 }),
        LY.building('nowC_front', 8, 1, { x: 60, w: 56, h: 13, roof: 'flat', wall: OCHRE, rows: 1, cols: 3, ww: 8, wh: 6 })],
    ];
    return (t) => {
      const p = 30 * smooth(seg(t, 0.5, 5.0));
      const down = (a, b) => 90 - 90 * smooth(seg(p, a, b)), up = (a, b) => 90 * smooth(seg(p, a, b));
      const o = [], g = [];
      for (let i = 0; i < 3; i++) {
        const s = 6 * i;
        const ob = down(s, s + 8), of = down(s + 1.5, s + 9.5);      // 옛 건물: 뒤 종이부터 눕는다
        const nf = up(s + 6, s + 14), nb = up(s + 8, s + 16);        // 지금 건물: 앞 종이부터 일어난다
        old[i][0].set(ob); old[i][1].set(of); now[i][1].set(nf); now[i][0].set(nb);
        o.push([+ob.toFixed(1), +of.toFixed(1)]); g.push([+nb.toFixed(1), +nf.toFixed(1)]);
      }
      return { p: +p.toFixed(2), old: o, now: g };
    };
  },
};
