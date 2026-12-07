// b06_box_roofs.js — 접은 상자 위에 얹는 지붕 3가지: 우진각(fboxRoof), 맞배·팔작(fboxRoof2). 상자가 칼집에서 올라온 뒤 지붕이 위에서 내려와 얹힌다(윗면 떼어 올리기를 거꾸로). 그림은 실제 건물이 아니다
import { rect, smooth, seg } from '/engine/pm.js';
import { makeLayers, paperStage, saek, boxSlots } from '/engine/layers.js';
const STONE = saek(20), DARK = saek(21), WOOD = saek(12), SAND = saek(16), SKY = saek(17);
const BX = [['u', -72, 34, 22], ['g', -28, 28, 20], ['p', 18, 36, 24], ['gd', 58, 16, 30], ['pd', 86, 18, 30], ['gs', 104, 6, 8]];   // 이름, 가운데 x, 너비, 깊이(벽 높이 12). gd·pd는 깊이가 너비보다 커서 용마루가 앞뒤로 놓인다, gs는 장면에서 쓰는 가장 작은 기와집 크기
const slots = BX.map(([, cx, w, d]) => boxSlots(cx, 18, w, d));
export default { title: '지붕 3가지', duration: 4.5, stage: paperStage({ W: 250, D: 110, tableColor: SKY, holes: slots.flatMap((s) => s.holes), isles: slots.flatMap((s) => s.isles) }),
  cameras: [{ fov: 16, az: 14, el: 26, dist: 600, target: [16, 10, 4] }], shotAt: () => 0,
  build(S) { const LY = makeLayers(S), B = {};
    for (const [k, cx, w, d] of BX) { const b = (B[k] = LY.fbox(k, cx, 18, w, d, 12, { top: 'fly' }));
      for (const [f, x0, Wd] of [['front', -w / 2, w], ['east', 0, d - 1.4], ['west', 0, d - 1.4]]) { b.add(f, 'base', rect(Wd - 1.2, 2.4, x0 + 0.6, 0.6), STONE); if (Wd > 10) for (let j = 0; j < 3; j++) b.add(f, `w${j}`, rect((Wd - 4) / 3 - 1.2, 5, x0 + 1.4 + j * (Wd - 4) / 3, 4.2), WOOD); }
      if (k === 'u') LY.fboxRoof(b, `${k}_roof`, { h: 8, eave: 2, bed: DARK, tile: STONE, rows: 3, tw: 4 }); else LY.fboxRoof2(b, `${k}_roof`, { type: k[0] === 'g' ? 'gable' : 'hipgable', h: k === 'gs' ? 4 : 9, eave: k === 'gs' ? 1.0 : 2, bed: DARK, tile: STONE, gable: WOOD });
      b.place(); }
    return (t) => { BX.forEach(([k], i) => B[k].pose({ sink: 1 - smooth(seg(t, 0.2 + i * 0.2, 1.4 + i * 0.2)), t: 1 - smooth(seg(t, 2.0 + i * 0.2, 3.4 + i * 0.2)) })); return {}; }; } };
