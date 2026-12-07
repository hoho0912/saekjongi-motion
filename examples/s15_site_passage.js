// 건물 터와 통로, 세로로 놓인 건물과 담장
//   ① 통로가 닿는 건물(조선총독부 청사, 국립고궁박물관)이 선 위에 선 종이 1장이어서 통로와 떨어진 다른 곳으로 보였다 → 건물이 차지하는 땅(건물 터)을 색종이로 두고 통로가 그 위로 들어오게 한다.
//   ② 남북으로 긴 행각과 담장 → 용마루에서 한 번 접은 종이(LY.ridgeRow).
//   옛 청사 터 x −39～46, z −36～13.4(world.js 74～76행의 테두리) / 초록 통로 남북 x −70～−66, 동서 z −16～−12(world.js 86～88행)
//   국립고궁박물관 앞모습 종이 x −136～−86, z 34(palace_card.js 304행) / 상자가 가는 길의 시작 [−128, 27](devices.js 90행)
//   흥례문 마당 서쪽 행각 x −47.4～−40.8(palace_card.js 288～289행)
// 청사 종이를 터의 남쪽 선 바로 앞(z 14)에 세웠다. 상자 길의 사선 토막은 남북·동서 토막으로 바꿨다. 동쪽 담장(x 58～62.5)은 담장 모양을 보려고 둔 것이고 실제 자리가 아니다.
// 미확인: 국립고궁박물관이 차지하는 땅의 깊이(여기서는 z 20～33.6으로 두었다. 지도에서 읽지 않았다), 청사·박물관의 앞모습(사진과 대조하지 않고 단순하게 그렸다).
// 움직임: 박물관 종이가 일어난다(터는 처음부터 붙어 있다) → 청사 터가 넘어가 드러난다 → 행각이 눕는다 → 청사 종이와 뒤 종이가 일어난다(터는 펴진 채 남는다) → 박물관 터 위의 덮개가 넘어가 지하층과 길의 시작이 드러난다.
//   행각을 먼저 눕히면 누운 비탈(터의 서쪽 끝 위에 놓인다)을 넘어가는 터 종이가 지나가 2프레임 겹쳤다. 터 위를 덮으며 눕는 종이는 터가 펴진 뒤에 눕힌다.
import { V, hinge, rect, smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage, saek, mirror, arcPts } from '/engine/layers.js';

const STONE = saek(20), SLATE = saek(21), RED = saek(1), OLD = saek(6), NEW = saek(3), WOOD = saek(12), STORE = saek(8);
const X = (x) => x + 35, Z = (z) => z - 6;
export default {
  title: '건물 터와 통로', duration: 11, stage: paperStage({ W: 236, D: 140 }),
  cameras: [
    { fov: 20, az: -16, el: 44, dist: 560, target: [0, 4, 4] },            // 카드 전체 화면(사용자가 보낸 화면과 같이 높고 비스듬히)
    { fov: 22, az: -34, el: 44, dist: 250, target: [X(-40), 4, Z(-10)] },  // 초록 통로가 청사 터로 들어오는 곳
    { fov: 22, az: 14, el: 58, dist: 230, target: [X(-108), 2, Z(24)] },   // 상자 길이 박물관 터에서 시작하는 곳(터는 앞모습 종이 뒤에 있어 높은 각도에서 보인다)
  ],
  shotAt: (t) => (t >= 7.8 ? 2 : t >= 6.2 ? 1 : 0),
  build(S) {
    const LY = makeLayers(S, { window: SLATE, base: STONE });
    // 초록 통로(카드에 붙인 색종이). 동서 토막은 청사 터 서쪽 선 바로 앞까지 오고, 터 종이에 오린 홈으로 터 안쪽까지 이어져 보인다(아래)
    LY.ground('t_ns', X(-70), Z(-48), X(-66), Z(14), OLD);
    LY.ground('t_ew', X(-66), Z(-16), X(-30.6), Z(-12), OLD);   // 터 안쪽 8mm까지 한 장으로 둔다. 터 종이에 오린 홈으로 보인다
    // 국립고궁박물관: 터는 처음부터 카드에 붙여 두고(바뀌지 않는 건물), 앞모습 종이는 터의 남쪽 선에 세운다. 상자 길은 터 위에서 시작한다(터 위의 토막은 한 장 더 겹쳐 붙임)
    LY.ground('museum_site', X(-136), Z(20), X(-86), Z(33.6), STONE);
    LY.ground('museum_under', X(-132), Z(22), X(-98), Z(32), STORE, { y: 0.3 });        // 터 위에 겹쳐 붙인 지하층(파랑)
    LY.ground('path_in1', X(-128), Z(25.8), X(-100), Z(28.2), NEW, { y: 0.55 });       // 지하층 위에서 시작하는 길
    LY.ground('path_in2', X(-102.4), Z(22.2), X(-100), Z(25.8), NEW, { y: 0.55 });
    LY.ground('path_in3', X(-102.4), Z(20.2), X(-100), Z(22), NEW, { y: 0.3 });
    // 덮개를 색종이로 만들어 넘기기(본보기 devices/m12_saek_flap.js의 짜임에서 띠와 막대를 뺐다): 터와 같은 색의 단면 색종이 1장이 지하층을 덮고 있다가 북쪽으로 넘어가면 흰 뒷면이 위로 온다
    const cover = S.piece({ name: 'museum_cover', pts: rect(34.6, 10.6), t: 0.2, color: STONE, back: '#ffffff', side: '#ffffff', step: 1 });
    const setCover = (c) => cover.set(hinge(V(X(-98) + 0.3, 1.05, Z(21.7)), V(0, 0, 1), 180 * c));
    LY.ground('path_out', X(-102.4), Z(15.2), X(-100), Z(20), NEW);
    LY.ground('path_e', X(-102.4), Z(12.8), X(-70.3), Z(15.2), NEW);
    const mcx = X(-111), mw = 50;
    const museum = LY.back('museum', mirror([[mw / 2, 0], [mw / 2, 8.4], [mw / 2 + 1.6, 8.4], [mw / 2 + 1.6, 9.6], [mw / 2 - 9, 14], [0, 14]]).map(([x, y]) => [mcx + x, y]), Z(34), 1);
    museum.add('steps', rect(mw * 0.56, 1.3, mcx - mw * 0.28, 0.9), STONE).add('glass', rect(mw * 0.56, 4.6, mcx - mw * 0.28, 2.5), SLATE)
      .add('beam', rect(mw - 3, 0.9, mcx - mw / 2 + 1.5, 7.4), WOOD)
      .add('roof', [[mcx - mw / 2 - 0.9, 8.9], [mcx + mw / 2 + 0.9, 8.9], [mcx + mw / 2 - 9.4, 13.3], [mcx - mw / 2 + 9.4, 13.3]], SLATE);
    // 세로로 놓인 건물과 담장: 흥례문 마당 서쪽 행각의 북쪽 토막(통로가 지나는 z −27 남쪽은 비움)과 동쪽 담장
    const haeng = [LY.ridgeRow('haeng_n', X(-47.4), X(-40.8), Z(-27), Z(-58), { wall: RED, roof: SLATE, capS: true, lift: 3.8 })];
    LY.ridgeRow('wall_e', X(58), X(62.5), Z(50), Z(-58), { H: 6.55, roof: SLATE });
    // 조선총독부 청사: 앞으로 눕는 앞모습 종이 1장 + 그 밑변에 이어 붙인 터 종이. 터 종이에는 초록 통로가 들어오는 홈을 오린다
    const ocx = X(3.5), dome = arcPts(0, 29, 7.5, 0, 90, 10);
    const office = LY.front('office', ocx, mirror([[42.5, 0], [42.5, 18], [36, 18], [36, 16.4], [11, 16.4], [11, 29], ...dome.slice(0, -1), [1.6, 36.5], [1.6, 39]]), Z(14));
    office.add('base', rect(84, 1.6, -42, 0.9), STONE);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) for (const sg of [-1, 1]) office.add(`w${r}_${k}_${sg}`, rect(1.3, 2.0, sg > 0 ? 12.6 + k * 2.6 : -13.9 - k * 2.6, 3.6 + r * 3.2), SLATE);
    [-7.2, -3.6, 0, 3.6, 7.2].forEach((x, i) => office.add(`porch${i}`, rect(1.9, 9.6, x - 0.95, 3.6), SLATE));
    office.add('tower', rect(19, 2.2, -9.5, 19.5), SLATE).add('dome', arcPts(0, 29.6, 6.6, 0, 180, 18), SLATE);
    // 청사의 뒤 종이(터의 북쪽 선에서 3mm 뒤에 세운다. 뒤로 눕는 종이. 0.8mm 뒤에 세우면 꺾인 띠가 터 종이와 겹쳤다). 누운 행각 비탈이 덮는 x −40.8～−34를 피해 서쪽 끝을 −32로 두었다
    const rear = LY.back('office_rear', [[X(-32), 0], [X(40), 0], [X(40), 24], [X(-32), 24]], Z(-39), 0);
    rear.add('base', rect(70, 1.6, X(-31), 0.9), STONE);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 20; k++) rear.add(`w${r}_${k}`, rect(1.5, 2.4, X(-29.6) + k * 3.5, 4.6 + r * 4.6), SLATE);
    // 터 종이의 서쪽 변에 통로가 들어오는 홈(z −18～−10.5, 깊이 9mm)을 오렸다. 터 종이가 떠 있어 비스듬한 화면에서 홈으로 보이는 바닥이 밀리므로 홈을 통로(폭 4)보다 넓게 오린다
    const site = LY.siteFlap(office, X(-39), X(46), 50, STONE, { outline: [[X(-39), Z(14)], [X(46), Z(14)], [X(46), Z(-36)], [X(-39), Z(-36)], [X(-39), Z(-18)], [X(-30), Z(-18)], [X(-30), Z(-10.5)], [X(-39), Z(-10.5)]] });
    const th0 = (r) => 90 * r;
    return (t) => {
      const c = smooth(seg(t, 8.6, 9.8)), m = smooth(seg(t, 0.4, 1.6)), f = smooth(seg(t, 1.8, 3.0)), u = 1 - smooth(seg(t, 3.2, 4.2)), r = smooth(seg(t, 4.4, 5.8));
      museum.set(90 * m); setCover(c); rear.set(th0(r));
      haeng.forEach((h) => h.set(u));
      const th = 90 * r; office.set(th); site.set(th, r > 0 ? 180 - th : 180 * f);
      return { museum: +m.toFixed(3), haeng: +u.toFixed(3), site: +f.toFixed(3), office: +r.toFixed(3), cover: +c.toFixed(3) };
    };
  },
};
