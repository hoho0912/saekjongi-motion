// cut.js — 컷을 자료로 받는다. 장면 파일은 그곳에 있는 것(건물의 크기와 색, 바닥, 작은 종이, 이름, 카메라)만 적고,
// 만드는 법과 움직임은 이 파일이 정한다.
//
// 이 파일이 정하는 것(장면 파일에 그 칸이 없다):
//   ① 건물마다 접은 상자인지 앞모습 종이인지 — 양 옆면이 모두 이웃 건물에 맞닿았고(자료의 west·east, 없으면 윤곽의 간격으로 계산), 없어진 뒤 그 터에 다른 건물이 서지 않고(replaced),
//      통로·길·물길이 닿지 않고(passage), 이 컷에서 없어지지 않는(gone) 건물만 앞모습 종이. 나머지는 접은 상자. 지붕 모양은 이 판단에 들지 않는다
//   ② 색 — 자료의 색(사진에서 정한 #rrggbb)을 25색 가운데 가장 비슷한 번호로 바꾼다(nearSaek)
//   ③ 겉면의 색종이 조각과 그것이 붙는 동작 — 그 컷에서 높은 건물은 아래부터 쌓아 붙이기(stack), 창과 기둥 조각이 많은 건물은 창 조각 덧붙이기(windows), 그 밖은 놓였다가 눌려 붙기(press).
//      지붕이 있는 건물도 같은 조건으로 가른다. 높은지 많은지는 그 컷의 가운데 값과 대어 정한다
//   ④ 나타나는 차례 — 앞모습 종이가 흰 종이로 누워 있다가 일어나고, 접은 상자가 흰 종이로 카드의 칼집에서 지붕과 함께 올라온 뒤, 모든 건물에 색종이가 붙어서 색이 들어간다(appear.js).
//      상자는 높은 건물을 나중에 두고, 같은 높이 갈래 안에서는 처음 카메라(from)가 보는 곳에 가까운 건물부터 올라온다. 지붕의 바탕과 기와도 그 건물의 붙이는 동작대로 붙는다
//      윗면이나 지붕이 위에서 내려오는 길, 조각이 모여드는 길, 다 만든 건물이 통째로 내려오는 길은 이 파일에 없다
//   ⑤ 이름표를 놓는 방식 — 끝 카메라의 높이각과 건물의 종류에서 정한다. 이름표는 그 건물의 색이 다 붙을 무렵 함께 나타나고(세우는 이름표는 앞으로 누워 있다가 일어나고, 바닥 이름표는 놓인다),
//      없어지는 건물의 이름표는 그 건물과 함께 없어진다(참고 문서 「화면 규칙」의 「이름표」 나타나는 때)
//   ⑥ 바닥 — 자료의 구역은 색종이 여러 장으로 이어 붙이고, 남은 빈 곳도 색종이 칸으로 덮는다(타거나 흩어지거나 모양 그대로 내려가는 건물의 터도 덮는다). 건물이 나타나는 컷에서는 구역의 색종이가 조각으로 채우기로 놓인다
//   ⑦ 없어지는 건물(gone, 모두 접은 상자) — 장면 파일이 gone.how·untilHow로 고른 방식. 고르지 않으면 불탐은 타서 없어지기, 그 터에 다음 건물이 서면 모양과 색 그대로 카드 속으로 내려가기, 그 밖은 붙인 색종이를 뗀 뒤 카드의 칼집으로 내려보내기(지붕을 얹은 상자는 내려보내기 전에 윗면 떼어 올리기로 지붕을 들어 올린다)
//   ⑧ 카메라 — 건물이 나타나는 컷에서는 처음 카메라가 가까운 건물(from의 target에 가장 가까운 건물)에 색이 다 붙을 때까지(컷 길이의 40% 안) 가까이 머물다가 mid를 거쳐 to로 물러난다. 바뀌는 컷은 처음부터 움직인다
//   ⑨ 벽 색을 받지 못한 건물 — 하양(19번) 색종이
//   ⑩ 꺾은선 길(ground의 line, width) — 폭이 roadMin(4m) 이상인 길만 길을 따라 오린 색종이 띠로 바닥에 붙인다. 건물 터·네모 구역·이름표에서 끊고, 엇갈리는 길은 먼저 놓은 길의 가장자리에서 맞닿는다
//   ⑪ 자료에서 빼거나 줄인 건물 — 장면 파일의 left_out과 area로 받아 수를 출력한다
//   ⑫ 평면(plan)으로 받은 건물 — 돌려 놓인 건물과 ㄱ자·ㄷ자·안뜰이 있는 평면은 plan(평면의 점)으로 적는다. 엔진이 평면의 각도를 찾아 네모 부분들로 나누고(plan.js),
//      둘레 변마다 벽 1장인 접은 상자(layers.js의 pbox)로 만든다. 벽 두께는 둘레 안쪽으로 쌓고 칼집은 벽 둘레 0.3mm로 좁게 내므로, 맞닿은 건물은 planGap(0.7mm)만 떼면 된다.
//      이웃과 planGap보다 가까운 변은 엔진이 그만큼 안으로 옮기고(옮긴 변 수와 거리를 출력한다), 이웃과 가까운 벽에는 색종이를 붙이지 않는다. 지붕은 네모 부분마다 얹고 부분끼리 맞닿은 쪽의 처마는 없앤다
// 자료가 빠지거나 모르는 칸이 있으면 찍기 전에 오류로 멈춘다(카메라의 fov·az·el·dist·target도 본다). 엔진이 아직 못 만드는 것도 오류로 멈춘다(납작한 종이나 다른 움직임으로 바꿔 넘기지 않는다).
// 막는 것: 위 ①～⑧을 장면 파일에서 다르게 짜는 것(칸이 없다). 못 막는 것: 자료의 값이 틀린 것(크기, 색, 양옆에 있는 것), 카메라의 자리와 거리(장면 파일이 준다. 머무는 시간만 ⑧이 정한다), 이 파일을 거치지 않은 장면 파일(shoot.py가 폴더로 가른다).
// 아래 DEF의 수는 시작값이다. values.json 「컷_자료」에 같은 값이 있다.
import { rect, circle, smooth, seg, FPS, V, Y, frame, flat, THREE, VW, VH, rad } from '/engine/pm.js';
import { makeLayers, paperStage, saek, nearSaek, saekDiff, SAEK, GALLAE, boxSlots, nameTag, boxTag, tagOnL, groundTag, mirror, arcPts, tileRoof, roofPoly, roofRight, flock } from '/engine/layers.js';
import { makeAppear, DUR as DUR0 } from '/engine/appear.js';
import { area2 as pArea, bboxOf, rotPt, planAngle, decompose, unionRects, offsetLoops, ringsDist, segDist, outward, cleanLoops } from '/engine/plan.js';
import { addSky, makeSnowfall, snowTile, snowPatch } from '/engine/winter.js';
import { drumBox, drumApron, rectMinusDisc, ringCurve } from '/engine/drum.js';
import { SEASON, TIME, WEATHER, readWhen, resolveWhen, whenText, grassColor, litColor, hash01, seasonSky, seasonTree, flowerProp, lampProp, umbrella, makeBlooms, makeDrift, makeRain, scatter } from '/engine/season.js';

export const CUT_VERSION = '0.24.0';
const PSTEPMIN = 0.1;   // 앞모습 종이가 일어나는 간격을 줄일 수 있는 아래 끝(초)
// 앞모습 종이의 카드에 붙인 부분: 바로 앞 종이의 접힌 선이 TABGAP(mm)보다 가까우면 줄이고, TABMIN(mm)보다 짧아지면 멈춘다
const TABGAP = 8.6, TABMIN = 3;
export const DEF = { touch: 0.5,          // 이웃 건물과 맞닿았다고 보는 간격(m)
  floor: 3.3, bay: 4.2,                    // 창의 줄 수 = 높이 / floor, 칸 수 = 너비 / bay (m)
  tallRatio: 1.4,                          // 높은 건물: 높이가 그 컷 건물 높이의 가운데 값의 tallRatio배 이상
  manyWindows: 12,                         // 창이 많은 건물: 앞면의 창과 기둥 조각이 이 수 이상이거나, 그 컷 건물들의 가운데 값보다 많다
  fillSpan: 1.2,                           // 바닥 구역의 색종이가 조각으로 채워지는 시간(초)
  roofWall: 0.6, eave: 1.0,                // 지붕을 얹는 건물: 벽 높이 = 높이 × roofWall, 처마 길이(mm)
  cell: 7, field: 46, margin: 10,          // 빈 곳을 덮는 칸(mm), 구역을 나누는 장의 크기(mm), 카드 여백(mm)
  paperStep: 0.3, boxStep: 0.12, tail: 0.8,// 일어나는·올라오는 간격(초), 다 붙은 뒤 남기는 시간(초)
  tagSize: 5, minSide: 3,                  // 이름표 글자 높이(mm), 건물 한 변의 가장 작은 길이(mm)
  tagEl: 40, hold: 0.4, holdMove: 0.12,     // 이름표를 눕혀 붙이는 끝 카메라 높이각(도), 처음 카메라가 머무는 시간의 상한(컷 길이의 비), 머무는 동안 mid 쪽으로 가는 비
  roadMin: 4,                              // 꺾은선 길(line)은 폭(width, m)이 이 값 이상일 때만 바닥에 길 색으로 칠한다(시작값. 차 1대가 지나는 폭)
  planTol: 0.2, planGap: 0.7, planMinW: 1.8,              // 평면(plan)을 네모로 나눌 때 같은 값으로 보는 차이(mm), 평면 상자끼리 떼는 거리(mm, 칼집이 양쪽 0.3mm여서 0.6보다 크게), 네모 부분의 가장 좁은 폭(mm, 벽 두 장 1.2mm와 지붕이 설 폭. 이보다 얇은 줄은 이웃 줄에 합친다). 기존 네모 상자와는 그 칼집(2.15mm) + 0.5mm를 뗀다
  // 벽 색을 자료(사진)에서 받지 못한 건물은 하양(19번) 색종이를 붙인다.
  plain: ['#ffffff'], glass: '#33393c', walk: '#d9d5cc', snowFlakes: 1 / 260,
  // pace: 건물이 올라오고 색종이가 붙는 시간의 배수. 클수록 천천히 나타난다. 사진과 같은 화면은 카메라가 길 위에 있어 건물이 화면을 크게 지나가므로 기본값을 늦춘다(photoPace)
  pace: 1, photoPace: 1.7, photoHold: 1.5,
  rainDrops: 1 / 110, driftLeaves: 1 / 480 };   // rainDrops, driftLeaves: 카드 1mm²마다 떨어지는 빗방울과 꽃잎·잎의 장 수   // snowFlakes: 카드 1mm²마다 내리는 눈의 장 수

const KEYS = { top: ['title', 'seconds', 'scale', 'source', 'eras', 'buildings', 'rows', 'ground', 'props', 'camera', 'values', 'left_out', 'sky', 'snow', 'when', 'hideNames'], when: ['season', 'time', 'weather'], sky: ['color', 'h'], camera: ['from', 'mid', 'to'], photo: ['x', 'z', 'y', 'look', 'tilt', 'rise', 'fov', 'hold'], cam: ['fov', 'az', 'el', 'dist', 'target'],
  row: ['id', 'kind', 'x0', 'x1', 'zN', 'zS', 'h', 'wall', 'wallName', 'roof', 'name', 'era', 'until', 'untilHow'],
  building: ['id', 'x0', 'x1', 'zN', 'zS', 'plan', 'h', 'roof', 'roofColor', 'tower', 'wall', 'wallName', 'glass', 'shop', 'name', 'label', 'west', 'east', 'passage', 'replaced', 'gone', 'after', 'era', 'until', 'untilWhy', 'untilHow', 'bays', 'note', 'area', 'flat', 'front', 'zones', 'signs', 'drum'],
  drum: ['rim', 'cap', 'base', 'fins', 'lean', 'cover', 'band', 'bandW', 'plinth', 'stones', 'doors', 'low', 'lowGlass', 'terrace', 'terraceColor', 'core', 'apron'], door: ['at', 'w', 'h'], cap: ['kind', 'h'], core: ['r', 'color', 'roof'],
  zone: ['h', 'wall', 'glass', 'front'], sign: ['side', 'at', 'y', 'h', 'w', 'text', 'color', 'colors', 'ink', 'vertical', 'back', 'hide'],
  tower: ['w', 'd', 'h', 'dome', 'clock', 'roofColor'],
  ground: ['kind', 'x0', 'x1', 'zN', 'zS', 'line', 'width', 'dash', 'color', 'colorName', 'label', 'era', 'until'], prop: ['kind', 'x', 'z', 'color', 'size', 'view', 'turn', 'text', 'era', 'until'] };
const ROOFS = ['flat', 'hip', 'gable', 'hipgable', 'hall2', 'vault'], SIDES = ['building', 'row', 'road', 'yard', 'water'], GKIND = ['road', 'walk', 'yard', 'grass', 'water', 'mark'], PKIND = ['tree', 'fir', 'pine', 'baretree', 'car', 'bus', 'person', 'snowman', 'board', 'plane', 'windsock', 'statue', 'flower', 'lamp'], FRONTS = ['grid', 'bands', 'fins', 'curtain', 'small', 'plain'], SSIDE = ['south', 'west', 'east', 'roof'];
// 건물이 없어지는 방식. 장면 파일이 고르면(gone.how, untilHow) 그것, 고르지 않으면 까닭으로 정한다: 불탄 건물은 타기, 그 터에 다음 건물이 서면 내려가기, 그 밖은 떼기
//   타기 탄 구멍이 번져 없어진다 / 떼기 붙인 색종이를 뗀 뒤 흰 상자가 카드의 칼집으로 내려간다 / 흩어지기 조각이 사방으로 날아간다 / 내려가기 모양과 색 그대로 카드 속으로 내려간다
//   흩어지기는 여러 채에 한꺼번에 쓰면 건물이 폭파되는 것으로 보이므로 장면 파일이 골랐을 때만 쓴다
const HOWS = ['타기', '떼기', '흩어지기', '내려가기'];
const howOf = (how, why, next) => how || (/불|탐|화재/.test(why || '') ? '타기' : next ? '내려가기' : '떼기');
const fail = (m) => { throw new Error(`cut.js: ${m}`); };
const isHex = (c) => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c), num = (v) => typeof v === 'number' && Number.isFinite(v);
const only = (o, keys, what) => { for (const k of Object.keys(o)) if (!keys.includes(k)) fail(`${what}에 모르는 칸 「${k}」가 있습니다. 쓸 수 있는 칸: ${keys.join(', ')}. 만드는 법과 움직임은 장면 파일에 적지 않습니다(엔진에 없는 것이 필요하면 엔진에 더합니다)`); };

// values로 컷에서 바꿀 수 있는 값: 카드 여백, 바닥 칸의 크기, 이름표 글자 높이, 간격과 남기는 시간뿐이다. 만드는 법과 붙이는 동작을 가르는 값(touch, tallRatio, manyWindows 등)은 컷에서 바꾸지 못한다
const VALUE_KEYS = ['pace', 'margin', 'cell', 'field', 'tagSize', 'paperStep', 'boxStep', 'tail'];
// 창 색이 벽 색과 같은 번호로 바뀌면 창이 보이지 않는다. 그때는 창 색을 벽 번호를 뺀 가장 비슷한 번호로 고른다(금색, 은색은 뺀다)
const nearNot = (hex, avoid) => { let best = null, bd = Infinity; for (const n of Object.keys(SAEK)) { if (+n === avoid || +n === 24 || +n === 25) continue; const dd = saekDiff(hex, SAEK[n][1]); if (dd < bd) { bd = dd; best = +n; } } return best; };
function validate(d) {
  only(d, KEYS.top, '컷 자료'); only(d.values || {}, VALUE_KEYS, 'values');
  if (!d.title || !num(d.seconds) || !num(d.scale)) fail('title, seconds(초), scale(1m가 몇 mm인가)를 적습니다');
  if (!d.source || typeof d.source !== 'string') fail('source에 건물의 너비·깊이·높이를 받은 공개 건물 자료를 적습니다(사진이나 지도 화면을 눈으로 읽은 치수는 쓰지 않습니다)');
  if (d.eras !== undefined) {
    if (!(Array.isArray(d.eras) && d.eras.length >= 2 && d.eras.every((e) => typeof e === 'string' && e.length > 0) && new Set(d.eras).size === d.eras.length)) fail('eras는 시기 이름 2개 이상의 목록입니다');
  }
  const checkEra = (o, what) => {
    if (o.untilHow !== undefined && (o.until === undefined || !HOWS.includes(o.untilHow))) fail(`${what}: untilHow(없어지는 방식)는 until과 함께 ${HOWS.join(', ')} 가운데 하나로 적습니다`);
    if (o.era !== undefined || o.until !== undefined || o.untilWhy !== undefined) {
      if (!d.eras) fail(`${what}: era·until을 쓰려면 맨 위에 eras 목록을 적습니다`);
      if (o.era !== undefined && !d.eras.includes(o.era)) fail(`${what}: era 「${o.era}」가 eras에 없습니다`);
      if (o.until !== undefined && !d.eras.includes(o.until)) fail(`${what}: until 「${o.until}」가 eras에 없습니다`);
      const ei = o.era ? d.eras.indexOf(o.era) : 0, ui = o.until ? d.eras.indexOf(o.until) : d.eras.length - 1;
      if (ui < ei) fail(`${what}: until(${o.until})이 era(${o.era || d.eras[0]})보다 앞입니다`);
      if (o.until !== undefined && ui === d.eras.length - 1) fail(`${what}: 마지막 시기까지 남는 것에는 until을 적지 않습니다`);
      if (o.untilWhy !== undefined && typeof o.untilWhy !== 'string') fail(`${what}: untilWhy는 '헐림' 또는 '불탐'으로 적습니다`);
    }
  };
  if (!Array.isArray(d.buildings) || !d.buildings.length) fail('buildings가 비어 있습니다');
  const ids = new Set();
  for (const b of d.buildings) { only(b, KEYS.building, `건물 ${b.id}`);
    if (b.id === undefined || ids.has(String(b.id))) fail(`건물 id가 없거나 겹칩니다: ${b.id}`); ids.add(String(b.id));
    if (b.plan !== undefined) {   // 평면의 점(m). 돌려 놓인 건물, ㄱ자·ㄷ자·안뜰이 있는 평면
      if (!(Array.isArray(b.plan) && b.plan.length >= 3 && b.plan.every((q) => Array.isArray(q) && q.length === 2 && q.every(num)))) fail(`건물 ${b.id}: plan은 평면의 점 [[x, z], …](m, 3점 이상)입니다`);
      if (['x0', 'x1', 'zN', 'zS'].some((k) => b[k] !== undefined)) fail(`건물 ${b.id}: plan과 네모(x0, x1, zN, zS)를 함께 적지 않습니다`);
      if (!b.flat && (!num(b.h) || !(b.h > 0))) fail(`건물 ${b.id}: h(m)가 없습니다`); if (Math.abs(pArea(b.plan)) < 1) fail(`건물 ${b.id}: plan의 넓이가 1㎡보다 작습니다`); }
    else { for (const k of ['x0', 'x1', 'zN', 'zS', ...(b.flat ? [] : ['h'])]) if (!num(b[k])) fail(`건물 ${b.id}: ${k}(m)가 없습니다`);
      if (!(b.x1 > b.x0 && b.zS > b.zN && (b.flat || b.h > 0))) fail(`건물 ${b.id}: x0 < x1, zN < zS, h > 0이어야 합니다`); }
    // drum: 위로 벌어지는(또는 곧은) 둥근 건물. 윤곽은 plan(둥근 평면의 점)으로, 벽의 모양은 drum으로 적는다
    if (b.drum !== undefined) { const q = b.drum, pr = (P) => Array.isArray(P) && P.length && P.every((v) => Array.isArray(v) && v.length === 2 && v.every(num) && v[1] >= 0);
      if (!q || typeof q !== 'object' || Array.isArray(q)) fail(`건물 ${b.id}: drum은 {}(창이 있는 곧은 원통)이나 { cap, base, fins, … }입니다`); only(q, KEYS.drum, `건물 ${b.id}의 drum`);
      if (!b.plan) fail(`건물 ${b.id}: 둥근 건물(drum)의 윤곽은 plan(평면의 점)으로 적습니다`);
      if (q.fins === undefined) for (const k of ['lean', 'cover', 'band', 'bandW', 'plinth', 'stones', 'doors', 'low', 'lowGlass']) if (q[k] !== undefined) fail(`건물 ${b.id}: drum.${k}는 기운 판이 도는 벽에만 씁니다. fins(판의 수)와 함께 적습니다`); if (q.fins !== undefined && b.front !== undefined) fail(`건물 ${b.id}: 기운 판이 도는 벽(drum.fins)에는 front를 적지 않습니다`);
      if (q.cap !== undefined) { only(q.cap, KEYS.cap, `건물 ${b.id}의 drum.cap`); if (!['cone', 'dome'].includes(q.cap.kind) || !(num(q.cap.h) && q.cap.h > 0 && q.cap.h < b.h)) fail(`건물 ${b.id}: drum.cap은 { kind: 'cone' 또는 'dome', h: 지붕의 높이 m }입니다(h는 건물 높이보다 작게)`); if (q.core || q.terrace || q.rim !== undefined) fail(`건물 ${b.id}: 지붕(drum.cap)을 얹으면 rim, terrace, core를 적지 않습니다. 벽 높이는 h에서 지붕의 높이를 뺀 값입니다`); }
      for (const k of ['flat', 'tower', 'zones', 'signs', 'passage', 'bays']) if (b[k] !== undefined) fail(`건물 ${b.id}: 둥근 건물(drum)에는 ${k}를 적지 않습니다(엔진에 아직 없습니다)`);
      if (b.roof !== undefined && b.roof !== 'flat') fail(`건물 ${b.id}: 둥근 건물(drum)의 지붕은 평지붕입니다`);
      if (q.rim !== undefined && !(num(q.rim) && q.rim > 0 && q.rim <= b.h)) fail(`건물 ${b.id}: drum.rim은 벽 윗선의 높이(m)이고 h(꼭대기의 높이) 이하입니다`); if (q.base !== undefined && !(num(q.base) && q.base >= 0.6 && q.base <= 1.05)) fail(`건물 ${b.id}: drum.base는 땅에서의 반지름이 위 반지름의 몇 배인가입니다(0.6～1.05)`);
      if (q.fins !== undefined && !(Number.isInteger(q.fins) && q.fins >= 12 && q.fins <= 160)) fail(`건물 ${b.id}: drum.fins는 둘레를 도는 판의 수(12～160)입니다`); if (q.lean !== undefined && !(num(q.lean) && Math.abs(q.lean) <= 40)) fail(`건물 ${b.id}: drum.lean은 판의 위 끝이 아래 끝보다 둘레를 따라 돌아간 각도(도, -40～40)입니다`);
      if (q.cover !== undefined && !(Array.isArray(q.cover) && q.cover.length === 2 && q.cover.every((v) => num(v) && v >= 0.1 && v <= 0.9))) fail(`건물 ${b.id}: drum.cover는 판이 모듈에서 차지하는 폭의 비 [땅, 벽 윗선]입니다(0.1～0.9)`);
      for (const k of ['band', 'plinth']) if (q[k] !== undefined && !pr(q[k])) fail(`건물 ${b.id}: drum.${k}는 [[각도, 높이 m], …]입니다(각도는 남쪽 0, 동쪽 90, 서쪽 -90)`); if (q.plinth && !q.band) fail(`건물 ${b.id}: drum.plinth(아랫벽)는 band(띠)와 함께 적습니다`);
      for (const k of ['low', 'lowGlass', 'terraceColor', 'apron']) if (q[k] !== undefined && !isHex(q[k])) fail(`건물 ${b.id}: drum.${k}는 #rrggbb입니다`); if (q.stones !== undefined && !(Array.isArray(q.stones) && q.stones.length && q.stones.every(isHex))) fail(`건물 ${b.id}: drum.stones는 아랫벽의 색(#rrggbb) 목록입니다`);
      for (const e of q.doors || []) { only(e, KEYS.door, `건물 ${b.id}의 drum.doors`); for (const k of KEYS.door) if (!num(e[k])) fail(`건물 ${b.id}: drum.doors에는 at(각도), w(폭, 도), h(높이 m)를 적습니다`); }
      if (q.core !== undefined) { only(q.core, KEYS.core, `건물 ${b.id}의 drum.core`); if (!(num(q.core.r) && q.core.r > 0)) fail(`건물 ${b.id}: drum.core.r은 옥상 가운데 원통의 반지름(m)입니다`); for (const k of ['color', 'roof']) if (q.core[k] !== undefined && !isHex(q.core[k])) fail(`건물 ${b.id}: drum.core.${k}는 #rrggbb입니다`); }
      for (const k of ['bandW', 'terrace']) if (q[k] !== undefined && !(num(q[k]) && q[k] > 0)) fail(`건물 ${b.id}: drum.${k}(m)는 0보다 큰 수입니다`); }
    if (b.roof !== undefined && !ROOFS.includes(b.roof)) fail(`건물 ${b.id}: roof는 ${ROOFS.join(', ')} 가운데 하나입니다. 다른 지붕은 엔진에 더한 뒤에 씁니다`);
    for (const k of ['wall', 'glass', 'shop', 'roofColor']) if (b[k] !== undefined && !isHex(b[k])) fail(`건물 ${b.id}: ${k}는 사진에서 정한 색 '#rrggbb'로 적습니다(번호는 엔진이 정합니다)`);
    if (b.tower !== undefined) {
      if (!b.tower || typeof b.tower !== 'object' || Array.isArray(b.tower)) fail(`건물 ${b.id}: tower는 { w, d, h, dome, clock, roofColor }입니다`);
      only(b.tower, KEYS.tower, `건물 ${b.id}의 tower`);
      for (const k of ['w', 'd', 'h']) if (!num(b.tower[k]) || !(b.tower[k] > 0)) fail(`건물 ${b.id}의 tower.${k}(m)는 0보다 큰 수입니다`);
      if (!b.flat && !(b.tower.h > b.h)) fail(`건물 ${b.id}의 tower.h(${b.tower.h}m)는 건물 높이 h(${b.h}m)보다 커야 합니다`);
      for (const k of ['dome', 'clock']) if (b.tower[k] !== undefined && typeof b.tower[k] !== 'boolean') fail(`건물 ${b.id}의 tower.${k}는 true 또는 false입니다`);
      if (b.tower.roofColor !== undefined && !isHex(b.tower.roofColor)) fail(`건물 ${b.id}의 tower.roofColor는 '#rrggbb'입니다`);
    }
    // 앞모습: front 창의 짜임, zones 아래부터 위로 층마다 다른 색과 짜임, signs 간판
    const flatTop = !b.flat && ['flat', 'vault'].includes(b.roof || 'flat'); for (const k of ['front', 'zones']) if (b[k] !== undefined && !flatTop) fail(`건물 ${b.id}: ${k}는 평지붕(flat)과 둥근 지붕(vault) 건물에만 적습니다`);
    if (b.front !== undefined && !FRONTS.includes(b.front)) fail(`건물 ${b.id}: front는 ${FRONTS.join(', ')} 가운데 하나입니다`);
    if (b.zones !== undefined) { if (!Array.isArray(b.zones) || !b.zones.length) fail(`건물 ${b.id}: zones는 아래부터 적은 목록입니다`); let y = 0; b.zones.forEach((z, i) => { only(z, KEYS.zone, `건물 ${b.id}의 zones`); const last = i === b.zones.length - 1; if (last ? z.h !== undefined : !(num(z.h) && z.h > y && z.h < b.h)) fail(`건물 ${b.id}: zones의 h는 그 부분이 끝나는 높이(m)입니다. 아래부터 커지게 적고 맨 위에는 적지 않습니다`); y = z.h || y;
      for (const k of ['wall', 'glass']) if (z[k] !== undefined && !isHex(z[k])) fail(`건물 ${b.id}: zones의 ${k}는 #rrggbb입니다`); if (z.front !== undefined && !FRONTS.includes(z.front)) fail(`건물 ${b.id}: zones의 front는 ${FRONTS.join(', ')} 가운데 하나입니다`); }); }
    if (b.signs !== undefined) { if (b.flat || !Array.isArray(b.signs)) fail(`건물 ${b.id}: signs는 세우는 건물에 적는 간판 목록입니다`); for (const s of b.signs) { only(s, KEYS.sign, `건물 ${b.id}의 signs`); if (!SSIDE.includes(s.side)) fail(`건물 ${b.id}: 간판의 side는 ${SSIDE.join(', ')} 가운데 하나입니다(붙는 벽이 보는 쪽)`);
      if (!(num(s.h) && s.h > 0)) fail(`건물 ${b.id}: 간판에 h(높이 m)를 적습니다`); if (s.side !== 'roof' && !num(s.y)) fail(`건물 ${b.id}: 벽에 붙는 간판에 y(가운데 높이 m)를 적습니다`); if (!s.text && !(num(s.w) && s.w > 0)) fail(`건물 ${b.id}: 글자가 없는 간판에는 w(너비 m)를 적습니다`);
      if (s.hide !== undefined && typeof s.hide !== 'boolean') fail(`건물 ${b.id}: 간판의 hide는 true 또는 false입니다`);
      for (const c of [s.color, s.ink, ...(s.colors || [])]) if (c !== undefined && !isHex(c)) fail(`건물 ${b.id}: 간판의 색은 #rrggbb입니다`); if (s.text !== undefined && typeof s.text !== 'string') fail(`건물 ${b.id}: 간판의 text는 글자입니다`); } }
    checkEra(b, `건물 ${b.id}`);
    if (d.eras && (b.gone || b.after !== undefined)) fail(`건물 ${b.id}: eras를 쓰는 컷에서는 gone·after 대신 era·until로 적습니다`);
    for (const k of ['west', 'east']) if (b[k] !== undefined && !SIDES.includes(b[k])) fail(`건물 ${b.id}: ${k}는 ${SIDES.join(', ')} 가운데 하나입니다(그 옆에 있는 것)`);
    if (b.gone !== undefined && !(b.gone && num(b.gone.at) && typeof b.gone.why === 'string')) fail(`건물 ${b.id}: gone은 { at: 없어지기 시작하는 초, why: '헐림' 또는 '불탐' }입니다`);
    if (b.gone && b.gone.how !== undefined && !HOWS.includes(b.gone.how)) fail(`건물 ${b.id}: gone.how(없어지는 방식)는 ${HOWS.join(', ')} 가운데 하나입니다`);
    if (b.gone) { const nx = d.buildings.some((o) => String(o.after) === String(b.id)), hw = howOf(b.gone.how, b.gone.why, nx), len = hw === '타기' ? 2.2 : hw === '떼기' ? (b.roof && b.roof !== 'flat' ? 2.7 : 2.2) : 1.6;
      if (nx && hw === '떼기') fail(`건물 ${b.id}: 그 터에 다음 건물이 서면 칼집이 겹쳐 gone.how에 떼기를 쓸 수 없습니다. 내려가기, 흩어지기, 타기 가운데 고릅니다(eras 컷에서는 떼기도 됩니다)`);
      if (b.gone.at + len > d.seconds) fail(`건물 ${b.id}: gone.at(${b.gone.at}초)에서 없어지는 데 ${len}초가 걸립니다. seconds를 늘리거나 at을 앞당깁니다`); }
    if (b.wallName !== undefined && !GALLAE[b.wallName]) fail(`건물 ${b.id}: wallName은 ${Object.keys(GALLAE).join(', ')} 가운데 하나입니다`);
    for (const k of ['name', 'label', 'note']) if (b[k] !== undefined && typeof b[k] !== 'string') fail(`건물 ${b.id}: ${k}는 글자로 적습니다`);
    // flat: 세우지 않고 바닥에 표시하는 건물. 그림에 맞춰 고르는 표현이고, 엔진이 못 만드는 모양을 넘기는 방법이 아니다
    if (b.flat !== undefined && typeof b.flat !== 'boolean') fail(`건물 ${b.id}: flat은 true 또는 false입니다`);
    // 바닥에 표시하는 건물은 높이를 쓰지 않는다. h는 적지 않아도 되고, 적으면 0보다 큰 수여야 한다
    if (b.flat && b.h !== undefined && !(num(b.h) && b.h > 0)) fail(`건물 ${b.id}: h(m)는 0보다 큰 수입니다(바닥에 표시하는 건물은 h를 적지 않아도 됩니다)`);
    if (b.flat) for (const k of ['gone', 'after', 'passage', 'replaced', 'west', 'east', 'bays', 'tower']) if (b[k] !== undefined) fail(`건물 ${b.id}: 바닥에 표시하는 건물(flat)에는 ${k}를 적지 않습니다`); }
  if (!d.buildings.some((b) => !b.flat)) fail('세우는 건물이 없습니다. flat이 아닌 건물이 1채는 있어야 합니다');
  for (const b of d.buildings) if (b.after !== undefined && b.gone) fail(`건물 ${b.id}: 앞 건물이 없어진 뒤에 서고(after) 같은 컷에서 다시 없어지는(gone) 건물은 엔진에 아직 없습니다. 컷을 나눕니다`);
  for (const b of d.buildings) if (b.after !== undefined) { const o = d.buildings.find((x) => String(x.id) === String(b.after)); if (!o || !o.gone) fail(`건물 ${b.id}: after에는 이 컷에서 없어지는 건물(gone이 있는 건물)의 id를 적습니다`); }
  // 자료에 있는데 장면에 넣지 않은 건물은 left_out에 { id, why }로 적는다
  if (d.left_out !== undefined && !(Array.isArray(d.left_out) && d.left_out.every((o) => o && o.id !== undefined && typeof o.why === 'string'))) fail('left_out은 [{ id, why: \'뺀 까닭\' }, …]입니다');
  for (const b of d.buildings) if (b.area !== undefined && !(num(b.area) && b.area > 0)) fail(`건물 ${b.id}: area는 자료의 바닥 면적(㎡)입니다`);
  const rids = new Set();
  for (const r of d.rows || []) { only(r, KEYS.row, `행각·담장 ${r.id}`); if (!['row', 'wall'].includes(r.kind)) fail(`행각·담장 ${r.id}: kind는 row(행각, 회랑) 또는 wall(담장)입니다`);
    if (r.id === undefined || rids.has(String(r.id))) fail(`행각·담장 id가 없거나 겹칩니다: ${r.id}`); rids.add(String(r.id));
    for (const k of ['x0', 'x1', 'zN', 'zS', 'h']) if (!num(r[k])) fail(`행각·담장 ${r.id}: ${k}(m)가 없습니다`); if (!(r.x1 > r.x0 && r.zS > r.zN && r.h > 0)) fail(`행각·담장 ${r.id}: x0 < x1, zN < zS, h > 0이어야 합니다`);
    for (const k of ['wall', 'roof']) if (r[k] !== undefined && !isHex(r[k])) fail(`행각·담장 ${r.id}: ${k}는 #rrggbb입니다`);
    if (r.wallName !== undefined && !GALLAE[r.wallName]) fail(`행각·담장 ${r.id}: wallName은 ${Object.keys(GALLAE).join(', ')} 가운데 하나입니다`);
    checkEra(r, `행각·담장 ${r.id}`); if (r.untilHow === '떼기') fail(`행각·담장 ${r.id}: untilHow는 타기, 흩어지기, 내려가기 가운데 하나입니다(떼기는 접은 상자에만 씁니다)`);
    if (r.era !== undefined && d.eras.indexOf(r.era) > 0) fail(`행각·담장 ${r.id}: 새로 서는 행각·담장은 엔진에 아직 없습니다(처음 시기부터 서 있고 until로 없어질 수 있습니다)`); }
  for (const g of d.ground || []) { only(g, KEYS.ground, '바닥 구역'); if (!GKIND.includes(g.kind)) fail(`바닥 구역의 kind는 ${GKIND.join(', ')} 가운데 하나입니다`);
    if (g.kind === 'mark' && g.line === undefined) fail('길에 칠한 선(mark)은 line과 width로 적습니다'); if (g.dash !== undefined && !(g.kind === 'mark' && Array.isArray(g.dash) && g.dash.length === 2 && g.dash.every((v) => num(v) && v > 0))) fail('dash는 mark에만 적는 [칠한 길이, 띄운 길이](m)입니다');
    if (g.line !== undefined) {   // 꺾은선 길. line [[x, z], …](m), width(m)
      if (!(Array.isArray(g.line) && g.line.length >= 2 && g.line.every((q) => Array.isArray(q) && q.length === 2 && q.every(num)))) fail(`바닥 구역 ${g.kind}: line은 [[x, z], …](m, 2점 이상)입니다`);
      if (!(num(g.width) && g.width > 0)) fail(`바닥 구역 ${g.kind}: line에는 길의 폭 width(m)를 적습니다`);
      if (['x0', 'x1', 'zN', 'zS'].some((k) => g[k] !== undefined)) fail(`바닥 구역 ${g.kind}: line과 네모(x0, x1, zN, zS)를 함께 적지 않습니다`); }
    else for (const k of ['x0', 'x1', 'zN', 'zS']) if (!num(g[k])) fail(`바닥 구역 ${g.kind}: ${k}(m)가 없습니다`); if (g.line === undefined && !(g.x1 > g.x0 && g.zS > g.zN)) fail(`바닥 구역 ${g.kind}: x0 < x1, zN < zS여야 합니다`);
    if (g.color !== undefined && !isHex(g.color)) fail('바닥 구역의 color는 #rrggbb입니다'); if (g.colorName !== undefined && !GALLAE[g.colorName]) fail(`바닥 구역의 colorName은 ${Object.keys(GALLAE).join(', ')} 가운데 하나입니다`);
    if (g.label !== undefined && typeof g.label !== 'string') fail('바닥 구역의 label은 글자로 적습니다'); checkEra(g, '바닥 구역'); }
  for (const p of d.props || []) { only(p, KEYS.prop, '작은 종이'); if (!PKIND.includes(p.kind) || !num(p.x) || !num(p.z)) fail(`작은 종이는 kind(${PKIND.join(', ')}), x, z(m)를 적습니다`);
    if (p.color !== undefined && !isHex(p.color)) fail('작은 종이의 color는 #rrggbb입니다'); if (p.size !== undefined && !(num(p.size) && p.size > 0)) fail('작은 종이의 size는 0보다 큰 수입니다'); if (p.view !== undefined && !['side', 'front'].includes(p.view)) fail('작은 종이의 view는 side(옆모습), front(앞모습)입니다(차와 버스)'); if (p.turn !== undefined && !num(p.turn)) fail('작은 종이의 turn은 돌려 세운 각도(도)입니다'); if (p.text !== undefined && (p.kind !== 'board' || typeof p.text !== 'string')) fail('text는 표지판(board)에만 적는 글자입니다'); checkEra(p, '작은 종이'); }
  // hideNames: 이름을 가린다. true면 화면의 글자를 모두, 목록이면 적은 건물의 간판과 이름표만('board'는 길가의 표지판)
  if (d.hideNames !== undefined) { const H = d.hideNames; if (!(typeof H === 'boolean' || (Array.isArray(H) && H.length && H.every((v) => typeof v === 'string' || num(v))))) fail("hideNames는 true(모든 이름)나 건물 id의 목록입니다. 길가의 표지판은 'board'로 적습니다");
    if (Array.isArray(H)) for (const v of H) if (v !== 'board' && !d.buildings.some((b) => String(b.id) === String(v))) fail(`hideNames에 적은 ${v}가 buildings에 없습니다`); }
  // when: 계절, 때, 날씨. 'now'면 찍는 컴퓨터의 날짜와 시각에서 정한다
  if (d.when !== undefined && d.when !== 'now') { const w = d.when; if (!w || typeof w !== 'object' || Array.isArray(w) || !Object.keys(w).length) fail("when은 'now' 또는 { season, time, weather }입니다"); only(w, KEYS.when, 'when');
    for (const [k, L] of [['season', [...SEASON, 'now']], ['time', [...TIME, 'now']], ['weather', WEATHER]]) if (w[k] !== undefined && !L.includes(w[k])) fail(`when의 ${k}는 ${L.join(', ')} 가운데 하나입니다`); }
  if (d.snow !== undefined && typeof d.snow !== 'boolean') fail('snow는 true 또는 false입니다(눈이 내리고 쌓인 겨울 장면)');
  if (d.sky !== undefined) { if (!d.sky || typeof d.sky !== 'object' || Array.isArray(d.sky)) fail('sky는 { color, h }입니다(하늘 종이의 색 #rrggbb와 높이 m)'); only(d.sky, KEYS.sky, 'sky');
    if (d.sky.color !== undefined && !isHex(d.sky.color)) fail('sky의 color는 #rrggbb입니다'); if (d.sky.h !== undefined && !(num(d.sky.h) && d.sky.h > 0)) fail('sky의 h(m)는 0보다 큰 수입니다'); }
  const c = d.camera;
  // 사진과 같은 화면(photo): 사진을 찍은 곳과 방향에 카메라를 두고 그대로 머문다. to를 함께 적으면 색이 다 붙은 뒤 카드 전체 화면으로 물러난다
  if (c && c.photo) { only(c, ['photo', 'to'], 'camera(photo를 쓸 때)'); only(c.photo, KEYS.photo, 'camera.photo'); for (const k of ['x', 'z', 'look', 'fov']) if (!num(c.photo[k])) fail(`camera.photo에 ${k}(수)가 없습니다. x, z는 찍은 곳(m), look은 본 방향(도, 0이 북쪽이고 시계 방향), fov는 세로 화각(도)입니다`);
    for (const k of ['y', 'tilt', 'rise', 'hold']) if (c.photo[k] !== undefined && !num(c.photo[k])) fail(`camera.photo의 ${k}는 수입니다`); if (Math.abs(c.photo.tilt || 0) > 60) fail('camera.photo의 tilt(위로 든 각도)는 -60에서 60 사이입니다');
    if (Math.abs(((c.photo.look % 360) + 540) % 360 - 180) > 60) fail('camera.photo의 look은 북쪽(0)에서 60도 안으로 적습니다. 하늘 종이와 빛이 북쪽을 보는 화면에 맞춰져 있어, 사진이 본 방향이 북쪽이 되게 건물 자료를 돌려 적습니다(scripts/from_photo.py가 돌려 줍니다)');
    if (c.to === undefined) return; only(c.to, KEYS.cam, 'camera.to'); for (const q of ['fov', 'az', 'el', 'dist']) if (!num(c.to[q])) fail(`camera.to에 ${q}(수)가 없습니다`); if (!(Array.isArray(c.to.target) && c.to.target.length === 3 && c.to.target.every(num))) fail('camera.to의 target은 [x, y, z](mm)입니다'); return; }
  if (!c || !c.from || !c.mid || !c.to) fail('camera에 from(가까운 화면), mid, to(카드 전체 화면)를 적습니다. 카메라는 끝까지 움직입니다');
  only(c, KEYS.camera, 'camera');   // 카메라가 움직이는 시간(um 등)은 엔진이 정한다
  for (const k of KEYS.camera) { only(c[k], KEYS.cam, `camera.${k}`); for (const q of ['fov', 'az', 'el', 'dist']) if (!num(c[k][q])) fail(`camera.${k}에 ${q}(수)가 없습니다`);
    if (!(Array.isArray(c[k].target) && c[k].target.length === 3 && c[k].target.every(num))) fail(`camera.${k}의 target은 [x, y, z](mm)입니다`); }
}

// ---------------------------------------------------------------- 그리는 도구
const lerp = (a, b, u) => a + (b - a) * u, mixCam = (A, B, u) => ({ ...(A.near ? { near: A.near, rise: lerp(A.rise || 0, B.rise || 0, u) } : {}), fov: lerp(A.fov, B.fov, u), az: lerp(A.az, B.az, u), el: lerp(A.el, B.el, u), dist: lerp(A.dist, B.dist, u), target: [0, 1, 2].map((i) => lerp(A.target[i], B.target[i], u)) });
const camPath = (N, A, M, B, um = 0.45) => { const out = []; for (let n = 0; n < N; n++) { const u = n / (N - 1); out.push(u < um ? mixCam(A, M, smooth(u / um)) : mixCam(M, B, (u - um) / (1 - um))); } return out; };
const wins = (x0, y0, W, H, rows, cols, fw = 0.62, fh = 0.5) => { const o = [], cw = W / cols, rh = H / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) o.push(rect(cw * fw, rh * fh, x0 + c * cw + cw * (1 - fw) / 2, y0 + r * rh + rh * (1 - fh) / 2)); return o; };
// 면 1개의 겉면. add(이름, 점, 색, 장 수)로 붙인다. kind: press 창 색 1장 위에 창을 오린 벽 1장 / windows 벽 1장 위에 창 조각을 하나씩 / stack 창 색 1장 위에 창을 오린 벽을 아래부터 여러 장
// front: 창의 짜임. grid 네모 창(기본) / bands 가로 띠 창 / fins 세로줄 / curtain 유리벽(가는 틀) / small 작은 창이 촘촘한 벽 / plain 창이 없는 벽. base: 1층 자리로 비우는 높이(mm)
function face(add, kind, x0, W, H, rows, cols, C, front = 'grid', base = Math.min(3.0, H * 0.3)) {
  if (front === 'plain') { if (W >= 1.8 && H >= 2.4) add('wall', rect(W - 1.2, H - 1.4 - (base ? base - 0.4 : 0), x0 + 0.6, base ? base + 0.2 : 0.6), C.wall, 1); return; }
  if (front !== 'grid') { const sh = base, y0 = sh + 0.2, top = H - 1.0, U = top - y0; if (W < 3 || U < 2) return; add('glass', rect(W - 1.2, top - 0.6, x0 + 0.6, 0.6), C.glass, 1);
    if (front === 'bands') { const n = Math.max(1, Math.min(rows, Math.floor(U / 1.8))), rh = U / (n + 0.45); for (let k = 0; k <= n; k++) add(`bd${k}`, rect(W - 1.2, rh * 0.45, x0 + 0.6, y0 + k * rh), C.wall, 2); }
    else if (front === 'fins') { const n = Math.max(2, Math.min(Math.round(cols * 1.6), Math.floor((W - 1.2) / 1.7))), cw = (W - 1.2) / (n + 0.4); for (let k = 0; k <= n; k++) add(`fn${k}`, rect(cw * 0.4, U, x0 + 0.6 + k * cw, y0), C.wall, 2); add('cap', rect(W - 1.2, Math.min(1.6, U * 0.08), x0 + 0.6, top - Math.min(1.6, U * 0.08)), C.wall, 3); }
    else { const cu = front === 'curtain', r2 = Math.max(1, Math.min(rows, Math.floor(U / (cu ? 2.4 : 1.7)))), c2 = Math.max(1, Math.min(cu ? cols : Math.round(cols * 1.5), Math.floor((W - 1.8) / (cu ? 2.4 : 1.7)))), nb = kind === 'stack' ? Math.min(r2, Math.max(2, Math.round(H / 20))) : 1; let r0 = 0; const rh = U / r2;
      for (let k = 0; k < nb; k++) { const r1 = Math.round(r2 * (k + 1) / nb), ya = y0 + r0 * rh + (k ? 0.12 : 0), yb = y0 + r1 * rh - (k < nb - 1 ? 0.12 : 0); add(`wl${k}`, [rect(W - 1.2, yb - ya, x0 + 0.6, ya), ...wins(x0 + 0.9, y0 + r0 * rh, W - 1.8, (r1 - r0) * rh, r1 - r0, c2, cu ? Math.min(0.86, 1 - 0.65 * c2 / (W - 1.8)) : 0.5, cu ? Math.min(0.84, 1 - 0.65 / rh) : 0.48)], C.wall, 2); r0 = r1; } }   // 유리벽의 틀은 0.65mm보다 가늘게 하지 않는다(가위로 오린 모서리가 구멍마다 0.25mm까지 바깥으로 옮겨져, 더 가늘면 이웃한 구멍이 닿아 막힌다)
    if (C.shop && sh > 1.4) add('shop', [rect(W - 1.2, sh - 0.9, x0 + 0.6, 0.6), ...wins(x0 + 1.4, 1.1, W - 2.8, sh - 1.9, 1, Math.max(2, Math.round(cols / 2)), 0.7, 0.9)], C.shop, 2); return; }
  const sh = base, top = H - 1.0, wy = sh + 1.0, wh = top - sh - 2.6, ws = wh > 1.5 ? wins(x0 + 1.2, wy, W - 2.4, wh, rows, cols) : [];
  if (kind === 'windows') { const cw = (W - 2.4) / cols, rh = wh / rows, px = Math.min(0.2, cw * 0.38 * 0.35), py = Math.min(0.2, rh * 0.5 * 0.35);
    add('wall', rect(W - 1.2, top - sh - 0.2, x0 + 0.6, sh + 0.2), C.wall, 1); ws.forEach((r, i) => add(`pw${i}`, [[r[0][0] - px, r[0][1] - py], [r[1][0] + px, r[1][1] - py], [r[2][0] + px, r[2][1] + py], [r[3][0] - px, r[3][1] + py]], C.lit && C.wall !== saek(21) && hash01(`${i}_${W.toFixed(1)}_${C.wall}`) < 0.28 ? saek(21) : C.glass, 2)); }   // 밤에는 창 몇 개가 꺼져 있다
  else { add('glass', rect(W - 1.2, top - 0.6, x0 + 0.6, 0.6), C.glass, 1);
    if (kind === 'stack' && rows >= 3) { const nb = Math.min(rows, Math.max(3, Math.round(H / 16))), rh = wh / rows; let r0 = 0;
      for (let k = 0; k < nb; k++) { const r1 = Math.round(rows * (k + 1) / nb), ya = k === 0 ? sh + 0.2 : wy + r0 * rh + 0.22, yb = k === nb - 1 ? top : wy + r1 * rh - 0.22;
        add(`blk${k}`, [rect(W - 1.2, yb - ya, x0 + 0.6, ya), ...ws.slice(r0 * cols, r1 * cols)], C.wall, 2); r0 = r1; } }
    else add('wall', [rect(W - 1.2, top - sh - 0.2, x0 + 0.6, sh + 0.2), ...ws], C.wall, 2); }
  if (C.shop && sh > 1.4) add('shop', [rect(W - 1.2, sh - 0.9, x0 + 0.6, 0.6), ...wins(x0 + 1.4, 1.1, W - 2.8, sh - 1.9, 1, Math.max(2, Math.round(cols / 2)), 0.7, 0.9)], C.shop, 2); }
// 평지붕 건물의 벽 1장에서 높이 y0부터 H만큼을 붙인다. zones가 있으면 부분마다 색과 짜임을 달리해 아래부터 붙인다(부분 사이에 흰 종이가 1.6mm 보인다)
function wallFront(add, g, x0, W, y0, H, cols, K) { const b = g.b, rowsOf = (h) => Math.max(1, Math.round(g.rows * h / g.H)), low = Math.min(3.0, g.H * 0.3), up = (dy, pre) => (nm, pts, c, ply) => { const sh = (R) => (Array.isArray(R[0][0]) ? R.map(sh) : R.map(([u, v]) => [u, v + dy])); add(pre + nm, dy ? sh(pts) : pts, c, ply); };
  if (!b.zones) return face(up(y0, ''), g.kind, x0, W, H, y0 || H < g.H - 0.01 ? rowsOf(H) : g.rows, cols, y0 ? Object.assign({}, g.C, { shop: null }) : g.C, b.front, y0 ? 0 : Math.min(3.0, H * 0.3));
  let a = 0; b.zones.forEach((z, i) => { const e = z.h ? z.h * K : g.H, ya = Math.max(a, y0), yb = Math.min(e, y0 + H); a = e; if (yb - ya < 3.2) return; const ground = ya === 0;
    const w = z.wall ? saek(nearSaek(z.wall, { noMetal: true })) : g.C.wall; let gl = z.glass && !g.C.lit ? saek(nearSaek(z.glass, { noMetal: true })) : g.C.glass; if (gl === w) gl = saek(nearNot(z.glass || b.glass || '#33393c', nearSaek(w)));
    face(up(ya, `z${i}_`), g.kind, x0, W, yb - ya, rowsOf(yb - ya), cols, { lit: g.C.lit, wall: w, glass: gl, shop: ground ? g.C.shop : null }, z.front || b.front, ground ? low : 0); }); }
// 간판. 벽의 바깥에서 본 왼쪽 끝이 0인 좌표로 자리를 정하고, 벽의 바깥쪽이 뒷면인 상자(pbox)에서는 좌우를 뒤집어 붙인다
//   text가 있으면 글자를 윤곽으로 따서 오린 색종이로 붙인다. color(바탕)를 적지 않으면 벽에 글자만 붙인다. vertical이면 글자를 위에서 아래로 놓는다
const glyphs = (S, text, size, vertical) => { const out = []; let x = 0, y = 0, w = 0, h = 0; const box = (gs) => { let a = [1e9, 1e9, -1e9, -1e9]; for (const g of gs) for (const [u, v] of g[0]) a = [Math.min(a[0], u), Math.min(a[1], v), Math.max(a[2], u), Math.max(a[3], v)]; return a; };
  const put = (gs, dx, dy) => gs.forEach((g) => out.push(g.map((r) => r.map(([u, v]) => [u + dx, v + dy]))));
  if (!vertical) { const t = S.traceText(text, size), b = box(t.groups); put(t.groups, -b[0], -b[1]); return { w: b[2] - b[0], h: b[3] - b[1], gs: out }; }
  const cs = [...text].map((c) => (c === ' ' ? null : S.traceText(c, size))), bs = cs.map((t) => t && box(t.groups)); w = Math.max(...bs.filter(Boolean).map((b) => b[2] - b[0])); const step = size * 1.02; h = step * cs.length - (step - size * 0.86);
  cs.forEach((t, i) => { if (t) put(t.groups, (w - (bs[i][2] - bs[i][0])) / 2 - bs[i][0], h - step * i - size * 0.86 - bs[i][1] + (size * 0.86 - (bs[i][3] - bs[i][1])) / 2); }); return { w, h, gs: out }; };
const signColors = (s) => ({ cols: (s.colors || (s.color ? [s.color] : [])).map((c) => saek(nearSaek(c, { noMetal: true }))), ink: saek(nearSaek(s.ink || (s.color || s.colors ? '#ffffff' : '#231f20'), { noMetal: true })) });
// hide: 이름을 가린 간판. 글자를 오리지 않고 같은 자리, 같은 크기의 네모 색종이 1장을 붙인다. 여러 색의 띠(colors)는 띠만 남긴다
// 색은 바탕 색이고, 바탕이 없거나 하양이면 글자 색이다. 그 색이 붙는 곳의 벽이나 창과 비슷하면(back) 네모가 창에 섞여 보이므로 하양, 검정, 빨강 차례로 바꾸고, 다 비슷하면 가장 많이 다른 색을 쓴다
const hiddenSign = (s, w, h, back = []) => { const { cols, ink } = signColors(s); if (cols.length > 1) return cols.map((c, i) => [`p${i}`, rect(w, h / cols.length - (i < cols.length - 1 ? 0.5 : 0), -w / 2, -h / 2 + i * h / cols.length), c, 0]);
  const far = (c) => Math.min(99, ...back.map((q) => saekDiff(c, q))), list = [...(cols[0] && cols[0] !== saek(19) ? [cols[0]] : []), ink, saek(19), saek(21), saek(3)], c = list.find((q) => far(q) > 20) || list.reduce((a, q) => (far(q) > far(a) ? q : a));
  return [['p0', rect(w, h, -w / 2, -h / 2), c, 0]]; };
// 간판이 붙는 높이의 벽과 창의 색. 옥상 판은 흰 종이 위에 붙으므로 하양이다
const signBack = (g, s) => { if (s.side === 'roof') return [saek(19)]; const Z = g.b.zones; if (!Z) return [g.C.wall, g.C.glass]; const z = Z.find((q) => !q.h || (s.y ?? 0) <= q.h) || Z[Z.length - 1], col = (h, d) => (h ? saek(nearSaek(h, { noMetal: true })) : d); return [col(z.wall, g.C.wall), col(z.glass, g.C.glass)]; };
// 이름을 가리는 컷의 자료: 고른 건물의 간판에 hide를 붙이고 이름표를 뺀다. true면 길과 구역의 이름, 표지판의 글자도 뺀다
const hideNamesIn = (d) => { const H = d.hideNames; if (!H) return d; const all = H === true, has = (id) => all || H.some((v) => String(v) === String(id)), drop = (o, k) => { const c = Object.assign({}, o); delete c[k]; return c; };
  return Object.assign({}, d, { buildings: d.buildings.map((b) => (has(b.id) ? Object.assign(drop(b, 'label'), b.signs ? { signs: b.signs.map((s) => Object.assign({}, s, { hide: true })) } : {}) : b)), ground: (d.ground || []).map((g) => (all ? drop(g, 'label') : g)), props: (d.props || []).map((p) => (p.kind === 'board' && (all || H.includes('board')) ? drop(p, 'text') : p)) }); };
function signPieces(S, s, K, back) { const { cols, ink } = signColors(s), pad = cols.length ? Math.max(0.35, (s.vertical ? (s.w || s.h / [...s.text || ' '].length) : s.h) * K * 0.16) : 0, size = s.vertical ? (s.w ? s.w * K - 2 * pad : s.h * K / ([...s.text || ' '].length * 1.02)) : (s.h * K - (cols.length ? 2 * pad : 0)) / 0.9, T = s.text ? glyphs(S, s.text, Math.max(0.8, size), s.vertical) : null;
  const w = Math.max(s.w ? s.w * K : 0, T ? T.w + (cols.length ? 2 * pad : 0) : 0), h = Math.max(s.vertical && !cols.length ? 0 : s.h * K, T ? T.h : 0), out = [];   // [이름, 점, 색, 단]
  cols.forEach((c, i) => out.push([`p${i}`, rect(w, h / cols.length - (i < cols.length - 1 ? 0.5 : 0), -w / 2, -h / 2 + i * h / cols.length), c, 0])); if (T) T.gs.forEach((g, i) => out.push([`t${i}`, g.map((r) => r.map(([u, v]) => [u - T.w / 2, v - T.h / 2])), ink, cols.length ? 1 : 0])); return { w, h, out: s.hide && s.text ? hiddenSign(s, w, h, back) : out }; }
// 지붕을 얹는 건물의 면: 전각·문·한옥은 아랫단·기둥·창(hallFace), 벽돌·석조 건물은 아랫단과 줄지어 뚫은 창이 있는 벽(brickRoofFace)
// 높이만으로는 큰 전각과 2층 벽돌 건물이 갈리지 않는다. 벽돌·석조 건물로 보는 것은 자료에 탑(tower)이나 지붕 색(roofColor)이 있고 창 줄이 3줄 이상이며 팔작지붕이 아닌 건물뿐이다
const isBrick = (g) => g.rows >= 3 && !!(g.b.tower || g.b.roofColor) && g.b.roof !== 'hipgable';
function hallFace(add, x0, W, H, C) { if (W < 3) return; const bh = Math.min(2.2, H * 0.3), py = 0.6 + bh + 0.5; add('base', rect(W - 1.2, bh, x0 + 0.6, 0.6), C.shop || C.glass, 1); const n = Math.max(1, Math.round(W / 6)), cw = (W - 1.2) / n;
  for (let j = 0; j <= n; j++) add(`post${j}`, rect(0.9, H - py - 0.5, x0 + 0.6 + j * cw - (j === n ? 0.9 : 0), py), C.wall, 1);
  for (let j = 0; j < n; j++) if (cw > 3.4) add(`win${j}`, rect(cw - 2.9, (H - py - 0.9) * 0.55, x0 + 0.6 + j * cw + 1.45, py + 0.2 + (H - py - 0.9) * 0.2), C.glass, 1); }
function brickRoofFace(add, x0, W, H, rN, cols, C, porch = false) { if (W < 3) return;
  const bh = Math.min(1.3, H * 0.22), wy = 0.5 + bh + 0.55, wh = H - wy - 0.55;
  add('base', rect(W - 1.2, bh, x0 + 0.6, 0.5), C.shop || C.glass, 1);
  if (wh > 1.4) { const nr = Math.max(1, Math.min(rN, Math.floor(wh / 1.5))), ws = wins(x0 + 1.3, wy + 0.25, W - 2.6, wh - 0.5, nr, cols, 0.54, 0.54);
    add('glass', rect(W - 1.2, wh, x0 + 0.6, wy), C.glass, 1); add('wall', [rect(W - 1.2, wh, x0 + 0.6, wy), ...ws], C.wall, 2); }
  else add('wall', rect(W - 1.2, Math.max(0.8, wh), x0 + 0.6, wy), C.wall, 1);
  if (porch && C.shop && W > 14 && H > 5) { const pw = Math.min(4.2, W * 0.16), ph = Math.min(2.6, H * 0.44), cx = x0 + W / 2;
    add('porch', [rect(pw, ph, cx - pw / 2, 0.5), rect(pw * 0.44, ph * 0.68, cx - pw * 0.22, 0.5)], C.shop, 3); } }
// 2단 기와지붕의 문·전각 앞모습 종이 1장(layers.js의 tiledHall과 같은 짜임을 카드의 x에 놓을 수 있게 옮긴 것). cx 가운데 x, zh 접힌 선의 z, w 너비, H 높이, bays 정면 칸 수
function hall2(LY, name, cx, zh, w, H, bays, C, level = 0, tabD = 8) { const s = H / 51.5, k = (v) => v * s, r1h = (w / 2) / s, bw = r1h * 0.78, w2 = bw * 0.72, sh = (pts) => pts.map(([x, y]) => [x + cx, y]);
  const r1 = tileRoof(k(22), k(r1h), k(r1h * 0.72), k(9), k(3)), r2 = tileRoof(k(40.2), k(r1h * 0.8), k(r1h * 0.53), k(10), k(3)), r1m = tileRoof(k(22), k(r1h), k(r1h * 0.72), k(9), k(3), 0.9), r2m = tileRoof(k(40.2), k(r1h * 0.8), k(r1h * 0.53), k(10), k(3), 0.9);
  const B = k(bw), W2 = k(w2), L = LY.back(name, sh(mirror([[B + 0.9, 0], ...roofRight(r1m, B + 0.9), [W2 + 0.9, r1m.topc[5][1]], ...roofRight(r2m, W2 + 0.9)])), zh, level, tabD), cols = [];
  for (let i = 0; i <= bays; i++) cols.push(-bw + 1.8 + i * (2 * bw - 3.6) / bays);
  const stone = saek(20), slate = saek(21), teal = saek(7);
  L.add('base', sh(rect(2 * B, k(3.6), -B, 0.9)), C.shop || stone);
  for (let i = 0; i + 1 < cols.length; i++) { const a = k(cols[i]) + k(1.5) - 0.6, b = k(cols[i + 1]) - k(1.5) + 0.6; if (b - a > 0.8) L.add(`door${i}`, sh(rect(b - a, k(10.4), a, 0.9 + k(3.8))), C.glass); }
  cols.forEach((c, i) => L.add(`col${i}`, sh(rect(k(3), k(12.4), k(c) - k(1.5), 0.9 + k(3.8))), C.wall, 2));
  L.add('band1', sh(rect(2 * B - 2, k(2.4), -B + 1, k(19.2))), teal).add('roof1', sh(roofPoly(r1)), slate).add('wall2', sh(rect(2 * W2, k(5.4), -W2, k(31.8))), C.wall).add('band2', sh(rect(2 * W2, k(2.3), -W2, k(37.5) - 0.6)), teal, 2).add('roof2', sh(roofPoly(r2)), slate);
  return L; }
const FY = 0.5, UY = 1.15;
// 작은 종이의 실제 크기 [m, 크기 1일 때의 mm]: 나무, 사람, 눈사람, 표지판은 높이, 차와 버스는 길이
const REAL = { tree: [7, 11], pine: [13, 21], fir: [8, 13.2], baretree: [8.5, 14], car: [4.6, 9], bus: [11, 21.5], board: [5.5, 11], person: [1.7, 6.4], snowman: [1.8, 12.4], plane: [15, 30], windsock: [6.5, 13], statue: [2, 6.4], flower: [1.8, 9], lamp: [6, 16] };
const SNOW = () => saek(19);
// 잎이 진 나무의 윤곽: 줄기에서 갈라진 가지 9개와 가지마다 곁가지 1개. e만큼 바깥으로 넓힌 것이 흰 바탕 종이다
const bareTree = (s, e) => { const h = 4.6 * s, w = 0.42 * s + e, P = [[w, 0], [w * 0.9, h]], A = [14, 34, 52, 70, 90, 110, 128, 146, 166], L = [5.6, 7.4, 7.0, 8.8, 8.2, 9.0, 7.2, 7.6, 5.8], hub = [0, h + 0.5 * s];
  A.forEach((a, i) => { const c = Math.cos(rad(a)), d = Math.sin(rad(a)), l = L[i] * s + e * 0.8, t = 0.13 * s + e * 0.9, at = (u, v) => [hub[0] + u * c - v * d, hub[1] + u * d + v * c], k = i % 2 ? 0.52 : 0.64, q = 0.2 * s + e * 0.9, bl = 2.1 * s + e * 0.5; if (i) P.push(at(1.5 * s + e * 2.2, -(0.36 * s + e * 0.9)));
    const twig = (sg) => { const a2 = rad(sg * 34), b = [l * k, sg * q], tip = [l * k + bl * Math.cos(a2), sg * q + bl * Math.sin(a2)], n = [-Math.sin(a2) * t * 0.8, Math.cos(a2) * t * 0.8]; return sg < 0 ? [at(b[0] - t * 1.6, b[1]), at(tip[0] + n[0] * -1, tip[1] - n[1]), at(tip[0] + n[0], tip[1] + n[1]), at(b[0] + t * 1.6, b[1])] : [at(b[0] + t * 1.6, b[1]), at(tip[0] - n[0], tip[1] - n[1]), at(tip[0] + n[0], tip[1] + n[1]), at(b[0] - t * 1.6, b[1])]; };
    if (e < 0.01 || i % 2 === 0) { if (i % 2 === 0) P.push(...twig(-1)); P.push(at(l, -t), at(l, t)); if (i % 2 && e < 0.01) P.push(...twig(1)); } else { P.push(at(l, -t), at(l, t), ...twig(1)); } });
  P.push([-w * 0.9, h], [-w, 0]); return P; };
// 지붕을 얹는 건물에서 벽이 차지하는 높이의 비. 둥근 지붕은 지붕이 더 크다
const rwOf = (g) => (g.roof === 'vault' ? 0.4 : DEF.roofWall);
function prop(LY, name, kind, x, z, c, s = 1, snow = false, o = {}) {
  if (kind === 'pine') { // 소나무: 키 큰 줄기 위에 옆으로 퍼진 잎 구름 1장, 줄기 중간에 작은 잎 구름 1장
    const cl = (cx, cy, a, b, k, e) => Array.from({ length: 30 }, (_, i) => { const t = i / 30 * 2 * Math.PI, q = 1 + 0.13 * Math.abs(Math.sin(t * k / 2 + 0.6)); return [cx + (a * q + e) * Math.cos(t), cy + (b * q + e) * Math.sin(t)]; }), H = 18 * s, w = 0.42 * s;
    const P = LY.white(name, (() => { const R = cl(0.3 * s, H, 4.6 * s, 2.2 * s, 7, 0.45 * Math.min(1, s)), k = R.findIndex(([u, v], i) => v < H && u > w + 0.3 * s && R[(i + 29) % 30][0] <= w + 0.3 * s); return [[-w - 0.35 * s, 0], [w + 0.35 * s, 0], [w + 0.3 * s, H - 2.0 * s], ...R.slice(k), ...R.slice(0, k).filter(([u, v]) => v >= H || u < -w - 0.35 * s || u > 0), [-w - 0.3 * s, H - 2.0 * s]]; })());
    LY.stick(P, 'trunk', rect(2 * w, H - 1.4 * s, -w, 0.35), saek(13)); LY.stick(P, 'leaf', cl(0.3 * s, H, 4.6 * s, 2.2 * s, 7, -0.1 * s), c || saek(7), { ply: 2 });
    if (snow) LY.stick(P, 'snow', cl(0.3 * s, H + 1.1 * s, 3.4 * s, 0.75 * s, 5, 0), SNOW(), { ply: 3 }); LY.upright(P, x, z, { y: UY }); LY.foot(`${name}_ft`, x - 1.5, 3.0, z, { d: 2.2, y: FY }); return; }
  if (kind === 'baretree') { const P = LY.white(name, bareTree(s, 0.34 * Math.min(1, s))); LY.stick(P, 'wood', bareTree(s, 0).map(([u, v], i) => [u, Math.max(v, 0.35)]), c || saek(12)); LY.upright(P, x, z, { y: UY }); LY.foot(`${name}_ft`, x - 1.5, 3.0, z, { d: 2.2, y: FY }); return; }
  if (kind === 'bus' || (kind === 'car' && o.view === 'front')) { // 버스(옆모습, 앞모습)와 차의 앞모습
    const bus = kind === 'bus', front = o.view === 'front', w = (front ? (bus ? 4.9 : 3.7) : 21.5) * s, h = (bus ? 6.3 : 3.1) * s, wb = 0.55 * s, col = c || saek(8), ink = saek(21), e = Math.min(0.4, 0.4 * s + 0.08), P = LY.white(name, front && !bus ? [[-w / 2, wb], [w / 2, wb], [w / 2, h * 0.6], [w * 0.36, h], [-w * 0.36, h], [-w / 2, h * 0.6]] : rect(w, h - wb, -w / 2, wb));
    if (front && !bus) { LY.stick(P, 'body', rect(w - 2 * e, h * 0.6 - wb - e, -w / 2 + e, wb + e), col); LY.stick(P, 'win', [[-w * 0.42 + e * 0.5, h * 0.62], [w * 0.42 - e * 0.5, h * 0.62], [w * 0.33 - e * 0.4, h - e], [-w * 0.33 + e * 0.4, h - e]], ink); }
    else { LY.stick(P, 'body', rect(w - 2 * e, h - wb - 2 * e, -w / 2 + e, wb + e), col); if (front) { LY.stick(P, 'win', rect(w * 0.76, h * 0.4, -w * 0.38, h * 0.38), ink, { ply: 2 }); LY.stick(P, 'no', rect(w * 0.6, h * 0.09, -w * 0.3, h * 0.82), saek(3), { ply: 2 }); }
      else { for (let i = 0; i < 6; i++) LY.stick(P, `win${i}`, rect(w * 0.12, h * 0.32, -w * 0.45 + i * w * 0.152, h * 0.5), ink, { ply: 2 }); LY.stick(P, 'band', rect(w - 4 * e, h * 0.07, -w / 2 + 2 * e, h * 0.3), saek(19), { ply: 2 }); } }
    if (front) for (const q of [-1, 1]) { LY.stick(P, `lamp${q}`, circle(0.36 * s, 10, q * w * 0.34, h * (bus ? 0.24 : 0.4)), saek(15), { ply: 3 }); LY.stick(P, `wh${q}`, rect(w * 0.16, wb + 0.75 * s, q * w * 0.36 - w * 0.08, wb * 0.1 + wb), ink, { ply: 2 }); }
    else for (const [i, q] of [-0.31, 0.3].entries()) LY.stick(P, `wh${i}`, circle(1.0 * s, 14, q * w, wb + 0.85 * s), ink, { ply: 3 });
    if (snow) LY.stick(P, 'snow', rect((front && !bus ? w * 0.6 : w - 3 * e), h * 0.08, -(front && !bus ? w * 0.6 : w - 3 * e) / 2, h * 0.9 - e * 0.5), SNOW(), { ply: 3 });
    LY.upright(P, x, z, { y: UY - 0.5 }); LY.foot(`${name}_ft`, x - 2, 4, z, { d: 2.0, y: FY }); return; }
  if (kind === 'board') { // 길가의 표지판: 기둥과 판. text가 있으면 글자를 오려 붙인다
    const pw = 5.4 * s, ph = 3.4 * s, H = 11 * s, r = 0.32 * s + 0.12, e = Math.min(0.4, 0.4 * s + 0.08), P = LY.white(name, [[-r, 0], [r, 0], [r, H - ph], [pw / 2, H - ph], [pw / 2, H], [-pw / 2, H], [-pw / 2, H - ph], [-r, H - ph]]);
    LY.stick(P, 'pole', rect(2 * r - 0.24, H - ph - 0.5, -r + 0.12, 0.35), saek(20)); LY.stick(P, 'panel', rect(pw - 2 * e, ph - 2 * e, -pw / 2 + e, H - ph + e), c || saek(9), { ply: 2 });
    if (o.text) { let T = glyphs(LY.S0, o.text, 10), k = Math.min((pw - 4 * e) / T.w, (ph - 4 * e) / T.h); T = glyphs(LY.S0, o.text, 10 * k); T.gs.forEach((g, i) => LY.stick(P, `tx${i}`, g.map((q) => q.map(([u, v]) => [u - T.w / 2, v + H - ph / 2 - T.h / 2])), saek(19), { ply: 3, noCut: true })); }
    LY.upright(P, x, z, { y: UY }); LY.foot(`${name}_ft`, x - 1.5, 3.0, z, { d: 2.2, y: FY }); return; }
  if (kind === 'plane') { // 서 있는 비행기(왼쪽이 앞): 몸통과 꼬리날개를 오린 종이 1장에 날개 4장을 앞뒤로 눕혀 붙인다. color는 띠와 꼬리의 색
    const q = (P) => P.map(([u, v]) => [u * s, v * s]), col = c || saek(8), ink = saek(21), e = 0.4 / s;
    const P = LY.white(name, q([[-15, 3.9], [-13.4, 2.8], [-10.2, 2.3], [-9.7, 2.3], [-9.7, 0.2], [-8.5, 0.2], [-8.5, 2.3], [0.2, 2.3], [0.2, 0.2], [1.6, 0.2], [1.6, 2.3], [6, 2.4], [14.4, 4.7], [14.9, 5.6], [15.6, 11.2], [12.6, 11.2], [9.0, 6.3], [-9, 6.3], [-11.6, 6.0], [-13.4, 5.0]]));
    LY.stick(P, 'stripe', q([[-13.6, 3.5], [12.6, 4.5], [13.6, 5.0], [-13.9, 4.2]]), col); LY.stick(P, 'fin', q([[10.4, 6.6], [14.3, 6.6 - e], [14.9, 10.8], [12.9, 10.8]]), col, { ply: 2 });
    LY.stick(P, 'cab', q([[-12.7, 4.75], [-10.6, 4.75], [-10.6, 5.75], [-11.5, 5.65]]), ink, { ply: 2 }); for (let i = 0; i < 6; i++) LY.stick(P, `win${i}`, circle(0.42 * s, 12, (-8.2 + i * 2.1) * s, 5.3 * s), ink, { ply: 2 });
    LY.stick(P, 'eng', q([[5.4, 5.0], [9.6, 5.2], [9.9, 5.8], [9.4, 6.5], [5.6, 6.6], [5.0, 5.8]]), saek(20), { ply: 3 }); for (const [i, u] of [-9.1, 0.9].entries()) LY.stick(P, `wh${i}`, circle(0.85 * s, 14, u * s, 0.95 * s), ink, { ply: 2 });
    LY.upright(P, x, z, { y: UY - 0.3 }); LY.foot(`${name}_ft`, x + 0.9 * s - 2, 4, z, { d: 2.0, y: FY });
    const wing = (nm, y, z0, dir, u0, u1, v1, v2, len) => { const R = q([[u0, 0], [u1, 0], [v2, dir * len], [v1, dir * len]]), W = LY.white(`${name}_${nm}`, dir > 0 ? R : R.slice().reverse()), k = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [A, B, C2, D2] = R, tip = [k(A, D2, 0.72), k(B, C2, 0.72), k(B, C2, 0.94), k(A, D2, 0.94)].map(([a, b], i) => [a + (i === 0 || i === 3 ? 0.4 : -0.4), b]);
      LY.stick(W, 'tip', dir > 0 ? tip : tip.reverse(), col); W.set(flat(x, (UY - 0.3) + y * s, z0)); };
    wing('wa', 2.75, z + 0.75, -1, -3.2, 3.0, 1.6, 4.0, 13); wing('wb', 2.75, z - 0.12, 1, -3.2, 3.0, 1.6, 4.0, 13); wing('ta', 8.6, z + 1.5, -1, 12.3, 14.4, 13.8, 15.0, 4.6); wing('tb', 8.6, z - 0.12, 1, 12.3, 14.4, 13.8, 15.0, 4.6); return; }
  if (kind === 'windsock') { // 바람자루: 기둥과 빨강·하양 줄무늬 자루
    const P = LY.white(name, [[-0.45, 0], [0.45, 0], [0.45, 10.0 * s], [9.4 * s, 9.0 * s], [9.8 * s, 10.5 * s], [0.45, 12.7 * s], [0.45, 13.2 * s], [-0.45, 13.2 * s]]); LY.stick(P, 'pole', rect(0.5, 12.6 * s, -0.25, 0.35), saek(20)); const red = c || saek(1);
    for (const i of [0, 2, 4]) { const u = (t) => 0.8 + (9.0 * s - 0.8) * t, lo = (t) => (10.0 - 1.0 * t) * s + 0.35, hi = (t) => (12.6 - 2.2 * t) * s - 0.35, a = i / 5, b = (i + 1) / 5; LY.stick(P, `st${i}`, [[u(a), lo(a)], [u(b), lo(b)], [u(b), hi(b)], [u(a), hi(a)]], red); }
    LY.upright(P, x, z, { y: UY }); LY.foot(`${name}_ft`, x - 1.5, 3.0, z, { d: 2.2, y: FY }); return; }
  if (kind === 'statue') { // 동상: 사람 모양 1장에 금색 색종이(color를 적으면 그 색)
    const o2 = (k) => mirror([[1.3 * s - k, k], [1.3 * s - k, 4.5 * s], [0.75 * s - k * 0.4, 4.9 * s], ...arcPts(0, 5.7 * s, 0.95 * s - k * 0.8, -35, 80, 6)]), P = LY.white(name, o2(0)); LY.stick(P, 'body', o2(0.32), c || saek(24), c ? {} : { metal: true });
    LY.upright(P, x, z, { y: UY }); LY.foot(`${name}_ft`, x - 1.1, 2.2, z, { d: 1.6, y: FY }); return; }
  if (kind === 'fir') { // 전나무: 세모 3단. 눈 장면에서는 단마다 위쪽에 하양을 겹쳐 붙인다
    const T = [[2.2, 4.2, 5.9, 1.9], [5.9, 3.4, 9.2, 1.4], [9.2, 2.6, 13.2, 0.2]].map((q) => q.map((v) => v * s)), k = 0.5;
    const P = LY.white(name, mirror([[0.8, 0], [0.8, T[0][0]], ...T.flatMap(([b, w, t, wt]) => [[w, b], [wt, t]])]));
    LY.stick(P, 'trunk', rect(1.0, T[0][0] - 0.5, -0.5, 0.35), saek(12)); LY.stick(P, 'leaf', mirror(T.flatMap(([b, w, t, wt], i) => [[w - 0.9, b + (i ? 0.1 : k)], [Math.max(0.1, wt - (i < 2 ? 0.45 : 0.1)), t - (i < 2 ? 0 : 0.8)]])), c || saek(7));
    if (snow) T.forEach(([b, w, t, wt], i) => { const f = 0.62, h = Math.max(0.6, wt + (w - wt) * f - 0.75), y = t + (b - t) * f, a = Math.max(0.12, wt - 0.6), yt = t - (i < 2 ? 0.25 : 1.1); LY.stick(P, `snow${i}`, [[-h, y], [-h * 0.55, y - 0.55 * s], [-h * 0.15, y + 0.25 * s], [h * 0.3, y - 0.65 * s], [h * 0.65, y + 0.1 * s], [h, y], [a, yt], [-a, yt]], SNOW(), { ply: 2 }); });
    LY.upright(P, x, z, { y: UY }); LY.foot(`${name}_ft`, x - 1.5, 3.0, z, { d: 2.2, y: FY }); return; }
  if (kind === 'snowman') { // 눈사람: 동그라미 2개, 모자, 목도리(color), 단추, 당근 코
    const b = 3.2 * s, h = 2.25 * s, yb = 3.0 * s, yh = 7.3 * s, yt = yh + h * 0.8;
    const P = LY.white(name, mirror([[1.6 * s, 0], ...arcPts(0, yb, b, -60, 62, 12), ...arcPts(0, yh, h, -45, 48, 10), [2.3 * s, yt - 0.1], [2.3 * s, yt + 0.9 * s], [1.55 * s, yt + 0.9 * s], [1.55 * s, yt + 3.1 * s]]));
    LY.stick(P, 'body', circle(b - 0.55, 24, 0, yb + 0.15), SNOW()); LY.stick(P, 'head', circle(h - 0.45, 20, 0, yh), SNOW(), { ply: 2 }); const red = c || saek(1), ink = saek(21);
    LY.stick(P, 'scarf', rect(3.5 * s, 0.95 * s, -1.75 * s, 5.15 * s), red, { ply: 3 }); LY.stick(P, 'tail', rect(0.95 * s, 2.3 * s, 0.55 * s, 2.95 * s), red, { ply: 2 });
    for (const [i, y] of [3.9, 2.5].entries()) LY.stick(P, `btn${i}`, circle(0.33 * s, 10, -0.35 * s, y * s), ink, { ply: 2 });
    LY.stick(P, 'eyeL', circle(0.27 * s, 10, -0.75 * s, yh + 0.45 * s), ink, { ply: 3 }); LY.stick(P, 'eyeR', circle(0.27 * s, 10, 0.75 * s, yh + 0.45 * s), ink, { ply: 3 }); LY.stick(P, 'nose', [[-0.1 * s, yh - 0.45 * s], [1.6 * s, yh - 0.25 * s], [-0.1 * s, yh + 0.15 * s]], saek(2), { ply: 4 });
    LY.stick(P, 'brim', rect(4.1 * s, 0.6 * s, -2.05 * s, yt + 0.12 * s), ink, { ply: 3 }); LY.stick(P, 'hat', rect(2.6 * s, 2.0 * s, -1.3 * s, yt + 0.82 * s), ink, { ply: 2 }); LY.stick(P, 'band', rect(2.6 * s, 0.5 * s, -1.3 * s, yt + 0.95 * s), red, { ply: 3 });
    LY.upright(P, x, z, { y: UY }); LY.foot(`${name}_ft`, x - 1.5, 3.0, z, { d: 2.2, y: FY }); return; }
  if (kind === 'tree') { const r = 3.4 * s, h = 4.2 * s, P = LY.white(name, [[-0.9, 0], [0.9, 0], [0.9, h], ...circle(r + 0.6, 18, 0, h + r).slice(14), ...circle(r + 0.6, 18, 0, h + r).slice(0, 13), [-0.9, h]]);
    LY.stick(P, 'trunk', rect(1.0, h - 1.2, -0.5, 0.4), saek(12)); LY.stick(P, 'leaf', circle(r, 18, 0, h + r), c || saek(6)); if (snow) LY.stick(P, 'snow', [...arcPts(0, h + r, r - 0.3, 28, 152, 14), ...[-0.56, 0, 0.56].flatMap((q) => arcPts(q * r, h + r * 1.42, r * 0.27, 190, 350, 6))], SNOW(), { ply: 2 }); LY.upright(P, x, z, { y: UY }); LY.foot(`${name}_ft`, x - 1.5, 3.0, z, { d: 2.2, y: FY }); }
  else if (kind === 'car') { const w = 9 * s, h = w * 0.42, P = LY.white(name, [[-w / 2, 0.6], [w / 2, 0.6], [w / 2, h * 0.6], [w * 0.3, h * 0.62], [w * 0.2, h], [-w * 0.26, h], [-w * 0.38, h * 0.62], [-w / 2, h * 0.6]]);
    LY.stick(P, 'body', [[-w / 2 + 0.5, 1.0], [w / 2 - 0.5, 1.0], [w / 2 - 0.5, h * 0.56], [-w / 2 + 0.5, h * 0.56]], c || saek(8)); LY.stick(P, 'cab', [[-w * 0.33, h * 0.62], [w * 0.26, h * 0.62], [w * 0.17, h - 0.45], [-w * 0.23, h - 0.45]], saek(21));
    LY.stick(P, 'wa', circle(0.95, 12, -w * 0.28, 1.05), saek(21), { ply: 2 }); LY.stick(P, 'wb', circle(0.95, 12, w * 0.28, 1.05), saek(21), { ply: 2 }); if (snow) LY.stick(P, 'snow', rect(w * 0.38, h * 0.13, -w * 0.21, h * 0.87 - 0.2), SNOW(), { ply: 2 }); LY.upright(P, x, z, { y: UY - 0.5 }); LY.foot(`${name}_ft`, x - 2, 4, z, { d: 2.0, y: FY }); }
  else { const P = LY.white(name, [[-1.3 * s, 0], [1.3 * s, 0], [1.3 * s, 4.6 * s], [0.95 * s, 6.4 * s], [-0.95 * s, 6.4 * s], [-1.3 * s, 4.6 * s]]);
    LY.stick(P, 'legs', rect(1.6 * s, 2.0 * s, -0.8 * s, 0.35), saek(9)); LY.stick(P, 'top', rect(2.0 * s, 2.1 * s, -1.0 * s, 2.3 * s), c || saek(1), { ply: 2 }); LY.stick(P, 'face', circle(0.75 * s, 12, 0, 5.2 * s), saek(16)); if (!snow) LY.stick(P, 'hair', rect(1.5 * s, 0.5 * s, -0.75 * s, 5.75 * s), saek(21), { ply: 2 });
    else { const w2 = c === saek(1) || !c ? saek(3) : saek(1); LY.stick(P, 'hat', rect(1.7 * s, 0.75 * s, -0.85 * s, 5.5 * s), w2, { ply: 2 }); LY.stick(P, 'scarf', rect(1.9 * s, 0.55 * s, -0.95 * s, 4.05 * s), w2, { ply: 3 }); LY.stick(P, 'scarf_t', rect(0.5 * s, 1.2 * s, 0.25 * s, 2.95 * s), w2, { ply: 3 }); }
    LY.upright(P, x, z, { y: UY }); LY.foot(`${name}_ft`, x - 1.2, 2.4, z, { d: 1.8, y: FY }); } }
// 건물 중앙 시계탑·돔(tower): 접은 상자의 윗면(top)에 4면 탑신과 처마판, 돔(또는 뾰족지붕)·시계판을 붙여 상자와 함께 올라오고 없어지게 한다
function addTower(LY, g, B, yB, cxT, zcT, K) {
  const tb = g.b.tower, tw = Math.max(3.6, tb.w * K), td = Math.max(3.6, tb.d * K), Ht = Math.max(g.H + 5, tb.h * K);
  const cT = tb.roofColor ? saek(nearSaek(tb.roofColor, { noMetal: true })) : (g.C.roof || saek(20)), cCap = g.C.shop || saek(20);
  const hasDome = !!tb.dome, capGap = 1.7;
  const domeH = hasDome ? Math.max(4.5, Math.min(tw * 1.45, Math.max(4.5, (Ht - yB) * 0.36))) : Math.max(2.6, Math.min(tw * 0.85, Math.max(2.6, (Ht - yB) * 0.24)));
  const shH = Math.max(3.8, Ht - yB - capGap - domeH);
  const tws = LY.white(`${g.k}_tws`, rect(tw, shH, -tw / 2, 0)), twn = LY.white(`${g.k}_twn`, rect(tw, shH, -tw / 2, 0));
  const ewW = Math.max(1.6, td - 0.4), twe = LY.white(`${g.k}_twe`, rect(ewW, shH, 0, 0)), tww = LY.white(`${g.k}_tww`, rect(ewW, shH, 0, 0));
  for (const [P, x0, W, isFront] of [[tws, -tw / 2, tw, true], [twn, -tw / 2, tw, false], [twe, 0, ewW, false], [tww, 0, ewW, false]]) {
    if (W < 2.0) continue;
    const xc = x0 + W / 2;
    LY.stick(P, 'wall', rect(W - 0.8, shH - 0.8, x0 + 0.4, 0.4), g.C.wall);
    if (isFront && shH > 5.2) { const ww = Math.min(1.6, W * 0.32), wh = Math.min(2.2, shH * 0.26); LY.stick(P, 'win', rect(ww, wh, xc - ww / 2, 0.85), g.C.glass, { ply: 2 }); }
    if (tb.clock && (isFront || W >= 3.4)) {
      const cr = Math.max(0.9, Math.min(W * 0.28, shH * 0.19)), cy = shH - cr - 0.9;
      LY.stick(P, 'dial', circle(cr, 16, xc, cy), saek(19), { ply: 2 });
      LY.stick(P, 'hand', [[xc - 0.2, cy - 0.2], [xc + cr * 0.6, cy - 0.2], [xc + cr * 0.6, cy + 0.16], [xc + 0.16, cy + 0.16], [xc + 0.16, cy + cr * 0.7], [xc - 0.2, cy + cr * 0.7]], saek(21), { ply: 3 });
    }
  }
  B.attach('top', tws, frame(V(cxT, yB, zcT + td / 2), V(1, 0, 0), Y));
  B.attach('top', twn, frame(V(cxT, yB, zcT - td / 2), V(-1, 0, 0), Y));
  B.attach('top', twe, frame(V(cxT + tw / 2 + 0.15, yB, zcT + td / 2 - 0.2), V(0, 0, -1), Y));
  B.attach('top', tww, frame(V(cxT - tw / 2 - 0.15, yB, zcT - td / 2 + 0.2), V(0, 0, 1), Y));
  const cw = tw + 1.6, cd = td + 1.6, twt = LY.white(`${g.k}_twt`, rect(cw, cd));
  LY.stick(twt, 'rf', rect(cw - 0.8, cd - 0.8, 0.4, 0.4), cCap);
  B.attach('top', twt, flat(cxT - cw / 2, yB + shH + 0.25, zcT + cd / 2));
  const yD = yB + shH + capGap, rw = tw * 0.54;
  const prof = hasDome ? [[rw * 0.76, 0], [rw * 0.98, domeH * 0.24], [rw * 0.88, domeH * 0.46], [rw * 0.44, domeH * 0.68], [0.55, domeH * 0.78], [0.35, domeH]] : [[rw + 0.35, 0], [0.35, domeH]];
  const twd = LY.white(`${g.k}_twd`, mirror(prof));
  LY.stick(twd, 'rf_dome', mirror(prof.map(([x, y], i) => [Math.max(0.2, x - 0.26), i === 0 ? 0.24 : i === prof.length - 1 ? y - 0.24 : y])), cT);
  if (hasDome) LY.stick(twd, 'rf_band', rect(rw * 1.44, Math.max(0.55, domeH * 0.1), -rw * 0.72, domeH * 0.08), g.C.shop || saek(19), { ply: 2 });
  B.attach('top', twd, frame(V(cxT, yD, zcT), V(1, 0, 0), Y));
}

// ---------------------------------------------------------------- 컷
export function cut(def) {
  validate(def); def = hideNamesIn(def);
  // 때와 날씨. 찍는 명령의 --when이 장면의 when보다 먼저다. 시계는 shoot.py가 1번 읽어 주소에 적어 넘긴다(now, south)
  const WH = (() => { const u = new URLSearchParams(location.search), m = /^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/.exec(u.get('now') || ''), o = u.get('when'), w = o ? readWhen(o) : def.when; if (o && !w) fail(`--when에 모르는 낱말이 있습니다: ${o}. now 또는 ${[...SEASON, ...TIME, ...WEATHER].join(', ')}를 적습니다`);
    const r = resolveWhen(w, m ? { month: +m[2], hour: +m[4] + m[5] / 60, south: u.get('south') === '1', text: `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}${u.get('south') === '1' ? ' 남반구' : ''}` } : null, def.snow); if (r && r.error) fail(r.error); return r; })();
  const autoSky = !!(WH && !def.sky); if (WH) { WH.time = WH.time || 'day'; def = Object.assign({}, def, { snow: WH.weather === 'snow', sky: def.sky || {} }); }
  const LIT = (b) => !!WH && (WH.time === 'night' || (WH.time === 'evening' && (!!b.label || hash01(`${b.id}ev`) < 0.6)));   // 밤에는 모든 건물, 저녁에는 이름표가 있는 건물과 나머지의 60%쯤에 불이 켜진다
  // 평면(plan)으로 받은 건물은 평면을 감싸는 네모(m)를 x0, x1, zN, zS로 붙여 둔다(카드 크기, 차례, 카메라 셈에 쓴다). 만드는 것은 평면으로 한다
  const withBox = (b) => { if (!b.plan) return b; const n = b.plan.length, P = b.plan[0][0] === b.plan[n - 1][0] && b.plan[0][1] === b.plan[n - 1][1] ? b.plan.slice(0, -1) : b.plan, [x0, zN, x1, zS] = bboxOf([P]); return Object.assign({}, b, { plan: P, x0, x1, zN, zS }); };
  // 세우지 않고 바닥에 표시하는 건물(flat)은 세우는 건물 목록(B0)에 넣지 않는다. 카드 크기에는 넣는다
  const B0 = def.buildings.filter((b) => !b.flat).map(withBox), F0 = def.buildings.filter((b) => b.flat).map(withBox);
  const Q = Object.assign({}, DEF, def.snow ? { walk: '#ffffff' } : {}, def.camera.photo ? { pace: DEF.photoPace } : {}, def.values || {}), K = def.scale, Z0 = (def.ground || []).filter((g) => !g.line), R0 = def.rows || [];
  // 꺾은선 길은 폭이 roadMin 이상인 것만 그린다. 카드의 크기는 건물·네모 구역·행각으로 정하고, 카드 밖으로 나가는 길은 카드 안까지만 칠한다
  const MK = (def.ground || []).filter((g) => g.kind === 'mark'), L0 = (def.ground || []).filter((g) => g.line && g.kind !== 'mark'), LD = L0.filter((g) => g.width >= Q.roadMin);
  if (!(num(Q.pace) && Q.pace >= 0.5 && Q.pace <= 4)) fail('values의 pace(나타나는 시간의 배수)는 0.5에서 4 사이입니다');
  const DUR = Object.fromEntries(Object.entries(DUR0).map(([k, v]) => [k, v * Q.pace])); for (const k of ['paperStep', 'boxStep']) if (!(def.values && def.values[k] !== undefined)) Q[k] *= Q.pace;
  const ERAS = def.eras || null, eiOf = (o) => (ERAS && o.era ? ERAS.indexOf(o.era) : 0), uiOf = (o) => (ERAS && o.until ? ERAS.indexOf(o.until) : ERAS ? ERAS.length - 1 : 0);
  const coex = (a, b) => !ERAS || (a.ei <= b.ui && b.ei <= a.ui);
  // 바뀌는 컷: 없어지는 건물(gone)이나 그 터에 서는 건물(after)이 있는 컷. 그 컷이 말하는 것은 바뀌는 것이므로, 나머지 건물은 처음부터 색이 붙은 채 서 있다(eras 컷은 처음 시기부터 차례로 나타나고 없어진다)
  const change = !ERAS && B0.some((b) => b.gone || b.after !== undefined), succ = (b) => B0.some((o) => String(o.after) === String(b.id));
  // 건물·구역·행각의 범위에서 12m 안을 지나는 꺾은선 길(폭 기준을 넘은 것)도 카드 크기에 넣는다(건물 줄 바로 앞을 지나는 길이 카드 밖으로 나가 띠가 0장이 되었다 — 시험 장면 t_cut_roads_paper)
  const box0 = [...B0, ...F0, ...Z0, ...R0], bx0 = Math.min(...box0.map((r) => r.x0)), bx1 = Math.max(...box0.map((r) => r.x1)), bz0 = Math.min(...box0.map((r) => r.zN)), bz1 = Math.max(...box0.map((r) => r.zS)), NEAR = 12;
  const roadNear = LD.flatMap((g) => g.line.slice(0, -1).flatMap(([ax, az], k) => { const [bx, bz] = g.line[k + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 2));
    return Array.from({ length: n + 1 }, (_, j) => [ax + (bx - ax) * j / n, az + (bz - az) * j / n, g.width]); }))
    .filter(([x, z]) => x >= bx0 && x <= bx1 && z >= bz0 - NEAR && z <= bz1 + NEAR).map(([x, z, w]) => ({ x0: x, x1: x, zN: z - w / 2, zS: z + w / 2 }));
  // 사진과 같은 화면에서는 찍은 곳과 작은 종이가 놓인 곳까지 카드에 넣는다. 건물만으로 카드를 정하면 찍은 사람 앞의 길과 차가 카드 밖에 떠 있었다
  const photoBox = def.camera.photo ? [def.camera.photo, ...(def.props || [])].map((p) => ({ x0: p.x - 2, x1: p.x + 2, zN: p.z - 2, zS: p.z + 2 })) : [];
  const all = [...box0, ...roadNear, ...photoBox], mx = (Math.min(...all.map((r) => r.x0)) + Math.max(...all.map((r) => r.x1))) / 2, mz = (Math.min(...all.map((r) => r.zN)) + Math.max(...all.map((r) => r.zS))) / 2;
  const mm = (r) => ({ x0: (r.x0 - mx) * K, x1: (r.x1 - mx) * K, zN: (r.zN - mz) * K, zS: (r.zS - mz) * K });
  // 사진과 같은 화면: 찍은 곳(m)과 방향을 카드의 카메라 값으로 바꾼다. 눈높이(y)를 적지 않으면 1.6m, 보는 점은 찍은 곳에서 100mm 앞이다
  const PH = def.camera.photo || null, phWide = !!(PH && def.camera.to);
  if (PH) { const az = -PH.look, el = -(PH.tilt || 0), y = Math.max(2, (PH.y ?? 1.6) * K + 0.65), a = rad(az), e = rad(el), C = { near: 2, rise: PH.rise || 0, fov: PH.fov, az, el, dist: 100, target: [(PH.x - mx) * K - 100 * Math.sin(a) * Math.cos(e), y - 100 * Math.sin(e), (PH.z - mz) * K - 100 * Math.cos(a) * Math.cos(e)] };
    def = Object.assign({}, def, { camera: { photo: PH, from: C, mid: C, to: def.camera.to || C } }); }
  let W = Math.ceil((Math.max(...all.map((r) => r.x1)) - Math.min(...all.map((r) => r.x0))) * K + 2 * Q.margin);
  let D = Math.ceil((Math.max(...all.map((r) => r.zS)) - Math.min(...all.map((r) => r.zN))) * K + 2 * Q.margin);
  const hs = B0.map((b) => b.h).sort((a, b) => a - b), med = hs[Math.floor(hs.length / 2)];
  // 앞면에 붙는 작은 조각의 수: 평지붕은 창(줄 × 칸), 지붕을 얹는 건물은 기둥과 창(hallFace와 같은 식)
  const rimOf = (b) => b.drum.rim || (b.drum.cap ? b.h - b.drum.cap.h : b.drum.core ? b.h * 0.85 : b.h);   // 둥근 건물의 벽 높이(m)
  const nSmall = (b) => { if (b.drum && b.drum.fins) return 2 * b.drum.fins; const wmm = (b.x1 - b.x0) * K; if ((b.roof || 'flat') === 'flat') return Math.max(1, Math.round(b.h / Q.floor)) * Math.max(1, Math.round((b.x1 - b.x0) / Q.bay)); const n = Math.max(1, Math.round(wmm / 6)); return 2 * n + 1; };
  const ns = B0.map(nSmall).sort((a, b) => a - b), medN = ns[Math.floor(ns.length / 2)];
  // ① 만드는 법
  const touching = (b, side) => { if (b[side] !== undefined) return b[side] === 'building' || b[side] === 'row';
    return B0.some((o) => o !== b && (!ERAS || (eiOf(b) <= uiOf(o) && eiOf(o) <= uiOf(b))) && (side === 'west' ? b.x0 - o.x1 : o.x0 - b.x1) >= -0.01 && (side === 'west' ? b.x0 - o.x1 : o.x0 - b.x1) <= Q.touch && Math.min(o.zS, b.zS) - Math.max(o.zN, b.zN) >= 0.5 * Math.min(o.zS - o.zN, b.zS - b.zN)); };
  let plainN = 0, sameN = 0;
  const G = B0.map((b, i) => { const r = mm(b), w = r.x1 - r.x0, d = r.zS - r.zN, H = (b.drum ? rimOf(b) : b.h) * K, Htop = b.tower ? Math.max(H, b.tower.h * K) : b.h * K, roof = b.roof || 'flat', tw = touching(b, 'west'), te = touching(b, 'east');
    const ei = eiOf(b), ui = uiOf(b), hasUntil = !!(ERAS && ui < ERAS.length - 1);
    if (w < Q.minSide || d < Q.minSide) fail(`건물 ${b.id}: 한 변이 ${Math.min(w, d).toFixed(1)}mm입니다(${Q.minSide}mm 미만). scale을 키우거나 그 건물을 자료에서 뺀 까닭을 note에 적습니다`);
    const why = b.drum ? '둥근 건물(drum)이다' : b.plan ? '평면(plan)으로 받은 건물이다' : b.tower ? '시계탑·탑(tower)이 있는 건물이다' : b.passage ? '통로·길·물길이 닿는다' : b.replaced || (b.gone && succ(b)) ? '없어진 뒤 그 터에 다른 건물이 선다' : b.gone || hasUntil ? '이 컷에서 없어진다' : !(tw && te) ? `옆면이 드러났다(서쪽 ${tw ? '이웃 건물' : '트임'}, 동쪽 ${te ? '이웃 건물' : '트임'})` : '';
    const box = !!why, rows = Math.max(1, Math.round(b.h / Q.floor)), cols = Math.max(1, Math.round((b.x1 - b.x0) / Q.bay));
    if (roof === 'hall2' && box) fail(`건물 ${b.id}: 2단 기와지붕(hall2)은 양옆이 행각이나 이웃 건물에 맞닿은 문·전각의 앞모습 종이로만 만듭니다(${why}). 2단 지붕을 얹은 상자는 엔진에 아직 없습니다. 엔진에 더한 뒤에 씁니다`);
    const kind = b.drum ? 'around' : (B0.length > 1 && b.h >= Q.tallRatio * med) ? 'stack' : (nSmall(b) >= Q.manyWindows || (B0.length > 1 && nSmall(b) > medN)) ? 'windows' : 'press';
    const hex = (k, alt) => b[k] || alt, pl = Q.plain[i % Q.plain.length]; if (!b.wall) plainN++;
    const nW = nearSaek(hex('wall', pl), b.wallName ? { gallae: b.wallName } : { noMetal: true }); let nG = nearSaek(hex('glass', Q.glass), { noMetal: true }); if (nG === nW) { nG = nearNot(hex('glass', Q.glass), nW); sameN++; }
    const nR = b.roofColor ? nearSaek(b.roofColor, { noMetal: true }) : null;
    const lit = LIT(b), C = { lit, wall: saek(nW), glass: lit ? litColor(String(b.id), saek(nW), !!b.drum) : saek(nG), shop: b.shop ? saek(nearSaek(b.shop, { noMetal: true })) : null, roof: nR ? saek(nR) : null, roofBed: nR === 21 ? saek(20) : saek(21) };
    return Object.assign(r, { b, id: String(b.id), k: `b${b.id}`, w, d, H, Htop, cx: (r.x0 + r.x1) / 2, roof, box, why: why || '양 옆면이 이웃 건물에 맞닿았다', rows, cols, kind, C, ei, ui, hasUntil,
      appears: ERAS ? true : (!change || b.after !== undefined), how: b.gone ? howOf(b.gone.how, b.gone.why, succ(b)) : null, sinks: !!b.gone && howOf(b.gone.how, b.gone.why, succ(b)) === '떼기' }); });
  // 네모 부분의 변이 이웃 부분과 일부만 맞닿으면, 맞닿은 곳과 아닌 곳의 경계에서 그 부분을 둘로 나눈다. 그러면 변마다 다 맞닿았거나 다 바깥이어서,
  //   이웃과 떼려고 바깥 변을 옮겨도 같은 건물 안에 틈이 생기지 않는다
  function splitShared(parts) { let P = parts.slice();
    for (let guard = 0; guard < 400; guard++) { let done = true;
      outer: for (const r of P) for (const o of P) { if (o === r) continue;
        // 나눈 조각이 1mm보다 가늘어지는 자리에서는 나누지 않는다(가는 조각의 둘레에서 벽끼리 닿았다)
        const xs = (Math.abs(o.x0 - r.x1) < 0.01 || Math.abs(o.x1 - r.x0) < 0.01) ? [o.z0, o.z1].filter((z) => z > r.z0 + 1 && z < r.z1 - 1 && Math.min(o.z1, r.z1) - Math.max(o.z0, r.z0) > -0.01) : [];
        const zs = (Math.abs(o.z0 - r.z1) < 0.01 || Math.abs(o.z1 - r.z0) < 0.01) ? [o.x0, o.x1].filter((x) => x > r.x0 + 1 && x < r.x1 - 1 && Math.min(o.x1, r.x1) - Math.max(o.x0, r.x0) > -0.01) : [];
        if (xs.length) { const z = xs[0]; P = P.filter((q) => q !== r); P.push({ x0: r.x0, x1: r.x1, z0: r.z0, z1: z, org: r.org }, { x0: r.x0, x1: r.x1, z0: z, z1: r.z1, org: r.org }); done = false; break outer; }
        if (zs.length) { const x = zs[0]; P = P.filter((q) => q !== r); P.push({ x0: r.x0, x1: x, z0: r.z0, z1: r.z1, org: r.org }, { x0: x, x1: r.x1, z0: r.z0, z1: r.z1, org: r.org }); done = false; break outer; } }
      if (done) break; }
    return P; }
  // ⑫ 평면 상자: 평면을 카드 mm로 옮겨 각도를 찾고, 그 각도로 되돌려 네모 부분들로 나눈다
  for (const g of G) { if (!g.b.plan) continue; let P = g.b.plan.map(([x, z]) => [(x - mx) * K, (z - mz) * K]); if (pArea(P) < 0) P = P.slice().reverse();
    const deg = planAngle(P), piv = P.reduce((s2, p) => [s2[0] + p[0] / P.length, s2[1] + p[1] / P.length], [0, 0]), L = P.map((p) => rotPt(p, -deg, piv));
    g.plan = { deg, piv, parts: splitShared(decompose(L, Q.planTol, Q.planMinW).map((r, i) => Object.assign(r, { org: i }))), dataArea: Math.abs(pArea(P)) }; g.plan.decArea = g.plan.parts.reduce((s2, r) => s2 + (r.x1 - r.x0) * (r.z1 - r.z0), 0); g.why = `평면(plan)으로 받은 건물이다(돌린 각 ${deg.toFixed(1)}도)`;
    // 둥근 건물: 평면의 점들을 감싸는 네모의 가운데를 원의 가운데로, 점까지의 거리의 평균을 반지름으로 삼는다. 둥글지 않은 평면이면 멈춘다
    if (g.b.drum) { const [bx0, bz0, bx1, bz1] = bboxOf([P]), c = [(bx0 + bx1) / 2, (bz0 + bz1) / 2], ds = P.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])), R = ds.reduce((a, v) => a + v, 0) / ds.length;
      if (Math.max(...ds.map((v) => Math.abs(v - R))) > 0.05 * R) fail(`건물 ${g.id}: plan이 둥글지 않습니다(가운데까지의 거리가 평균과 5% 넘게 다른 점이 있습니다). drum은 둥근 평면에만 씁니다`);
      g.drum = { c, R, Ra: R + (ERAS ? 0 : 5), ring: circle(R, 72, c[0], c[1]) }; g.plan.deg = 0; g.plan.piv = c; g.plan.parts = [{ x0: c[0] - R * 0.7, x1: c[0] + R * 0.7, z0: c[1] - R * 0.7, z1: c[1] + R * 0.7, org: 0 }]; g.plan.decArea = Math.PI * R * R; g.why = '둥근 건물(drum)이다. 평평한 종이를 둘러 벽을 세운다'; } }
  const geomOf = (g) => (g.drum ? [g.drum.ring] : g.plan ? unionRects(g.plan.parts).map((R) => R.map((p) => rotPt(p, g.plan.deg, g.plan.piv))) : [[[g.x0, g.zN], [g.x1, g.zN], [g.x1, g.zS], [g.x0, g.zS]]]);
  // 이웃과 떼기: 평면 상자의 네모 부분의 바깥 변마다 0.5mm 간격으로 짚어 다른 건물까지의 거리를 재고, planGap(기존 네모 상자·앞모습 종이·행각·담장과는 2.65mm)보다 가까우면 그 변을 안으로 옮긴다.
  //   평면 상자 둘은 모자란 거리를 반씩 나눠 옮긴다. 한 부분은 벽 두 장이 설 1.6mm를 남기고(그 폭에서 1.6mm를 뺀 것의 반까지) 옮긴다
  // 행각·담장의 네모(mm). 처음부터 서 있으므로 평면 상자의 변 떼기, 벽 색종이, 처마, 이름표 빈 곳, 앞모습 종이가 눕는 곳을 볼 때 건물과 함께 본다
  const RR = R0.map((r) => Object.assign(mm(r), { row: true, id: String(r.id), r, ei: eiOf(r), ui: uiOf(r), hasUntil: !!(ERAS && uiOf(r) < ERAS.length - 1), how: r.untilHow || '내려가기' }));
  const PG = G.filter((g) => g.plan), sideOf = (r, sd) => (sd === 'x0' ? [[r.x0, r.z0], [r.x0, r.z1]] : sd === 'x1' ? [[r.x1, r.z0], [r.x1, r.z1]] : sd === 'z0' ? [[r.x0, r.z0], [r.x1, r.z0]] : [[r.x0, r.z1], [r.x1, r.z1]]);
  const inRect = (r, x, z) => x > r.x0 - 0.01 && x < r.x1 + 0.01 && z > r.z0 - 0.01 && z < r.z1 + 0.01;
  // 앞 건물이 없어진 터에 서는 건물(after)이나 서로 다른 시기에만 서 있는 건물은 한 화면에 함께 서지 않으므로 서로 떼지 않는다
  const swap = (g, o) => (!o.row && (String(g.b.after) === String(o.id) || String(o.b.after) === String(g.id))) || !coex(g, o);
  let movedN = 0, movedMax = 0;
  for (let pass = 0; pass < 4 && PG.length; pass++) { const snap = new Map([...G, ...RR].map((g) => [g, geomOf(g)])), bbs = new Map([...snap].map(([g, R]) => [g, bboxOf(R)])); let any = false;
    const needs = [];
    for (const g of PG.filter((q) => !q.drum)) for (const r of g.plan.parts) for (const sd of ['x0', 'x1', 'z0', 'z1']) { const [a, b] = sideOf(r, sd), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.ceil(len / 0.5)) + 1, nrm = sd === 'x0' ? [-1, 0] : sd === 'x1' ? [1, 0] : sd === 'z0' ? [0, -1] : [0, 1];
      const pts = []; for (let k = 0; k < n; k++) { const u = k / (n - 1), p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; if (g.plan.parts.some((o) => o !== r && inRect(o, p[0] + nrm[0] * 0.05, p[1] + nrm[1] * 0.05))) continue; pts.push(rotPt(p, g.plan.deg, g.plan.piv)); }
      if (!pts.length) continue; let need = 0;
      for (const o of [...G, ...RR]) { if (o === g || swap(g, o)) continue; const req = o.drum ? (ERAS ? 4.2 : 2.2) : o.plan ? Q.planGap : 2.65, bb = bbs.get(o); if (!pts.some(([x, z]) => x > bb[0] - req && x < bb[2] + req && z > bb[1] - req && z < bb[3] + req)) continue;
        const half = o.plan && !o.drum ? 0.5 : 1; for (const [x, z] of pts) { const dd = ringsDist(snap.get(o), x, z); if (dd < req - 1e-3) need = Math.max(need, (req - dd) * half + 0.01); } }
      needs.push({ g, r, sd, need }); }
    for (const q of needs) q.line = needs.filter((o) => o.g === q.g && o.sd === q.sd && Math.abs(o.r[q.sd] - q.r[q.sd]) < 0.01).reduce((m, o) => Math.max(m, o.need), 0);
    for (const q of needs) { if (q.line <= 0) continue; const { r, sd } = q, room = Math.max(0, ((sd[0] === 'x' ? r.x1 - r.x0 : r.z1 - r.z0) - 1.6) / 2), mv = Math.min(q.line, room); if (mv <= 1e-3) continue;
      if (sd === 'x0') r.x0 += mv; else if (sd === 'x1') r.x1 -= mv; else if (sd === 'z0') r.z0 += mv; else r.z1 -= mv; movedN++; movedMax = Math.max(movedMax, mv); any = true; }
    if (!any) break; }
  // 같은 처음 부분에서 나온 조각 사이에 0.1mm 안의 틈이 남으면 붙인다
  for (const g of PG) for (const r of g.plan.parts) for (const o of g.plan.parts) { if (o === r || o.org !== r.org) continue;
    if (o.x0 - r.x1 > 0 && o.x0 - r.x1 < 0.1 && Math.min(o.z1, r.z1) - Math.max(o.z0, r.z0) > 0) r.x1 = o.x0; if (o.z0 - r.z1 > 0 && o.z0 - r.z1 < 0.1 && Math.min(o.x1, r.x1) - Math.max(o.x0, r.x0) > 0) r.z1 = o.z0; }
  // 지붕은 나누기 전의 네모 부분마다 얹는다(나눈 조각들을 옮긴 뒤의 둘레 네모)
  for (const g of PG) { const by = new Map(); for (const r of g.plan.parts) { const q = by.get(r.org); by.set(r.org, q ? { x0: Math.min(q.x0, r.x0), x1: Math.max(q.x1, r.x1), z0: Math.min(q.z0, r.z0), z1: Math.max(q.z1, r.z1) } : { x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1 }); }
    const inside = (x, z) => g.plan.parts.some((p) => x >= p.x0 - 1e-6 && x <= p.x1 + 1e-6 && z >= p.z0 - 1e-6 && z <= p.z1 + 1e-6);
    for (const r of by.values()) for (let guard = 0; guard < 60; guard++) { let did = false;
      for (const sd of ['x0', 'x1', 'z0', 'z1']) { const [a, b] = sideOf(r, sd); let bad = false; for (let k = 0; k <= 10; k++) if (!inside(a[0] + (b[0] - a[0]) * k / 10, a[1] + (b[1] - a[1]) * k / 10)) bad = true;
        if (bad && (sd[0] === 'x' ? r.x1 - r.x0 : r.z1 - r.z0) > 2) { if (sd === 'x0') r.x0 += 0.1; else if (sd === 'x1') r.x1 -= 0.1; else if (sd === 'z0') r.z0 += 0.1; else r.z1 -= 0.1; did = true; } }
      if (!did) break; }
    g.plan.roofParts = [...by.values()]; }
  for (const g of PG) { g.plan.loops = cleanLoops(unionRects(g.plan.parts), 1.0); g.plan.world = g.plan.loops.map((R) => R.map((p) => rotPt(p, g.plan.deg, g.plan.piv))); g.plan.madeArea = g.plan.parts.reduce((s2, r) => s2 + (r.x1 - r.x0) * (r.z1 - r.z0), 0); }
  for (const g of PG) if (g.drum) { g.plan.loops = [g.drum.ring]; g.plan.world = [g.drum.ring]; g.plan.madeArea = Math.PI * g.drum.R ** 2; }
  for (const g of PG) if (g.drum) for (const o of [...G, ...RR]) if (o !== g && !o.plan && !swap(g, o)) { const dd = Math.hypot(Math.max(o.x0 - g.drum.c[0], 0, g.drum.c[0] - o.x1), Math.max(o.zN - g.drum.c[1], 0, g.drum.c[1] - o.zS)) - g.drum.R; if (dd < 4) fail(`둥근 건물 ${g.id}와 ${o.row ? '행각·담장' : '건물'} ${o.id}의 사이가 ${dd.toFixed(1)}mm입니다. 4mm 넘게 떼거나, 맞닿은 건물이면 윤곽을 plan으로 적습니다(엔진이 둥근 벽에서 떼어 놓습니다)`); }
  const near0 = (g, x, z, h) => (g.plan ? ringsDist(g.plan.world, x, z) < h : x > g.x0 - h && x < g.x1 + h && z > g.zN - h && z < g.zS + h);
  const boxes = G.filter((g) => g.box), papers = G.filter((g) => !g.box);
  for (const p of papers) if (p.roof !== 'flat' && p.roof !== 'hall2') fail(`건물 ${p.id}: 지붕(${p.roof})을 얹는 앞모습 종이는 엔진에 아직 없습니다. 엔진에 더한 뒤에 씁니다`);
  // 평면 상자의 칼집: 부분 네모를 0.3mm 키워 합친 영역을 뚫고, 그 안의 카드(섬)는 부분 네모를 2mm 줄이고 벽이 선 둘레에서 0.9mm 넘게 떨어진 네모로 따로 남긴다. 안뜰이 있으면 안뜰의 카드도 남긴다
  //   (둘레를 꺾어 옮기지 않고 네모를 키우고 줄여 합친다. 좁은 틈이 있는 둘레에서도 구멍이 꼬이지 않는다)
  const planSlots = (g) => { const W = (R) => R.map((p) => rotPt(p, g.plan.deg, g.plan.piv)), out = unionRects(g.plan.parts.map((r) => ({ x0: r.x0 - 0.3, x1: r.x1 + 0.3, z0: r.z0 - 0.3, z1: r.z1 + 0.3 })));
    const holes = out.filter((R) => pArea(R) > 0).map((R) => ({ pts: W(R) })), isles = [];
    // 섬: 부분 네모를 2mm 줄이고, 정리한 둘레(벽이 선 곳)에서 0.9mm 넘게 떨어질 때까지 변마다 0.2mm씩 더 줄인다
    for (const r0 of g.plan.parts) { const q = { x0: r0.x0 + 2, x1: r0.x1 - 2, z0: r0.z0 + 2, z1: r0.z1 - 2 };
      for (let guard = 0; guard < 40 && q.x1 - q.x0 > 0.5 && q.z1 - q.z0 > 0.5; guard++) { let did = false;
        for (const sd of ['x0', 'x1', 'z0', 'z1']) { const [a, b] = sideOf(q, sd); let close = false; for (let k = 0; k <= 8 && !close; k++) { const x = a[0] + (b[0] - a[0]) * k / 8, z = a[1] + (b[1] - a[1]) * k / 8; if (Math.abs(ringsDist(g.plan.loops, x, z)) < 0.9) close = true; }
          if (close) { if (sd === 'x0') q.x0 += 0.2; else if (sd === 'x1') q.x1 -= 0.2; else if (sd === 'z0') q.z0 += 0.2; else q.z1 -= 0.2; did = true; } }
        if (!did) break; }
      if (q.x1 - q.x0 > 0.5 && q.z1 - q.z0 > 0.5) isles.push({ rings: [W([[q.x0, q.z0], [q.x1, q.z0], [q.x1, q.z1], [q.x0, q.z1]])] }); }
    for (const H of out.filter((R) => pArea(R) < 0)) isles.push({ rings: [W(H.slice().reverse())] });
    return { holes, isles }; };
  // 다중 시기(eras): 없어지는 건물의 터에 다음 시기의 건물이 서는지 가리고, 여러 시기의 상자 칼집이 엇갈려도 구멍과 섬이 겹치지 않게 벽 둘레 칼집을 합친다
  const fpHit = (a, b, pad = 3.0) => {
    const ba = a.plan ? bboxOf(a.plan.world) : [a.x0, a.zN, a.x1, a.zS], bb = b.plan ? bboxOf(b.plan.world) : [b.x0, b.zN, b.x1, b.zS];
    const xA = Math.max(ba[0], bb[0]) - pad, xB = Math.min(ba[2], bb[2]) + pad, zA = Math.max(ba[1], bb[1]) - pad, zB = Math.min(ba[3], bb[3]) + pad;
    if (xA > xB || zA > zB) return false;
    for (let x = xA; x <= xB + 0.01; x += 2.0) for (let z = zA; z <= zB + 0.01; z += 2.0) if (near0(a, x, z, pad * 0.5) && near0(b, x, z, pad * 0.5)) return true;
    return false;
  };
  if (ERAS) {
    const Fg = F0.map((fb) => Object.assign(mm(fb), { ei: eiOf(fb), plan: fb.plan ? { world: [fb.plan.map(([x, z]) => [(x - mx) * K, (z - mz) * K])] } : null }));
    for (const g of G) if (g.hasUntil) {
      g.eraSucc = !!g.b.replaced || G.some((o) => o.ei > g.ui && fpHit(g, o, 3.0)) || Fg.some((fo) => fo.ei > g.ui && fpHit(g, fo, 3.0));
      g.how = howOf(g.b.untilHow, g.b.untilWhy, g.eraSucc); g.sinks = g.how === '떼기';
      if (g.eraSucc && g.why === '이 컷에서 없어진다') g.why = '없어진 뒤 그 터에 다른 건물이 선다';
    }
  }
  const slitsFor = (list) => {
    const objs = [], round = list.filter((g) => g.drum).map((g) => ({ pts: circle(g.drum.R + 1.7, 72, g.drum.c[0], g.drum.c[1]), box: [g.drum.c[0] - g.drum.R - 1.7, g.drum.c[1] - g.drum.R - 1.7, g.drum.c[0] + g.drum.R + 1.7, g.drum.c[1] + g.drum.R + 1.7] }));   // 둥근 건물은 지붕만 한 둥근 구멍
    for (const g of list) { if (g.drum) continue;
      if (!g.plan) objs.push(
        { x0: g.cx - g.w / 2 - 0.55, x1: g.cx + g.w / 2 + 0.55, z0: g.zS - 0.5, z1: g.zS + 1.1 },
        { x0: g.cx - g.w / 2 - 0.55, x1: g.cx + g.w / 2 + 0.55, z0: g.zS - g.d - 0.5, z1: g.zS - g.d + 1.1 },
        { x0: g.cx + g.w / 2 - 0.4, x1: g.cx + g.w / 2 + 1.15, z0: g.zS - g.d + 0.7, z1: g.zS + 0.5 },
        { x0: g.cx - g.w / 2 - 1.15, x1: g.cx - g.w / 2 + 0.4, z0: g.zS - g.d + 0.7, z1: g.zS + 0.5 });
      else for (const R of g.plan.world) for (let k = 0; k < R.length; k++) {
        const a = R[k], b = R[(k + 1) % R.length], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.65));
        for (let j = 0; j <= m; j++) { const px = a[0] + (b[0] - a[0]) * j / m, pz = a[1] + (b[1] - a[1]) * j / m; objs.push({ x0: px - 1.25, x1: px + 1.25, z0: pz - 1.25, z1: pz + 1.25 }); }
      }
    }
    for (const r of objs) { r.x0 = Math.floor(r.x0 * 2) / 2; r.x1 = Math.ceil(r.x1 * 2) / 2; r.z0 = Math.floor(r.z0 * 2) / 2; r.z1 = Math.ceil(r.z1 * 2) / 2; }
    const rects = [...objs.map((r) => [r.x0, r.z0, r.x1, r.z1]), ...round.map((r) => r.box)];
    if (!objs.length) return { rects, holes: round.map((r) => ({ pts: r.pts })), isles: [] };
    const u = unionRects(objs);
    const outers = u.filter((R) => pArea(R) > 0), inners = u.filter((R) => pArea(R) < 0).map((H) => H.slice().reverse());
    const inRing = (P, pt) => ringsDist([P], pt[0], pt[1]) < -1e-4;
    const holes = [...outers.filter((R) => !inners.some((I) => inRing(I, R[0]))).map((R) => ({ pts: R })), ...round.map((r) => ({ pts: r.pts }))];
    const isles = [];
    for (const I of inners) {
      const dI = inners.filter((I2) => I2 !== I && inRing(I2, I[0])).length;
      const childOuters = outers.filter((R) => inRing(I, R[0]) && inners.filter((I2) => inRing(I2, R[0])).length === dI + 1);
      const shrunk = cleanLoops(offsetLoops([I], -0.45), 0.5).filter((Q2) => pArea(Q2) > 16 && Q2.every(([x, z]) => ringsDist([I], x, z) < -0.01));
      const chHoles = childOuters.flatMap((R) => cleanLoops(offsetLoops([R], 0.5), 0.8).filter((Q2) => pArea(Q2) > 2));
      for (const S0 of shrunk) {
        const myH = chHoles.filter((Ch) => Ch.every((pt) => inRing(S0, pt)));
        isles.push({ rings: [S0, ...myH] });
      }
    }
    return { rects, holes, isles };
  };
  const slitRects = ERAS ? slitsFor(boxes).rects : [];
  const slots = ERAS ? [] : boxes.filter((g) => g.appears || g.sinks).map((g) => (g.drum ? { holes: [{ pts: circle(g.drum.R + 1.7, 72, g.drum.c[0], g.drum.c[1]) }], isles: [] } : g.plan ? planSlots(g) : boxSlots(g.cx, g.zS, g.w, g.d)));   // 칼집은 올라오거나 내려가는 상자에만 낸다(eras에서는 올라오거나 내려가는 시간 구간에만 그 상자들의 칼집 판을 켠다)
  // ④ 나타나는 차례(카메라가 머무는 시간도 이 차례에서 셈하므로 build 밖에서 정한다)
  const need = DUR.rise + DUR.gap + DUR.color + Q.tail, t0 = 0.4, goneLen = (b) => (['타기', '떼기'].includes(howOf(b.gone.how, b.gone.why, succ(b))) ? 2.2 : 1.6);
  const ft = def.camera.from.target, near = (g) => Math.hypot(g.cx - ft[0], (g.zN + g.zS) / 2 - ft[2]);
  // 높은 건물(① 「아래부터 쌓아 붙이기」와 같은 조건: 그 컷 높이의 가운데 값의 tallRatio배 이상)을 나중에 두고, 같은 갈래 안에서는 처음 카메라가 보는 곳에 가까운 건물부터.
  const tall = (g) => (g.b.h >= Q.tallRatio * med ? 1 : 0);
  // 앞모습 종이가 누우면 뒤 종이의 접힌 선이나 누운 종이를 덮는 쌍(가로로 겹치고, 앞 종이가 누운 끝이 뒤 종이의 접힌 선을 넘는다)은 앞 종이를 한 층 위에 눕히고 먼저 일으킨다.
  //   겹치는 쌍이 없으면 모두 층 0이고 왼쪽부터 일어난다
  for (const p of papers.slice().sort((a, b) => a.zS - b.zS)) p.level = papers.reduce((m, q) => (q !== p && coex(p, q) && q.zS < p.zS - 0.01 && q.level !== undefined && p.x1 > q.x0 + 0.01 && p.x0 < q.x1 - 0.01 && p.zS - p.H < q.zS + 0.5 ? Math.max(m, q.level + 1) : m), 0);
  // 뒤 종이의 카드에 붙인 부분은 접힌 선에서 앞으로 8mm 나온다. 가로로 겹치는 앞 종이의 접힌 선이 TABGAP(8.6mm)보다 가까우면 앞 종이의 꺾인 띠와 닿으므로,
  //   붙인 부분을 그 간격에서 0.6mm 뺀 길이로 줄인다. 줄인 길이가 TABMIN(3mm)보다 짧으면(붙일 곳이 남지 않는다) 찍기 전에 멈춘다
  for (const p of papers) { const gap = Math.min(Infinity, ...papers.filter((q) => q !== p && coex(p, q) && q.zS > p.zS + 0.01 && p.x1 > q.x0 + 0.01 && p.x0 < q.x1 - 0.01).map((q) => q.zS - p.zS)); p.tab = gap < TABGAP ? gap - 0.6 : 8;
    if (p.tab < TABMIN) fail(`앞모습 종이 ${p.id}의 접힌 선에서 ${gap.toFixed(1)}mm 앞에 다른 앞모습 종이의 접힌 선이 있습니다. 카드에 붙일 곳(${TABMIN}mm 이상)이 남지 않습니다. scale을 키웁니다`); }
  const ps = [], bs = [], eraSchedule = [], eraRiseAt = [], eraGoneAt = [0];
  if (ERAS) {
    const needE = DUR.rise + DUR.gap + DUR.color, gDur = (x) => (x.how === '타기' ? 2.2 : x.how === '떼기' ? 2.7 : 1.6);
    const meta = ERAS.map((nm, e) => {
      const ge = [...G, ...RR].filter((x) => x.hasUntil && x.ui === e - 1), dSpan = e > 0 && ge.length ? Math.max(...ge.map(gDur)) + 0.25 : 0;
      const pe = papers.filter((g) => g.ei === e).sort((a, b) => b.level - a.level || a.x0 - b.x0);
      const be = boxes.filter((g) => g.ei === e).sort((a, b) => tall(a) - tall(b) || near(a) - near(b));
      const hasA = pe.length + be.length > 0, wP = Q.paperStep * pe.length, wB = Q.boxStep * Math.max(0, be.length - 1);
      const minStg = (pe.length ? PSTEPMIN * pe.length + (be.length ? 0.4 : 0) : 0) + 0.04 * Math.max(0, be.length - 1);
      return { nm, e, ge, dSpan, pe, be, hasA, wP, wB, fullStg: wP + (pe.length && be.length ? 0.5 : 0) + wB, minStg, base: dSpan + (hasA ? needE : 0.4) };
    });
    const minTotal = t0 + Q.tail + meta.reduce((s2, m) => s2 + m.base + m.minStg, 0) + 0.35 * (ERAS.length - 1);
    if (def.seconds + 1e-6 < minTotal) fail(`seconds(${def.seconds}초)가 모자랍니다. ${ERAS.length}개 시기가 차례로 나타나고 없어지려면 ${minTotal.toFixed(1)}초 이상이어야 합니다`);
    const free = def.seconds - t0 - Q.tail - meta.reduce((s2, m) => s2 + m.base, 0), wantStg = meta.reduce((s2, m) => s2 + m.fullStg, 0);
    const stgBudget = Math.min(wantStg, Math.max(meta.reduce((s2, m) => s2 + m.minStg, 0), free - 0.5 * (ERAS.length - 1)));
    const sq = wantStg > 0 ? Math.min(1, stgBudget / wantStg) : 1;
    const pause = Math.max(0, (free - wantStg * sq) / ERAS.length);
    let cur = t0;
    for (const m of meta) {
      eraGoneAt[m.e] = cur;
      for (const x of m.ge) x.goneAt = cur;
      const r0 = cur + m.dSpan, pSt = Math.max(PSTEPMIN, Q.paperStep * sq), bSt = m.be.length > 1 ? Math.max(0.04, Q.boxStep * sq) : 0;
      eraRiseAt[m.e] = r0;
      m.pe.forEach((g, i) => { g.at = r0 + i * pSt; ps.push(g); });
      const b0 = m.pe.length ? r0 + pSt * m.pe.length + (m.be.length ? 0.5 * sq : 0) : r0;
      m.be.forEach((g, i) => { g.at = b0 + i * bSt; bs.push(g); });
      const endE = m.hasA ? (m.be.length ? b0 + bSt * (m.be.length - 1) : r0 + pSt * (m.pe.length - 1)) + needE : r0 + 0.4;
      eraSchedule.push({ 시기: m.nm, 시작_초: +cur.toFixed(2), 나타남_시작_초: +r0.toFixed(2), 완료_초: +endE.toFixed(2), 완료_프레임: Math.min(Math.round(def.seconds * FPS) - 1, Math.ceil(endE * FPS) + 1), 나타나는_건물: m.pe.length + m.be.length, 없어지는_것: m.ge.length });
      cur = endE + pause;
    }
  } else {
    if (!change) { ps.push(...papers.slice().sort((a, b) => b.level - a.level || a.x0 - b.x0)); bs.push(...boxes.slice().sort((a, b) => tall(a) - tall(b) || near(a) - near(b))); }
    // 앞모습 종이가 많아 제 간격(paperStep)으로는 컷 길이에 들지 않으면, 종이 간격과 상자 간격을 같은 비로 줄인다(상자 간격만 줄이던 것을 종이에도).
    //   종이 간격이 PSTEPMIN보다 짧아지면 찍기 전에 멈춘다. 제 간격으로 드는 컷은 앞 판과 같다(종이는 제 간격, 상자는 남는 시간 안에서)
    const slack = def.seconds - need - t0 - (ps.length ? 0.7 : 0), wantP = Q.paperStep * ps.length, wantB = Q.boxStep * Math.max(0, bs.length - 1);
    const squeeze = ps.length && slack < wantP ? Math.max(0, slack) / (wantP + wantB) : 1, pStep = Q.paperStep * squeeze;
    if (!change && ps.length && pStep < PSTEPMIN) fail(`seconds가 모자랍니다. 앞모습 종이 ${ps.length}장이 ${PSTEPMIN}초 간격으로 일어나고 색이 다 붙으려면 ${(need + t0 + 0.7 + PSTEPMIN * (ps.length + wantB / Q.paperStep)).toFixed(1)}초 이상이어야 합니다`);
    const tb = ps.length ? t0 + pStep * ps.length + 0.7 : t0, room = def.seconds - need - tb;
    if (!change && room < -1e-6) fail(`seconds가 모자랍니다. 지금 건물 수로는 ${(need + tb + 0.5).toFixed(1)}초 이상이어야 색이 다 붙습니다`);
    const step = bs.length > 1 ? (squeeze < 1 ? Q.boxStep * squeeze : Math.min(Q.boxStep, room / (bs.length - 1))) : 0;
    ps.forEach((g, i) => (g.at = t0 + i * pStep)); bs.forEach((g, i) => (g.at = tb + i * step));
    for (const g of G.filter((x) => change && x.b.after !== undefined)) { const o = B0.find((x) => String(x.id) === String(g.b.after)); g.at = o.gone.at + goneLen(o) + 0.2;
      if (g.at + need > def.seconds) fail(`건물 ${g.id}: 앞 건물 ${o.id}가 없어진 뒤(${g.at.toFixed(1)}초) 색이 다 붙으려면 seconds가 ${(g.at + need).toFixed(1)}초 이상이어야 합니다`); }
  }
  const tIn = (ei) => (ERAS && ei > 0 ? eraRiseAt[ei] : 0), tOut = (ui) => (ERAS && ui < ERAS.length - 1 ? eraGoneAt[ui + 1] : Infinity);
  const goneEnd = (o) => (o.hasUntil ? o.goneAt + (o.how === '타기' ? 2.2 : o.how === '떼기' ? 2.72 : 1.6) : Infinity);
  const colorEnd = (g) => g.at + (g.box ? DUR.rise : DUR.stand) + DUR.gap + DUR.color;
  // 앞모습 종이가 누워 있는 동안 그곳에 상자가 있으면(지붕을 얹었든 아니든) 누운 종이가 상자(칼집 안에 있는 동안은 카드 위에 놓인 윗면)를 뚫는다.
  //   그 종이가 나타나기 전에 타서·흩어져 없어지거나 지붕째 떼어 올려진 뒤 칼집으로 내려간 상자는 세지 않는다(평지붕 상자는 내려간 뒤에도 윗면이 터 위에 남는다)
  const goneBy = (o) => (o.hasUntil ? o.goneAt + (o.how === '타기' ? 2.2 : o.how === '떼기' ? 2.7 : 1.6) : o.b.gone ? o.b.gone.at + (o.how === '타기' ? 2.2 : o.how !== '떼기' ? 1.6 : o.roof !== 'flat' ? 2.7 : Infinity) : Infinity);
  for (const p of papers.filter((g) => g.appears)) { const z0 = p.zS - p.H - 2, inBox = (o) => o.x1 > p.x0 && o.x0 < p.x1 && o.zS > z0 && o.zN < p.zS;
    // 평면 상자는 둘레 네모가 아니라 평면으로 본다(ㄱ자의 빈 안쪽으로 눕는 종이는 닿지 않는다): 눕는 곳을 0.5mm 간격으로 짚어 평면에서 0.3mm 안(칼집)에 드는 점이 있는지
    const inPlan = (o) => { for (let x = p.x0; x <= p.x1; x += 0.5) for (let z = z0; z <= p.zS; z += 0.5) if (ringsDist(o.plan.world, x, z) < 0.3) return true; return false; };
    const hit = boxes.find((o) => (!ERAS || o.ei <= p.ei) && goneBy(o) > p.at && inBox(o) && (!o.plan || inPlan(o)));
    const rowHit = RR.find((r) => (!r.hasUntil || r.goneAt + 1.6 > p.at) && r.x1 > p.x0 + 0.01 && r.x0 < p.x1 - 0.01 && r.zS > z0 && r.zN < p.zS - 0.01);
    if (!hit && rowHit) fail(`앞모습 종이 ${p.id}가 눕는 곳에 행각·담장 ${rowHit.id}가 있습니다. 엔진에 아직 없는 배치입니다`);
    if (hit) fail(`앞모습 종이 ${p.id}가 눕는 곳에 접은 상자 ${hit.id}가 있습니다. 엔진에 아직 없는 배치입니다`); }
  // 건물이 나타나는 컷에서는 처음 카메라(from)가 가까운 건물에 색이 다 붙을 때까지(컷 길이의 40% 안) 가까이 머물며 mid 쪽으로 12%만 움직이고, 그 뒤 mid를 거쳐 to로 물러난다.
  // 머무는 시간을 그 건물의 차례에서 셈한다(from의 target에 가장 가까운 건물의 색이 다 붙는 때).
  const N = Math.round(def.seconds * FPS), firstWave = ERAS ? [...ps, ...bs].filter((g) => g.ei === 0) : [...ps, ...bs];
  const nearest = change ? null : firstWave.sort((a, b) => near(a) - near(b))[0], hold = nearest ? Math.min(Q.hold, colorEnd(nearest) / def.seconds) : 0;
  // 사진과 같은 화면이면 처음부터 끝까지 그 화면이고, to가 있으면 마지막 건물의 색이 다 붙고 photo.hold초(기본 1.5) 머문 뒤 to로 물러난다. 다 만든 모습을 사진과 견주어 볼 시간이다
  // 물러나는 거리는 배수로 늘린다. 거리를 같은 폭씩 늘리면 가까운 곳에서 첫 몇 프레임에 화면이 몇 배로 넓어져 갑자기 빨라 보였다. 보는 점과 각도는 거리가 늘어난 만큼 따라간다
  const pullBack = (A, B, u) => { const d = A.dist * Math.pow(B.dist / A.dist, u), w = Math.abs(B.dist - A.dist) < 1 ? u : (d - A.dist) / (B.dist - A.dist), c = mixCam(A, B, u); c.dist = d; c.target = [0, 1, 2].map((i) => lerp(A.target[i], B.target[i], w)); return c; };
  const phCams = () => { const A = def.camera.from, B = def.camera.to; if (!phWide) return Array.from({ length: N }, () => A); const nh = Math.round((Math.max(0, ...[...ps, ...bs].map(colorEnd)) + (PH.hold ?? Q.photoHold)) * FPS);
    if (N - nh < 3 * FPS) fail(`색이 다 붙은 뒤 카드 전체 화면으로 물러날 시간이 모자랍니다. seconds를 ${Math.ceil((nh / FPS + 4.5) * 2) / 2} 이상으로 늘리거나 camera.to를 뺍니다`); return Array.from({ length: N }, (_, n) => (n < nh ? A : pullBack(A, B, smooth((n - nh) / (N - 1 - nh))))); };
  const cams = PH ? phCams() : hold > 0 ? (() => { const A = def.camera.from, M = def.camera.mid, B = def.camera.to, Ah = mixCam(A, M, Q.holdMove), nh = Math.round(N * hold), rest = camPath(N - nh, Ah, M, B);
    return [...Array.from({ length: nh }, (_, n) => mixCam(A, Ah, smooth(n / Math.max(1, nh - 1)))), ...rest]; })() : camPath(N, def.camera.from, def.camera.mid, def.camera.to), elEnd = def.camera.to.el;
  // 건물 앞에 놓이는 이름표(바닥 이름표, 세우는 이름표)가 카드 남쪽 가장자리를 넘으면 카드를 세로로 늘린다.
  for (const g of G) { if (!g.b.label) continue; const el = def.camera.to.el, roofTag = el >= Q.tagEl && g.box && !g.drum && g.roof === 'flat' && (g.plan ? Math.max(...g.plan.parts.map((r) => r.z1 - r.z0)) : g.d) > Q.tagSize + 4, ground = !roofTag && (el >= Q.tagEl || !g.box && g.H < Q.tagSize * 2.2), stand = !roofTag && !ground && g.box;
    const reach = ground ? g.zS + (g.box ? Q.tagSize + 3 : 9.6 + Q.tagSize / 2 + 1.5) + Q.tagSize + 2 : stand ? g.zS + 9 + Q.tagSize * 1.6 + 2 : 0; if (reach + 3 > D / 2) D = Math.ceil(2 * (reach + 3));
    // 건물 가운데에 맞춰 놓는 바닥 이름표와 세우는 이름표가 카드 동서 가장자리를 넘으면 카드를 가로로 늘린다(평면 상자의 이름표는 카드 안의 빈 곳을 찾아 놓는다)
    if ((ground || stand) && !g.plan) { const half = (g.b.label.length * Q.tagSize * 0.95 + 2.4) / 2 + 3, ex = Math.max(Math.abs(g.cx - half), Math.abs(g.cx + half)); if (ex > W / 2) W = Math.ceil(2 * ex); } }
  // 카메라가 카드를 담는지 본다. 처음 카메라(from)의 보는 점은 카드 안이어야 하고, 끝 카메라(to)에는 카드 네 모서리가 모두 화면 안에 들어와야 한다(참고 문서 「화면 규칙」의 「흰 카드와 밝은 바탕」: 카드 가장자리 4변은 카드 전체 화면에서 끝까지 화면 안).
  const ftg = def.camera.from.target; if (!PH && (Math.abs(ftg[0]) > W / 2 || Math.abs(ftg[2]) > D / 2)) fail(`camera.from의 target [${ftg}]이 카드(가로 ${W}mm, 세로 ${D}mm, 가운데가 [0, 0, 0]) 밖입니다. 처음 화면에 카드가 보이지 않습니다`);
  { const C = def.camera.to, cam = new THREE.PerspectiveCamera(C.fov, VW / VH, 10, 6000), tg = V(...C.target), a = rad(C.az), e = rad(C.el);
    cam.position.set(tg.x + C.dist * Math.sin(a) * Math.cos(e), tg.y + C.dist * Math.sin(e), tg.z + C.dist * Math.cos(a) * Math.cos(e)); cam.lookAt(tg); cam.updateMatrixWorld(true);
    const out = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => V(sx * W / 2, 0, sz * D / 2).project(cam)).filter((q) => Math.abs(q.x) > 1 || Math.abs(q.y) > 1);
    if (out.length && (!PH || phWide)) fail(`camera.to(카드 전체 화면)에 카드 모서리 ${out.length}곳이 화면 밖입니다(카드 가로 ${W}mm, 세로 ${D}mm). dist를 늘리거나 target을 카드 가운데 쪽으로 옮깁니다`); }
  // 끝 카메라(to)에 건물 꼭대기가 들어오는지도 본다(카드 모서리만 보면 높은 건물의 윗부분이 화면 밖으로 나가도 지나간다). 멈추지 않고 엔진 경고로 센다
  const early = [];
  if (!PH || phWide) { const C = def.camera.to, cam = new THREE.PerspectiveCamera(C.fov, VW / VH, 10, 6000), tg = V(...C.target), a = rad(C.az), e = rad(C.el);
    cam.position.set(tg.x + C.dist * Math.sin(a) * Math.cos(e), tg.y + C.dist * Math.sin(e), tg.z + C.dist * Math.cos(a) * Math.cos(e)); cam.lookAt(tg); cam.updateMatrixWorld(true);
    const cutTop = G.filter((g) => !g.b.gone && !g.hasUntil).filter((g) => (g.plan ? g.plan.world.flat() : [[g.x0, g.zN], [g.x1, g.zN], [g.x1, g.zS], [g.x0, g.zS]]).some(([x, z]) => { const q = V(x, g.Htop, z).project(cam); return Math.abs(q.x) > 1 || Math.abs(q.y) > 1; }));
    if (cutTop.length) early.push(`끝 카메라(to)에서 건물 ${cutTop.map((g) => g.id).join(', ')}의 꼭대기가 화면 밖입니다. dist를 늘리거나 el을 높입니다`);
    // 카메라가 mid를 지난 뒤의 프레임도 본다(끝 카메라에는 들어오는데 mid 화면에서 높은 건물의 윗부분이 잘린 채 몇 초 지나가던 것). 처음 카메라(from)는 가까운 화면이어서 보지 않는다.
    //   건물이 다 올라온(종이는 다 일어난) 뒤의 프레임만, 3프레임마다 본다. 끝 카메라에서 이미 센 건물은 다시 세지 않는다
    const i0 = hold > 0 ? Math.round(N * hold) + Math.ceil((N - Math.round(N * hold) - 1) * 0.45) : Math.ceil((N - 1) * 0.45), midCut = [];
    for (const g of G.filter((x) => !PH && !x.b.gone && !cutTop.includes(x))) { const up = g.at === undefined ? 0 : Math.round((g.at + (g.box ? DUR.rise : DUR.stand)) * FPS), endF = g.hasUntil ? Math.round(g.goneAt * FPS) : N, pts = g.plan ? g.plan.world.flat() : [[g.x0, g.zN], [g.x1, g.zN], [g.x1, g.zS], [g.x0, g.zS]]; let a0 = -1, a1 = -1;
      for (let n = Math.max(i0, up); n < endF; n += 3) { const c = cams[n], cm = new THREE.PerspectiveCamera(c.fov, VW / VH, 10, 6000), t = V(...c.target), ca = rad(c.az), ce = rad(c.el);
        cm.position.set(t.x + c.dist * Math.sin(ca) * Math.cos(ce), t.y + c.dist * Math.sin(ce), t.z + c.dist * Math.cos(ca) * Math.cos(ce)); cm.lookAt(t); cm.updateMatrixWorld(true);
        if (pts.some(([x, z]) => { const q = V(x, g.Htop, z).project(cm); return Math.abs(q.x) > 1 || Math.abs(q.y) > 1; })) { if (a0 < 0) a0 = n; a1 = n; } }
      if (a0 >= 0) midCut.push(`${g.id}(${(a0 / FPS).toFixed(1)}～${(a1 / FPS).toFixed(1)}초)`); }
    if (midCut.length) early.push(`카메라가 mid를 지나는 동안 건물 ${midCut.join(', ')}의 꼭대기가 화면 밖입니다. camera.mid의 dist를 늘리거나 el을 높이거나 target의 y를 올립니다`); }
  // 하늘 종이의 높이: 적지 않으면 가장 높은 건물의 1.2배. 끝 카메라에서 윗변이 화면 밖이면 엔진 경고로 센다
  let skyH = def.sky || def.snow ? (def.sky && def.sky.h ? def.sky.h * K : Math.max(...G.map((g) => g.Htop)) * 1.2) : 0;
  if (autoSky && !PH) { const C = def.camera.to, cam = new THREE.PerspectiveCamera(C.fov, VW / VH, 10, 6000), tg = V(...C.target), a = rad(C.az), e = rad(C.el), inView = (h) => [-1, 1].every((q) => { const v = V(q * (W / 2 - 6), h, -D / 2).project(cam); return Math.abs(v.x) <= 0.99 && Math.abs(v.y) <= 0.97; });
    cam.position.set(tg.x + C.dist * Math.sin(a) * Math.cos(e), tg.y + C.dist * Math.sin(e), tg.z + C.dist * Math.cos(a) * Math.cos(e)); cam.lookAt(tg); cam.updateMatrixWorld(true); skyH = Math.max(skyH, W * 0.24); const lo = Math.max(...G.map((g) => g.Htop)) * 0.6; while (skyH > lo && !inView(skyH)) skyH -= 1; }
  // 사진과 같은 화면에서는 하늘 종이가 화면에 보이는 하늘을 다 덮게 넓히고 높인다: 화면 테두리의 점마다 카메라에서 그은 선이 하늘 종이의 면에 닿는 곳을 셈한다
  let skyW = 0, skyT = skyH;
  if (def.sky && PH) { const C = def.camera.from, cam = new THREE.PerspectiveCamera(C.fov, VW / VH, 10, 6000), tg = V(...C.target), a = rad(C.az), e = rad(C.el), zs = -D / 2 + 1.3; if (C.rise) cam.setViewOffset(VW, VH, 0, -C.rise * VH, VW, VH);
    cam.position.set(tg.x + C.dist * Math.sin(a) * Math.cos(e), tg.y + C.dist * Math.sin(e), tg.z + C.dist * Math.cos(a) * Math.cos(e)); cam.lookAt(tg); cam.updateMatrixWorld(true); let hw = W / 2 - 6, top = skyH;
    for (let i = 0; i <= 20; i++) for (const [u, v] of [[-1 + i / 10, 1], [-1, -1 + i / 10], [1, -1 + i / 10]]) { const q = V(u, v, 0.5).unproject(cam).sub(cam.position); if (q.z > -1e-3) continue; const k = (zs - cam.position.z) / q.z, x = cam.position.x + q.x * k, y = cam.position.y + q.y * k; if (y < 0) continue; hw = Math.max(hw, Math.abs(x) * 1.03); top = Math.max(top, y * 1.03); }
    skyW = Math.min(2 * hw, 6 * W); skyT = Math.min(top, 6 * W); }
  if (def.sky && !PH) { const C = def.camera.to, cam = new THREE.PerspectiveCamera(C.fov, VW / VH, 10, 6000), tg = V(...C.target), a = rad(C.az), e = rad(C.el);
    cam.position.set(tg.x + C.dist * Math.sin(a) * Math.cos(e), tg.y + C.dist * Math.sin(e), tg.z + C.dist * Math.cos(a) * Math.cos(e)); cam.lookAt(tg); cam.updateMatrixWorld(true);
    if ([-1, 1].some((q) => { const v = V(q * (W / 2 - 6), skyH, -D / 2).project(cam); return Math.abs(v.x) > 1 || Math.abs(v.y) > 1; })) early.push('끝 카메라(to)에서 하늘 종이의 윗변이 화면 밖입니다. sky.h를 줄이거나 dist를 늘리거나 target의 y를 올립니다'); }
  const stage = paperStage({ W, D, holes: slots.flatMap((s) => s.holes), isles: slots.flatMap((s) => s.isles) });
  const mod = { title: def.title, duration: def.seconds, stage, cameras: cams, shotAt: (t) => Math.max(0, Math.min(N - 1, Math.round(t * FPS))), notes: { cut: CUT_VERSION, source: def.source } };
  mod.build = (S) => {
    const LY = makeLayers(S, { LAY: 2.6, bend: { n: 4 } }), A = makeAppear(S, { rise: DUR.rise, stand: DUR.stand, color: DUR.color, gap: DUR.gap, pace: Q.pace }), Bx = {}, Px = {}, clear = [], tags = { roof: 0, ground: 0, stand: 0, face: 0 }, standing = [];
    LY.S0 = S;
    const boardWins = [];
    if (ERAS) {
      for (let e = 0; e < ERAS.length; e++) {
        if (e > 0) {
          const sB = boxes.filter((g) => g.hasUntil && g.ui === e - 1 && g.sinks);
          if (sB.length) {
            const sl = slitsFor(sB), ps2 = S.makeBoard(sl.holes, sl.isles, `board_s${e}`);
            for (const p of ps2) { p.mesh.visible = false; p.nocheck = true; }
            boardWins.push({ t0: eraGoneAt[e] + 1.48, t1: eraGoneAt[e] + 2.72, rects: sl.rects, ps: ps2 });
          }
        }
        const rB = boxes.filter((g) => g.ei === e);
        if (rB.length) {
          const sl = slitsFor(rB), ps2 = S.makeBoard(sl.holes, sl.isles, `board_r${e}`);
          for (const p of ps2) { p.mesh.visible = false; p.nocheck = true; }
          boardWins.push({ t0: Math.min(...rB.map((g) => g.at)) - 0.02, t1: Math.max(...rB.map((g) => g.at)) + DUR.rise + 0.02, rects: sl.rects, ps: ps2 });
        }
      }
    }
    // ③ 겉면
    // 평면 상자의 벽마다 색종이를 붙일 구간: 벽 바깥 0.4mm에서 다른 건물(그리고 오목한 모서리의 같은 건물 벽)이 1.4mm 안에 있는 곳은 빼고, 가장 긴 이어진 구간(3mm 이상)
    const wallRun = (g, wl) => { const P = g.plan, dx = wl.b[0] - wl.a[0], dz = wl.b[1] - wl.a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nv = outward(wl.a, wl.b);
      const x0 = wl.x0 + (wl.reflA ? 1.6 : 0), x1 = wl.x1 - (wl.reflB ? 1.6 : 0), ok = [];
      const own = (lx, lz) => P.loops.some((R) => R.some((q, i) => { const q2 = R[(i + 1) % R.length]; if (Math.hypot(q[0] - wl.a[0], q[1] - wl.a[1]) < 1e-6 && Math.hypot(q2[0] - wl.b[0], q2[1] - wl.b[1]) < 1e-6) return false;
        // 사진과 같은 화면은 가까이에서 봐 흰 테두리가 넓게 보인다. 볼록한 모서리에서 만나는 벽과는 닿지 않으므로 색종이를 모서리 가까이까지 붙인다
        const near = (p2, r2) => Math.hypot(p2[0] - r2[0], p2[1] - r2[1]) < 1e-6; if (PH && ((near(q2, wl.a) && !wl.reflA) || (near(q, wl.b) && !wl.reflB))) return false; return segDist(lx, lz, q, q2) < 1.4; }));
      for (let u = x0; u <= x1 + 1e-6; u += 0.5) { const lx = wl.a[0] + ux * u + nv[0] * 0.4, lz = wl.a[1] + uz * u + nv[1] * 0.4, p = rotPt([lx, lz], P.deg, P.piv); const bl = own(lx, lz) ? Infinity : Math.max(0, ...RR.filter((o) => near0(o, p[0], p[1], 1.4)).map((o) => o.r.h * K), ...G.filter((o) => o !== g && !swap(g, o) && near0(o, p[0], p[1], 1.4)).map((o) => o.Htop)); ok.push([u, bl === 0, bl]); }
      let best = null, s0 = null; for (let i = 0; i <= ok.length; i++) { if (i < ok.length && ok[i][1]) { if (s0 === null) s0 = ok[i][0]; continue; } if (s0 !== null) { const e = ok[i - 1][0]; if (!best || e - s0 > best[1] - best[0]) best = [s0, e]; s0 = null; } }
      // 이웃이 더 낮으면 이웃의 꼭대기 위로 드러난 벽에는 색종이를 붙인다(up: [시작, 끝, 이웃의 높이]). 비워 두면 낮은 건물 옆의 높은 벽이 통째로 흰 면으로 보였다
      const up = []; { let s1 = null, hb = 0; for (let i = 0; i <= ok.length; i++) { const q = ok[i]; if (q && !q[1] && q[2] < Infinity) { if (s1 === null) { s1 = q[0]; hb = 0; } hb = Math.max(hb, q[2]); continue; } if (s1 !== null) { const e1 = ok[i - 1][0]; if (e1 - s1 >= 3) up.push([s1, e1, hb]); s1 = null; } } }
      if (best && ok.every((q) => q[1])) best = [x0, x1]; return { run: best && best[1] - best[0] >= 3 ? best : null, up }; };
    const planCount = { walls: 0, bareWalls: 0, upperWalls: 0, flatStrips: 0, roofed: 0, roofedNoSlope: 0 };
    // 간판을 거는 벽: 그쪽을 보는 벽 가운데 가장 넓은 것. 벽의 색종이(2장)보다 위에 붙인다
    const hangSigns = (g) => g.b.signs.forEach((s, i) => { const D3 = { south: [0, 1], west: [-1, 0], east: [1, 0] }[s.side], sp = signPieces(S, s, K, signBack(g, s)), at = s.at ?? 0.5, nm0 = `sg${i}_`, over = (L2, H2) => { if (sp.w > L2 + 0.01 || (s.side !== 'roof' && (s.y * K + sp.h / 2 > H2 || s.y * K - sp.h / 2 < 0))) fail(`건물 ${g.id}: 간판 ${s.text ? `「${s.text}」` : i + 1}(가로 ${(sp.w / K).toFixed(1)}m, 세로 ${(sp.h / K).toFixed(1)}m)이 벽(가로 ${(L2 / K).toFixed(1)}m, 높이 ${(H2 / K).toFixed(1)}m) 밖으로 나갑니다`); };
      signN++; if (s.hide && s.text) hidN++; const B = Bx[g.k], mir = (pts) => { const f = (R) => (Array.isArray(R[0][0]) ? R.map(f) : R.map(([u, v]) => [-u, v]).reverse()); return f(pts); }, mv = (pts, du, dv) => { const f = (R) => (Array.isArray(R[0][0]) ? R.map(f) : R.map(([u, v]) => [u + du, v + dv])); return f(pts); };
      if (s.side === 'roof') { if (!g.box) fail(`건물 ${g.id}: 옥상 간판은 접은 상자 건물에만 세웁니다`); const bb = g.plan ? bboxOf(g.plan.loops) : [g.x0, g.zN, g.x1, g.zS]; over(bb[2] - bb[0], g.H); const x = bb[0] + sp.w / 2 + (bb[2] - bb[0] - sp.w) * at, z = Math.max(bb[1] + 1.5, bb[3] - 1.5 - (s.back || 0) * K), P = LY.white(`${g.k}_sg${i}`, rect(sp.w + 1, sp.h + 1.6, -sp.w / 2 - 0.5, 0));
        for (const [n, pts, c, q] of sp.out) LY.stick(P, n, mv(pts, 0, sp.h / 2 + 1.1), c, { ply: 1 + q, noCut: true }); B.attach('top', P, frame(V(x, 0.65 + g.H + 1.55, z), V(1, 0, 0), Y)); if (g.appears) roofSigns.push({ g, P, h: sp.h + 1.6 }); return; }
      if (!g.box) { if (s.side !== 'south') fail(`건물 ${g.id}: 앞모습 종이로 세우는 건물에는 south 간판만 붙입니다`); over(g.w, g.H); for (const [n, pts, c, q] of sp.out) Px[g.k].add(nm0 + n, mv(pts, g.x0 + sp.w / 2 + (g.w - sp.w) * at, s.y * K), c, 4 + q); return; }
      if (!g.plan) { const L2 = s.side === 'south' ? g.w : g.d - 1.4; over(L2, g.H); const u = sp.w / 2 + (L2 - sp.w) * at; for (const [n, pts, c, q] of sp.out) B.add({ south: 'front', west: 'west', east: 'east' }[s.side], nm0 + n, mv(pts, (s.side === 'south' ? -g.w / 2 : 0) + u, s.y * K), c, { ply: 4 + q, noCut: q > 0 || sp.out.length > 1 }); return; }
      const cand = B.walls.map((wl) => { const n = outward(wl.a, wl.b), p = rotPt(n, g.plan.deg, [0, 0]); return { wl, d: p[0] * D3[0] + p[1] * D3[1], L: wl.x1 - wl.x0 }; }).filter((q) => q.d > 0.7).sort((a, b) => b.L - a.L)[0]; if (!cand) fail(`건물 ${g.id}: ${s.side} 쪽을 보는 벽이 없습니다`);
      over(cand.L, g.H); const u = cand.wl.x1 - sp.w / 2 - (cand.L - sp.w) * at; for (const [n, pts, c, q] of sp.out) B.add(cand.wl.face, nm0 + n, mv(mir(pts), u, s.y * K), c, { ply: 4 + q, back: true, noCut: true }); });
    let signN = 0, hidN = 0; const roofSigns = [], vaults = [], drumCaps = [], drumFloor = [], drumN = [];
    for (const g of G) { const top = g.roof === 'flat', cF = g.C.roof || saek(20), cR = def.snow && !top && cF !== saek(19) ? snowTile(cF) : cF, cBed = g.C.roofBed || saek(21);
      if (g.drum) { const q = g.b.drum, hexS = (h, alt) => (h ? saek(nearSaek(h, { noMetal: true })) : alt), band = q.band ? ringCurve(q.band) : () => 0, pl = q.plinth ? ringCurve(q.plinth) : () => 0;
        const bs2 = q.base || 1, cells = Math.max(10, Math.min(44, Math.round(2 * Math.PI * g.drum.R / K / Q.bay)));
        Bx[g.k] = drumBox(S, LY, g.k, { c: g.drum.c, R: g.drum.R, Rb: g.drum.R * bs2, H: g.H, cells, face: (add, Wd, Hd) => face(add, 'windows', -Wd / 2, Wd, Hd, Math.max(1, Math.round(rimOf(g.b) / Q.floor)), 1, g.C, g.b.front), cap: q.cap ? { kind: q.cap.kind, h: q.cap.h * K } : null, fins: q.fins, lean: q.lean || 0, cover: q.cover || [0.3, 0.66], band: (a) => band(a) * K, bandW: (q.bandW || 1.2) * K, plinth: (a) => pl(a) * K, doors: (q.doors || []).map((e) => ({ at: e.at, w: e.w, h: e.h * K })),
          terrace: q.terrace ? q.terrace * K : q.core ? g.drum.R * 0.5 + q.core.r * K * 0.5 : 0, core: q.core ? { r: q.core.r * K, h: g.Htop - g.H } : null, metal: g.b.wallName === '금속',
          C: { snowCap: def.snow && q.cap ? saek(19) : null, panel: g.C.wall, glass: g.C.glass, low: q.low ? hexS(q.low) : g.C.wall, lowGlass: g.C.lit ? g.C.glass : hexS(q.lowGlass, g.C.glass), plinth: (q.stones || ['#b5523b']).map((h) => hexS(h)), door: g.C.lit ? g.C.glass : g.C.shop || g.C.glass, roof: def.snow && !q.cap ? saek(19) : g.b.roofColor && g.b.wallName === '금속' ? saek(nearSaek(g.b.roofColor)) : g.C.roof || saek(20), terrace: hexS(q.terraceColor, saek(20)), core: hexS(q.core && q.core.color, saek(21)), coreRoof: def.snow ? saek(19) : hexS(q.core && q.core.roof, saek(20)) } });
        drumN.push(`${g.id}: ${q.fins ? `기운 판 ${q.fins}개` : `창이 있는 벽 ${cells}칸`}, 벽에 붙인 색종이 ${Bx[g.k].count()}장`);
        const others = G.filter((o) => o !== g && !swap(g, o)), ap = ERAS || (g.b.gone && succ(g.b)) ? [] : drumApron(LY, `ap_${g.k}_`, g.drum.c, g.drum.R * bs2 + 1.6, g.drum.Ra - 0.4, def.snow ? saek(19) : hexS(q.apron, saek(nearSaek(Q.walk, { noMetal: true }))), 72, (x, z) => !others.some((o) => near0(o, x, z, 1.2)));
        // 올라오는 동안에만 구멍을 연다: 그 밖의 때에는 구멍을 메운 카드(같은 두께의 원판)를 보인다
        if (!ERAS && (g.appears || g.sinks)) { const cap = S.piece({ name: `cap_${g.k}`, pts: circle(g.drum.R + 1.55, 72), t: S.def.BT, color: S.def.boardColor, side: S.def.boardColor }).set(flat(g.drum.c[0], -S.def.BT, g.drum.c[1])); drumCaps.push({ g, cap, ap: g.appears ? ap : [], open: [...(g.appears ? [[g.at, g.at + DUR.rise]] : []), ...(g.sinks ? [[g.b.gone.at + 0.98, g.b.gone.at + 2.22]] : [])] }); }
        // 없어지는 둥근 건물의 터에도 바닥을 깐다. 카드 속으로 내려가는 것은 구멍이 메워진 뒤에 보인다(그 터에 다음 건물이 서면 깔지 않는다)
        if (!ERAS && g.b.gone && !succ(g.b)) { const col = def.snow ? saek(19) : hexS(q.apron, saek(nearSaek(Q.walk, { noMetal: true }))), r0 = g.drum.R * bs2 + 1.2, fl = [[0.68, 1, 48], [0.34, 0.68, 30], [0.04, 0.34, 14]].flatMap(([a, b, k], i) => drumApron(LY, `fl${i}_${g.k}_`, g.drum.c, r0 * a + 0.2, r0 * b - 0.2, col, k)); if (g.sinks) drumFloor.push({ at: g.b.gone.at + 2.22, ps: fl }); } }
      else if (g.box && g.plan) { const P = g.plan, Hw = top ? g.H : g.H * rwOf(g), B = (Bx[g.k] = LY.pbox(g.k, P.loops, Hw, { rot: P.deg, pivot: P.piv }));
        let slopes = 0; if (!top) planCount.roofed++;
        for (const wl of B.walls) { planCount.walls++; const { run, up } = wallRun(g, wl);
          if (top) up.forEach(([ua, ub, hb], j) => { const y0 = hb + 2.2, H2 = Hw - y0; if (H2 < 6) return; planCount.upperWalls++;
            wallFront((nm, pts, c, ply) => B.add(wl.face, `u${j}_${nm}`, pts, c, { ply, back: true }), g, ua, ub - ua, y0, H2, Math.max(1, Math.round((ub - ua) / K / Q.bay)), K); });
          if (!run) { if (!up.length) planCount.bareWalls++; continue; } const Wd = run[1] - run[0], nc = Math.max(1, Math.round(Wd / K / Q.bay)), add = (nm, pts, c, ply) => B.add(wl.face, nm, pts, c, { ply, back: true });
          if (top || g.roof === 'vault') wallFront(add, g, run[0], Wd, 0, Hw, nc, K); else if (isBrick(g)) brickRoofFace(add, run[0], Wd, Hw, Math.max(2, Math.round((g.b.h * Q.roofWall) / Q.floor)), nc, g.C); else hallFace(add, run[0], Wd, Hw, g.C); }
        // 윗면의 색종이: 둘레를 1.2mm 안으로 옮긴 고리. 안뜰 고리는 그 색종이의 구멍이 된다
        if (top) { const IL = offsetLoops(P.loops, -1.2), uv = (R, ccw) => { const U = R.map(([x, z]) => [x, -z]); return (pArea(U) > 0) === ccw ? U : U.slice().reverse(); };
          IL.filter((R) => pArea(R) > 12).forEach((R, i) => { const hs = IL.filter((H) => pArea(H) < 0 && ringsDist([R], H[0][0], H[0][1]) < 0); B.add('top', `rf_${i}`, hs.length ? [uv(R, true), ...hs.map((H) => uv(H, false))] : uv(R, true), cR); }); }
        else P.roofParts.forEach((r, i) => { const shared = (sd) => P.roofParts.some((o) => o !== r && (sd === 'x1' ? Math.abs(o.x0 - r.x1) < 1.5 : sd === 'x0' ? Math.abs(o.x1 - r.x0) < 1.5 : sd === 'z1' ? Math.abs(o.z0 - r.z1) < 1.5 : Math.abs(o.z1 - r.z0) < 1.5)
              && (sd[0] === 'x' ? Math.min(o.z1, r.z1) - Math.max(o.z0, r.z0) > 0.01 : Math.min(o.x1, r.x1) - Math.max(o.x0, r.x0) > 0.01));
            // 처마: 부분끼리 맞닿은 쪽은 −1.2(비탈이 벽 안쪽에서 시작), 다른 건물·같은 건물의 다른 부분이 가까운 쪽은 그 거리의 반 − 1.3까지(가파른 비탈에서는 종이 두께와 기와 색종이가 처마 선 밖으로 나온다)
            const eaveOf = (sd) => { if (shared(sd)) return -1.2; const [a, b] = sideOf(r, sd); let d = Infinity; for (let k = 0; k <= 8; k++) { const lp = [a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8], p = rotPt(lp, P.deg, P.piv);
              for (const o of P.roofParts) if (o !== r) d = Math.min(d, Math.max(0, Math.max(o.x0 - lp[0], lp[0] - o.x1, 0) ** 2 + Math.max(o.z0 - lp[1], lp[1] - o.z1, 0) ** 2) ** 0.5); for (const o of RR) if (!swap(g, o)) d = Math.min(d, ringsDist(geomOf(o), p[0], p[1])); for (const o of G) if (o !== g && !swap(g, o)) d = Math.min(d, o.plan ? ringsDist(o.plan.world, p[0], p[1]) : ringsDist(geomOf(o), p[0], p[1])); } return Math.max(-1.2, Math.min(Q.eave, d / 2 - 1.3)); };
            const ev = { e: eaveOf('x1'), w: eaveOf('x0'), s: eaveOf('z1'), n: eaveOf('z0') }, wd = r.x1 - r.x0, dp = r.z1 - r.z0, halfB = Math.min(wd, dp) / 2;
            // 용마루와 직각 방향(짧은 쪽)의 지붕 반폭이 처마를 줄인 뒤 1.2mm보다 작은 부분(맞닿은 부분 사이의 좁은 띠)은 비탈을 세우지 않고, 그 부분 윗면에 기와 색 색종이를 평평하게 붙인다
            //   (처마를 늘려 반폭을 채우면 맞닿은 부분의 비탈과 틈이 1mm 안으로 줄어 가파른 비탈의 종이와 기와 색종이가 겹쳤다)
            const [pa, pb] = wd >= dp ? ['s', 'n'] : ['e', 'w'];
            if (halfB + (ev[pa] + ev[pb]) / 2 < 1.2) { planCount.flatStrips++; if (wd > 1.6 && dp > 1.6) B.add('top', `rf_flat_${i}`, [[r.x0 + 0.5, -(r.z1 - 0.5)], [r.x1 - 0.5, -(r.z1 - 0.5)], [r.x1 - 0.5, -(r.z0 + 0.5)], [r.x0 + 0.5, -(r.z0 + 0.5)]], cF); return; }
            const fb = { cx: (r.x0 + r.x1) / 2, zF: r.z1, w: r.x1 - r.x0, depth: r.z1 - r.z0, H: Hw, M0: B.M0, attach: (f, Pc, M) => B.attach('top', Pc, M) };
            if (g.roof === 'vault') { slopes++; const vt = LY.fboxVault(fb, `${g.k}_roof_${i}`, { h: g.H * (1 - rwOf(g)), roof: g.C.roof || g.C.wall, wall: g.C.wall, glass: g.C.glass }); if (g.appears) vaults.push({ g, ps: vt.pieces, h: vt.h + 2 }); return; }
            slopes++; if (g.roof === 'hip') LY.fboxRoof(fb, `${g.k}_roof_${i}`, { h: g.H * (1 - Q.roofWall), eave: Q.eave, eaves: ev, bed: cBed, tile: cR, rows: 3, tw: 3.6 });
            else LY.fboxRoof2(fb, `${g.k}_roof_${i}`, { type: g.roof, h: g.H * (1 - Q.roofWall), eave: Q.eave, eaves: ev, gableIn: 1.3, noGable: { e: shared('x1'), w: shared('x0'), s: shared('z1'), n: shared('z0') }, bed: cBed, tile: cR, gable: g.C.glass, rows: 3, tw: 3.6 }); });
        if (g.b.tower) addTower(LY, g, B, top ? 0.65 + Hw + 1.55 : 0.65 + g.H + 1.8, B.center[0], B.center[1], K);
        if (!top && !slopes) planCount.roofedNoSlope++; }
      else if (g.box) { const Hw = top ? g.H : g.H * rwOf(g), B = (Bx[g.k] = LY.fbox(g.k, g.cx, g.zS, g.w, g.d, Hw, { top: 'fly' }));
        for (const [f, x0, Wd, nc] of [['front', -g.w / 2, g.w, g.cols], ['east', 0, g.d - 1.4, Math.max(1, Math.round((g.b.zS - g.b.zN) / Q.bay))], ['west', 0, g.d - 1.4, Math.max(1, Math.round((g.b.zS - g.b.zN) / Q.bay))]]) { if (Wd < 3) continue;
          const add = (nm, pts, c, ply) => B.add(f, nm, pts, c, { ply }); if (top || g.roof === 'vault') wallFront(add, g, x0, Wd, 0, Hw, nc, K); else if (isBrick(g)) brickRoofFace(add, x0, Wd, Hw, Math.max(2, Math.round((g.b.h * Q.roofWall) / Q.floor)), nc, g.C, f === 'front'); else hallFace(add, x0, Wd, Hw, g.C); }
        B.add('rear', 'wall', rect(g.w - 1.6, Hw - 1.4, -g.w / 2 + 0.8, 0.7), g.C.wall, { back: true });
        const twM = g.b.tower ? Math.max(3.6, g.b.tower.w * K) : 0, splitHip = !!(g.b.tower && g.roof === 'hip' && g.w > twM + 10);
        if (top) { if (g.w > 5 && g.d > 6) { B.add('top', 'rf', rect(g.w - 2.4, g.d - 3.2, 1.2, 1.2), cR); if (def.snow && g.w > 8 && g.d > 9 && !g.b.tower) B.add('top', 'rf_snow', snowPatch(g.w - 4.2, g.d - 5.0, 2.1, 2.1, g.k), SNOW(), { ply: 2 }); } }
        else if (splitHip) {
          const gapC = twM + 4.8, wW = (g.w - gapC) / 2;
          const mkWing = (nm, wx, ev) => LY.fboxRoof({ cx: wx, zF: g.zS, w: wW, depth: g.d, H: Hw, M0: B.M0, attach: (f, Pc, M) => B.attach('top', Pc, M) }, nm, { h: g.H * (1 - Q.roofWall), eave: Q.eave, eaves: ev, bed: cBed, tile: cR, rows: 3, tw: 3.6 });
          mkWing(`${g.k}_roof_w`, g.cx - (gapC + wW) / 2, { w: Q.eave, e: -0.2, s: Q.eave, n: Q.eave });
          mkWing(`${g.k}_roof_e`, g.cx + (gapC + wW) / 2, { w: -0.2, e: Q.eave, s: Q.eave, n: Q.eave });
        }
        else if (g.roof === 'vault') { const vt = LY.fboxVault(B, `${g.k}_roof`, { h: g.H * (1 - rwOf(g)), roof: g.C.roof || g.C.wall, wall: g.C.wall, glass: g.C.glass }); if (g.appears) vaults.push({ g, ps: vt.pieces, h: vt.h + 2 }); }
        else if (g.roof === 'hip') LY.fboxRoof(B, `${g.k}_roof`, { h: g.H * (1 - Q.roofWall), eave: Q.eave, bed: cBed, tile: cR, rows: 3, tw: 3.6 });
        else LY.fboxRoof2(B, `${g.k}_roof`, { type: g.roof, h: g.H * (1 - Q.roofWall), eave: Q.eave, bed: cBed, tile: cR, gable: g.C.glass, rows: 3, tw: 3.6 });
        if (g.b.tower) {
          const tdM = Math.max(3.6, g.b.tower.d * K), zcT = g.d > tdM + 2.4 ? g.zS - Math.min(g.d / 2, tdM / 2 + 1.6) : g.zS - g.d / 2;
          addTower(LY, g, B, top ? 0.65 + Hw + 1.55 : splitHip ? 0.65 + Hw + 1.1 : 0.65 + g.H + 1.8, g.cx, zcT, K);
        }
      } else if (g.roof === 'hall2') Px[g.k] = hall2(LY, g.k, g.cx, g.zS, g.w, g.H, g.b.bays || Math.max(1, Math.round((g.b.x1 - g.b.x0) / 5)), g.C, g.level || 0, g.tab);
      else { const L = (Px[g.k] = LY.back(g.k, rect(g.w, g.H, g.x0, 0), g.zS, g.level || 0, g.tab)); wallFront((nm, pts, c, ply) => L.add(nm, pts, c, ply), g, g.x0, g.w, 0, g.H, g.cols, K); }
      if (g.b.signs) hangSigns(g); }
    // 행각과 담장: 처음부터 서 있다. 앞뒤로 긴 것은 용마루에서 접은 종이 1장(ridgeRow), 좌우로 긴 것은 낮고 긴 앞모습 종이 1장
    const RW = R0.map((r) => { const q = mm(r), w = q.x1 - q.x0, d = q.zS - q.zN, H = r.h * K, k = `r${r.id}`, cw = r.wall ? saek(nearSaek(r.wall, r.wallName ? { gallae: r.wallName } : { noMetal: true })) : null, cr = saek(nearSaek(r.roof || '#4a4c50', { noMetal: true }));
      if (d >= w) LY.ridgeRow(k, q.x0, q.x1, q.zS, q.zN, Object.assign({ H: Math.max(3, H), roof: cr, capS: true }, r.kind === 'row' && cw ? { wall: cw } : {}));
      else { const L = LY.back(k, rect(w, H, q.x0, 0), q.zS, 0); L.add('base', rect(w - 1.2, Math.min(1.2, H * 0.2), q.x0 + 0.6, 0.6), saek(20));
        if (r.kind === 'row' && cw) L.add('wall', rect(w - 1.2, H * 0.45, q.x0 + 0.6, 0.6 + Math.min(1.2, H * 0.2) + 0.4), cw); L.add('cap', rect(w - 0.6, H * 0.28, q.x0 + 0.3, H * 0.7), cr); L.set(90); }
      return [q.x0, q.zN, q.x1, q.zS + (d >= w ? 2 : 9)]; });
    // ⑤ 이름표: 끝 카메라가 위에서 보면(40도 이상) 평지붕 상자는 지붕 위, 그 밖은 건물 앞 바닥. 낮게 보면 상자는 앞에 세우고 앞모습 종이는 앞면에 붙인다
    // label: 이름표에 적는 글자(그 컷 원고의 낱말 그대로). name은 표에만 적히는 건물 이름이다
    // 바닥과 세우는 이름표의 조각 이름은 t_로 시작한다.
    //   앞모습 종이 앞 바닥 이름표는 카드에 붙인 부분(접힌 선에서 8mm)과 바닥 칸을 비운 곳(9mm) 밖에 둔다.
    const tagOf = {};
    // 앞모습 종이가 일어나기 전에 누워 있는 곳(나타나는 종이만. 지붕 처마가 윤곽보다 넓어 양옆 1.5mm를 더 본다)
    const lie = papers.filter((p) => p.appears).map((p) => [p.x0 - 1.5, p.zS - p.H - 2, p.x1 + 1.5, p.zS]);
    // 바닥에 놓는 이름표(건물, 구역, 길, 바닥에 표시하는 건물)가 누운 종이 밑에 놓이면 종이와 겹친다. 그런 이름표는 그 종이가 다 일어난 뒤에 놓인다(그 전에는 화면에 없다).
    //   lateOf(이름표 네모 [서, 북, 동, 남]): 그 네모를 덮고 눕는 종이들이 다 일어나는 때. 없으면 -1
    const lateOf = (r) => { const over = papers.filter((p) => p.appears && r[2] > p.x0 - 1.5 && r[0] < p.x1 + 1.5 && r[3] > p.zS - p.H - 2 && r[1] < p.zS); return over.length ? Math.max(...over.map((p) => p.at)) + DUR.stand + 0.1 : -1; };
    // 끝 카메라(to)에서 서 있는 건물에 가리는 점인가: 그 점에서 끝 카메라의 자리로 선을 긋고, 선이 건물(접은 상자는 터 위 높이 H까지, 지붕을 얹은 상자는 처마만큼 넓혀서, 앞모습 종이는 접힌 선 위의 면)을
    //   지나면 가린 것이다. 카메라가 옆으로 돈 각도와 건물의 남쪽 벽·옆벽·지붕도 함께 셈한다. 이름표는 가운데와 네 귀(반 폭 hw, 반 깊이 hd)를 본다
    const camAt = (() => { const C = def.camera.to, a = rad(C.az), e = rad(C.el); return [C.target[0] + C.dist * Math.sin(a) * Math.cos(e), C.target[1] + C.dist * Math.sin(e), C.target[2] + C.dist * Math.cos(a) * Math.cos(e)]; })();
    const Hmax = Math.max(0, ...G.filter((o) => !o.b.gone).map((o) => o.Htop));
    const hidPt = (x, y, z, self, ref = null) => { const dx = camAt[0] - x, dy = camAt[1] - y, dz = camAt[2] - z, L = Math.hypot(dx, dz) || 1e-9, ux = dx / L, uz = dz / L, uy = dy / L; if (uy <= 0) return false;
      const far = (Hmax - y) / uy; if (far <= 0) return false;
      return G.some((o) => { if (o === self || o.b.gone || (ref ? (!coex(ref, o) || (!ref.hasUntil && o.hasUntil)) : o.hasUntil)) return false;
        if (!o.box) { if (Math.abs(uz) < 1e-9) return false; const s = (o.zS - z) / uz; if (s <= 0.05 || s > far) return false; const qx = x + ux * s, qy = y + uy * s; return qx > o.x0 && qx < o.x1 && qy < o.H; }
        const pad = o.roof === 'flat' ? 0 : Q.eave, bb = o.plan ? bboxOf(o.plan.world) : [o.x0, o.zN, o.x1, o.zS], sEnd = Math.min(far, (o.Htop - y) / uy);
        // 선이 그 건물의 둘레 네모(높이 H) 근처를 지나는 구간만 0.4mm 간격으로 짚는다
        for (let s = 0.2; s < sEnd; s += 0.4) { const qx = x + ux * s, qz = z + uz * s; if (qx < bb[0] - pad || qx > bb[2] + pad || qz < bb[1] - pad || qz > bb[3] + pad) continue; if (near0(o, qx, qz, pad)) return true; }
        return false; }); };
    const hidden = (x, z, hw, y = 0, self = null, hd = 0, ref = null) => [[0, 0], [-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].some(([ax, az]) => hidPt(x + ax, y, z + az, self, ref));
    const slitHit = (xa, xb, za, zb, m = 0.4) => slitRects.some((r) => xb > r[0] - m && xa < r[2] + m && zb > r[1] - m && za < r[3] + m);
    // 건물 앞 바닥에 놓는 이름표가 놓일 곳(평면 상자는 뺀다). 다른 건물의 이름표를 놓을 빈 곳을 찾을 때 이곳을 피한다
    const spots = G.filter((o) => o.b.label && !o.plan && (elEnd >= Q.tagEl || !o.box && o.H < Q.tagSize * 2.2)).map((o) => { const z = o.zS + (o.box ? Q.tagSize + 3 : 9.6 + Q.tagSize / 2 + 1.5), hw = (o.b.label.length * Q.tagSize * 0.95 + 2.4) / 2, hh = (Q.tagSize + 2.4) / 2; return { g: o, r: [o.cx - hw, z - hh, o.cx + hw, z + hh] }; });
    const propList = (def.props || []).map((p, i) => { const x = (p.x - mx) * K, z = (p.z - mz) * K, h = p.kind === 'plane' ? 15.6 * (p.size || 1) : p.kind === 'car' ? 5.5 : 3.2; return { p, i, x, z, ei: eiOf(p), ui: uiOf(p), r: [x - h, z - h, x + h, z + h + 2.5] }; });
    const propRFor = (ref) => (ERAS ? propList.filter((pr) => coex(ref, pr)) : propList).map((pr) => pr.r);
    const clearCoex = [];
    const lateTags = [], lateTag = (tk, r, minAt = -1, untilAt = Infinity) => { const at = Math.max(lateOf(r), minAt); if (at >= 0 || untilAt < Infinity) lateTags.push({ tk, at, untilAt }); return r; };
    for (const g of G) { const nm = g.b.label; if (!nm) continue; const tk = `t_${g.k}`;
      const big = g.plan ? g.plan.parts.slice().sort((a, b) => (b.x1 - b.x0) * (b.z1 - b.z0) - (a.x1 - a.x0) * (a.z1 - a.z0))[0] : null, roofOK = !g.b.tower && (g.plan ? big.z1 - big.z0 > Q.tagSize + 4 : g.d > Q.tagSize + 4);
      if (elEnd >= Q.tagEl && g.box && !g.drum && g.roof === 'flat' && roofOK) { if (g.plan) boxTag(S, Bx[g.k], 'top', 'tg', nm, (big.x0 + big.x1) / 2, -(big.z0 + big.z1) / 2, { size: Q.tagSize, ply: 3 }); else boxTag(S, Bx[g.k], 'top', 'tg', nm, g.w / 2, (g.d - 0.8) / 2, { size: Q.tagSize, ply: 3 }); tags.roof++; }
      else if (g.plan) { // 평면 상자의 바닥 이름표: 둘레의 변마다 그 가운데에서 바깥으로 이름표 반 깊이 + 2mm 나간 자리를 짚고(남쪽을 보는 변부터, 긴 변부터),
        //   이름표 네모(글자 수 × 글자 높이 0.95 + 2.4mm)가 모든 건물에서 1mm, 앞서 놓은 이름표에서 1mm 떨어지고 카드 안인 첫 자리에 둔다(행각·담장도 피한다). 그런 자리가 없을 때는 아래 줄대로 한다
        const tw = nm.length * Q.tagSize * 0.95 + 2.4, th = Q.tagSize + 2.4, cand = [];
        for (const R of g.plan.world.filter((R2) => pArea(R2) > 0)) for (let k = 0; k < R.length; k++) { const a = R[k], b = R[(k + 1) % R.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nv = outward(a, b); if (L < 2) continue;
          for (const f of [0.5, 0.3, 0.7]) { const off = Math.abs(nv[0]) * tw / 2 + Math.abs(nv[1]) * th / 2 + 2 + (g.drum ? g.drum.Ra - g.drum.R : 0); cand.push({ x: a[0] + (b[0] - a[0]) * f + nv[0] * off, z: a[1] + (b[1] - a[1]) * f + nv[1] * off, key: -nv[1] * 10 - L / 100 + Math.abs(f - 0.5) }); } }
        cand.sort((p, q2) => p.key - q2.key);
        const fits = (c) => { const xa = c.x - tw / 2, xb = c.x + tw / 2, za = c.z - th / 2, zb = c.z + th / 2; if (xa < -W / 2 + 3 || xb > W / 2 - 3 || za < -D / 2 + 3 || zb > D / 2 - 3) return false;
          if (slitHit(xa, xb, za, zb, 0.4) || propRFor(g).some((r) => xb > r[0] && xa < r[2] && zb > r[1] && za < r[3])) return false;
          if ((ERAS ? clearCoex.filter((q) => coex(g, q.g)).map((q) => q.r) : clear).some((r) => xb > r[0] - 1 && xa < r[2] + 1 && zb > r[1] - 1 && za < r[3] + 1)) return false;
          const pts = [[xa, za], [xb, za], [xb, zb], [xa, zb], [c.x, c.z], [c.x, za], [c.x, zb], [xa, c.z], [xb, c.z]];
          if (RW.filter((_, ri) => coex(g, RR[ri])).some((r) => xb > r[0] - 1 && xa < r[2] + 1 && zb > r[1] - 1 && za < r[3] + 1)) return false;
          return !G.filter((o) => coex(g, o)).some((o) => pts.some(([x, z]) => near0(o, x, z, 1.0)) || (o.plan && o.plan.world.some((R) => R.some(([x, z]) => x > xa - 1 && x < xb + 1 && z > za - 1 && z < zb + 1)))); };
        // 끝 카메라에서 건물(자기 건물의 지붕 포함)에 가리지 않는 곳을 먼저 찾고, 없을 때만 가리는 곳에 두고 엔진 경고로 센다
        const seen = (q) => !hidden(q.x, q.z, tw / 2 - 0.6, 0.45, null, th / 2 - 0.6, g); let c = cand.find((q) => fits(q) && seen(q)), farC = null;
        // 둘레에 놓을 곳이 없으면 건물 가운데에서 60mm 안의 카드를 3mm 간격으로 짚어 가장 가까운 빈 곳에 둔다. 그래도 없으면 둘레 네모의 남쪽 가운데에 두고 엔진 경고로 센다
        if (!c) { const far = []; for (let dx = -60; dx <= 60; dx += 3) for (let dz = -60; dz <= 60; dz += 3) far.push({ x: g.cx + dx, z: (g.zN + g.zS) / 2 + dz, k: Math.hypot(dx, dz) + (dz < 0 ? 0.5 : 0) }); farC = far.sort((p, q2) => p.k - q2.k); c = farC.find((q) => fits(q) && seen(q)); }
        if (!c) { c = cand.find(fits) || farC.find(fits); if (c) window.__pm.warnings.push(`건물 ${g.id}의 이름표 「${nm}」를 끝 카메라에서 가리지 않는 빈 곳이 카드에 없어 건물에 가리는 곳에 놓았습니다. values의 margin을 늘리거나 camera.to의 el을 높입니다`); }
        if (!c) { c = { x: g.cx, z: g.zS + Q.tagSize + 3 }; window.__pm.warnings.push(`건물 ${g.id}의 이름표 「${nm}」를 놓을 빈 곳이 카드에 없습니다(이웃 건물에 가리거나 겹칠 수 있습니다). values의 margin을 늘리거나 label을 줄입니다`); }
        { const tr = groundTag(S, LY, tk, nm, c.x, c.z, { size: Q.tagSize, y: 0.45 }); clear.push(tr); clearCoex.push({ g, r: tr }); tags.ground++; tagOf[g.k] = { kind: 'ground', tk, late: lateOf(tr) }; } }
      else if (elEnd >= Q.tagEl || !g.box && g.H < Q.tagSize * 2.2) { const tz = g.zS + (g.box ? Q.tagSize + 3 : 9.6 + Q.tagSize / 2 + 1.5), hw = (nm.length * Q.tagSize * 0.95 + 2.4) / 2, hh = (Q.tagSize + 2.4) / 2;
        // 앞모습 종이 앞 바닥 이름표가 놓일 곳에 다른 앞모습 종이의 접힌 선이나 카드에 붙인 부분이 있으면(앞뒤로 가까이 선 종이) 바닥에 놓지 않고 그 종이의 앞면에 붙인다
        //   먼저 그 종이의 양옆(종이 끝에서 2mm 뗀 곳, 접힌 선 쪽부터 뒤로 3곳)을 짚어, 건물과 그 붙인 부분·행각·다른 이름표에 닿지 않고 끝 카메라에서 가리지 않는 빈 곳을 찾는다(카드 가운데에 가까운 쪽부터).
        //   다른 건물 앞까지 옮기지 않는다(그 건물의 이름으로 읽힌다). 없으면 앞면에 붙이고, 앞면의 이름표가 앞 종이에 가리면 엔진 경고로 센다
        let at = { x: g.cx, z: tz };
        const boxTagBlocked = ERAS && g.box && (slitHit(at.x - hw, at.x + hw, at.z - hh, at.z + hh, 0.4)
          || propRFor(g).some((r) => at.x + hw > r[0] && at.x - hw < r[2] && at.z + hh > r[1] && at.z - hh < r[3])
          || clearCoex.filter((q) => coex(g, q.g)).some((q) => at.x + hw > q.r[0] - 1 && at.x - hw < q.r[2] + 1 && at.z + hh > q.r[1] - 1 && at.z - hh < q.r[3] + 1)
          || G.filter((o) => o !== g && coex(g, o)).some((o) => at.x + hw > o.x0 - 1 && at.x - hw < o.x1 + 1 && at.z + hh > o.zN - 1 && at.z - hh < o.zS + 1)
          || hidden(at.x, at.z, hw - 0.6, 0.45, null, hh - 0.6, g));
        if (boxTagBlocked) {
          const freeB = (c) => { const xa = c.x - hw, xb = c.x + hw, za = c.z - hh, zb = c.z + hh;
            if (xa < -W / 2 + 3 || xb > W / 2 - 3 || za < -D / 2 + 3 || zb > D / 2 - 3 || slitHit(xa, xb, za, zb, 0.4) || propRFor(g).some((r) => xb > r[0] && xa < r[2] && zb > r[1] && za < r[3]) || hidden(c.x, c.z, hw - 0.6, 0.45, null, hh - 0.6, g)) return false;
            if (clearCoex.filter((q) => coex(g, q.g)).some((q) => xb > q.r[0] - 1 && xa < q.r[2] + 1 && zb > q.r[1] - 1 && za < q.r[3] + 1)) return false;
            if (RW.filter((_, ri) => coex(g, RR[ri])).some((r) => xb > r[0] - 1 && xa < r[2] + 1 && zb > r[1] - 1 && za < r[3] + 1)) return false;
            return !G.filter((o) => coex(g, o)).some((o) => (o.plan ? [[xa, za], [xb, za], [xb, zb], [xa, zb], [c.x, c.z]].some(([x, z]) => near0(o, x, z, 1.0)) : xb > o.x0 - 1.2 && xa < o.x1 + 1.2 && zb > o.zN - 1.2 && za < o.zS + 1.2)); };
          const candB = []; for (let dx = -42; dx <= 42; dx += 3) for (let dz = -30; dz <= 42; dz += 3) candB.push({ x: g.cx + dx, z: tz + dz, k: Math.hypot(dx, dz) + (dz < -3 ? 4 : 0) });
          candB.sort((a, b) => a.k - b.k); at = candB.find(freeB) || at;
        }
        if (!g.box && papers.some((q) => q !== g && coex(g, q) && g.cx + hw > q.x0 - 1 && g.cx - hw < q.x1 + 1 && tz + hh > q.zS - 1.5 && tz - hh < q.zS + q.tab + 1.6)) {
          const free = (c) => { const xa = c.x - hw, xb = c.x + hw, za = c.z - hh, zb = c.z + hh; if (xa < -W / 2 + 3 || xb > W / 2 - 3 || za < -D / 2 + 3 || zb > D / 2 - 3 || slitHit(xa, xb, za, zb, 0.4) || hidden(c.x, c.z, hw, 0, null, 0, g)) return false;
            if ([...(ERAS ? clearCoex.filter((q) => coex(g, q.g)).map((q) => q.r) : clear), ...RW.filter((_, ri) => coex(g, RR[ri])), ...spots.filter((r) => r.g !== g && coex(g, r.g)).map((r) => r.r), ...F0.map((b) => { const r = mm(b); return [r.x0, r.zN, r.x1, r.zS]; })].some((r) => xb > r[0] - 1 && xa < r[2] + 1 && zb > r[1] - 1 && za < r[3] + 1)) return false;
            return !G.filter((o) => coex(g, o)).some((o) => (o.plan ? [[xa, za], [xb, za], [xb, zb], [xa, zb], [c.x, c.z]].some(([x, z]) => near0(o, x, z, 1.0)) || o.plan.world.some((R2) => R2.some(([x, z]) => x > xa - 1 && x < xb + 1 && z > za - 1 && z < zb + 1)) : xb > o.x0 - 1.5 && xa < o.x1 + 1.5 && zb > o.zN - 1.5 && za < o.zS + (o.box ? 1.5 : o.tab + 1.6))); };
          const sides = [g.x1 + 2 + hw, g.x0 - 2 - hw].sort((a, b) => Math.abs(a) - Math.abs(b)), side = []; for (const x of sides) for (const z of [g.zS - hh, (g.zN + g.zS) / 2, g.zN + hh]) side.push({ x, z }); at = side.find(free) || null; }
        if (!at) { // 앞면에 붙이는 높이: 끝 카메라에서 앞 종이 위로 이름표가 다 보이는 높이(앞 종이의 꼭대기가 가리는 높이 + 이름표 반 높이 + 3mm)까지 올린다. 종이 꼭대기를 넘으면 올릴 수 있는 데까지만 올리고 엔진 경고로 센다
          const need = Math.max(0, ...papers.filter((q) => q !== g && coex(g, q) && q.zS > g.zS && g.cx + hw > q.x0 && g.cx - hw < q.x1).map((q) => q.H - (q.zS - g.zS) * Math.tan(rad(elEnd)) + hh + 3)), top = g.H - hh - 1, ty = Math.max(g.H * 0.55, Math.min(need, top));
          tagOnL(S, Px[g.k], 'tg', nm, g.cx, ty, { size: Q.tagSize, ply: 3 }); tags.face++;
          if (need > top) window.__pm.warnings.push(`건물 ${g.id}의 이름표 「${nm}」를 바닥에 놓을 빈 곳이 없어 앞면에 붙였고, 끝 카메라에서 앞 건물에 가립니다. values의 margin을 늘리거나 건물 사이를 띄웁니다`); }
        else { const tr = groundTag(S, LY, tk, nm, at.x, at.z, { size: Q.tagSize, y: 0.45 }); clear.push(tr); clearCoex.push({ g, r: tr }); tags.ground++; tagOf[g.k] = { kind: 'ground', tk, late: lateOf(tr) };
          // 건물 앞에 놓는 이름표가 끝 카메라에서 앞 건물에 가리면 다른 건물 앞으로 옮기지 않고(그 건물의 이름으로 읽힌다) 엔진 경고로 센다
          if (hidden(at.x, at.z, hw - 0.6, 0.45, null, hh - 0.6, g)) window.__pm.warnings.push(`건물 ${g.id}의 이름표 「${nm}」가 끝 카메라에서 앞 건물에 가립니다. 건물 사이를 띄우거나 camera.to의 el을 높입니다`); } }
      else if (g.box) { const T = nameTag(S, LY, tk, nm, g.cx, g.zS + 7, { size: Q.tagSize }); const tr = [g.cx - T.w / 2 - 1.5, g.zS + 3.5, g.cx + T.w / 2 + 1.5, g.zS + 9 + T.h + 2]; clear.push(tr); clearCoex.push({ g, r: tr }); standing.push({ T, g }); tags.stand++; tagOf[g.k] = { kind: 'stand', tk, T }; }
      else { tagOnL(S, Px[g.k], 'tg', nm, g.cx, g.H * 0.55, { size: Q.tagSize, ply: 3 }); tags.face++; } }
    const tagPieces = (g) => (tagOf[g.k] ? S.pieces.filter((p) => p.name === tagOf[g.k].tk || p.name.startsWith(tagOf[g.k].tk + '_')) : []);
    // ⑥ 바닥
    // 네모 구역을 줄마다 가로로 이어 붙인 색종이로 덮는다. skip의 네모(앞모습 종이의 붙인 부분, 이름표 자리, 건물)는 비운다. 장의 길이는 maxLen을 넘지 않게 나눈다
    // 평면 상자는 { rings, bb, pad }로 넣고 네모 칸과 고리의 거리로 가른다(네모의 네 꼭짓점·가운데·변의 가운데가 pad + m 안이거나, 고리의 꼭짓점이 네모 안이면 닿은 것)
    const polyHit = (xa, xb, za, zb, r, m) => { const h = m + r.pad; if (!(xb > r.bb[0] - h && xa < r.bb[2] + h && zb > r.bb[1] - h && za < r.bb[3] + h)) return false;
      for (const [x, z] of [[xa, za], [xb, za], [xb, zb], [xa, zb], [(xa + xb) / 2, (za + zb) / 2], [(xa + xb) / 2, za], [(xa + xb) / 2, zb], [xa, (za + zb) / 2], [xb, (za + zb) / 2]]) if (ringsDist(r.rings, x, z) < h) return true;
      return r.rings.some((R) => R.some(([x, z]) => x > xa - h && x < xb + h && z > za - h && z < zb + h)); };
    const hitR = (xa, xb, za, zb, list, m) => list.some((r) => (Array.isArray(r) ? xb > r[0] - m && xa < r[2] + m && zb > r[1] - m && za < r[3] + m : polyHit(xa, xb, za, zb, r, m)));
    const polyOf = (g, pad) => ({ rings: g.plan.world, bb: bboxOf(g.plan.world), pad });
    let roadCells = 0;
    // 둥근 건물 둘레의 바닥 색종이는 칸째 비우지 않고 원을 따라 오린다. 그 안쪽에는 고리(drumApron)를 깐다
    const arcs = ERAS ? [] : G.filter((g) => g.drum).map((g) => ({ c: g.drum.c, r: g.drum.Ra + 0.4 }));
    const gput = (name, xa, za, xb, zb, col) => { const ps = arcs.length ? rectMinusDisc(xa, za, xb, zb, arcs) : null; if (ps) return ps.map((P, k) => LY.groundPoly(`${name}_${k}`, P, col)); return [LY.ground(name, xa, za, xb, zb, col)]; };
    const fill = (x0, x1, z0, z1, ch, maxLen, color, tag, skip, m, made) => { let n = 0; const step = Math.min(ch, 3.5);
      for (let z = z0; z < z1 - 0.5; z += ch) { const zb = Math.min(z + ch, z1); let run = null, rc = color;
        for (let x = x0; x <= x1 + 0.01; x += step) { const end = x + step > x1 + 0.01, ok = !end && !hitR(x, x + step, z, zb, skip, m), long = run !== null && x - run >= maxLen;
          const c = color, turn = run !== null && ok && c !== rc;
          if (ok && run === null) { run = x; rc = c; } if ((!ok || long || turn) && run !== null) { if (x - run > 2) { const ps2 = gput(`${tag}${n++}`, run + 0.4, z + 0.4, x - 0.4, zb - 0.4, rc); if (rc !== color) roadCells++; if (made) for (const p of ps2) made.push({ p, r: [run, z, x, zb] }); } run = ok ? x : null; rc = c; } } }
      return n; };
    const tabR = [...papers.map((g) => [g.x0, g.zS, g.x1, g.zS + g.tab + 0.6]), ...RW]; let zoneN = 0; const zoneP = [], tagSpans = [];
    for (const q of clearCoex) tagSpans.push({ r: q.r, t0: ERAS ? Math.max(0, q.g.at - 0.02) : 0, t1: ERAS ? goneEnd(q.g) : Infinity });
    const PGperm = PG.filter((g) => !g.hasUntil && (ERAS || !g.drum));
    const zones = Z0.map((z, i) => { const r = mm(z), ei = eiOf(z), ui = uiOf(z), hasUntil = !!(ERAS && ui < ERAS.length - 1), zRef = { ei, ui };
      const c = z.kind === 'grass' && WH && WH.season ? grassColor(WH.season, def.snow) : saek(nearSaek(z.color || (z.kind === 'grass' ? '#3f8f4a' : z.kind === 'water' ? '#2c7fb8' : z.kind === 'road' ? '#8e8a8a' : Q.walk), z.colorName ? { gallae: z.colorName } : { noMetal: true }));
      const rows = Math.max(1, Math.round((r.zS - r.zN) / Q.field * 2)), ch = (r.zS - r.zN) / rows, made = [];
      const zTab = ERAS ? [...papers.filter((g) => g.ei <= ei && !g.hasUntil).map((g) => [g.x0, g.zS, g.x1, g.zS + g.tab + 0.6]), ...RW.filter((_, ri) => RR[ri].ei <= ei && !RR[ri].hasUntil)] : tabR;
      const zClear = ERAS ? clearCoex.filter((q) => q.g.ei <= ei && !q.g.hasUntil).map((q) => q.r) : clear;
      const zSlits = ERAS ? [] : slitRects, zPG = ERAS ? [...PG.filter((g) => g.ei <= ei && !g.hasUntil).map((g) => polyOf(g, 1.0)),
        // 이 구역과 같은 시기에 서는 건물이 구역 옆에 바짝 있거나, 구역이 있는 동안 내내 서 있으면 그 둘레만큼 구역의 조각을 처음부터 잘라 낸다. 자르지 않으면 그 조각(길이 23mm 안팎)이 통째로 감춰져 길이 사라졌다
        ...G.filter((g) => coex(zRef, g) && ((g.ei <= ei && g.ui >= ui) || !(g.x1 > r.x0 && g.x0 < r.x1 && g.zS > r.zN && g.zN < r.zS))).map((g) => (g.plan ? polyOf(g, 2.05) : [g.x0 - 2.05, g.zN - 2.05, g.x1 + 2.05, g.zS + (g.box ? 2.05 : 11.05)]))] : PGperm.map((g) => polyOf(g, 1.0));
      zoneN += fill(r.x0, r.x1, r.zN, r.zS, ch, Q.field / 2, c, `z${i}_`, [...zTab, ...zClear, ...zSlits, ...zPG], 0.6, made);
      // 평면 건물에만 닿아 비운 칸은 그 줄 높이 전체를 비우지 않는다. 구역은 높이 Q.field/2 안팎의 한 줄로 깔려서, 건물 둘레 1.6mm 안에 닿는 칸이 하나만 있어도
      //   띠가 끊긴다. 그 칸만 z를 0.5mm로 훑어 닿지 않는 높이 구간을 찾고, x로 이웃한 칸과 겹치는 구간(2mm 이상)끼리 이어 조각 1장으로 깐다(길이는 한 줄 높이 조각과 같이 Q.field/2까지).
      //   앞모습 종이의 붙인 부분·행각(tabR)과 이름표 자리(clear)에 닿은 칸도 같다(건물 앞 이름표가 길의 북쪽 가장자리에 걸리면 길이 그 앞에서 두 토막으로 끊겨 보였다)
      { const SKa = [...zTab, ...zClear, ...zSlits, ...zPG], step = Math.min(ch, 3.5); let sn = 0;
        const lay = (t) => { if (t.x1 - t.x0 > 2 && t.zb - t.za >= 2) { for (const p of gput(`z${i}_s${sn++}`, t.x0 + 0.4, t.za + 0.4, t.x1 - 0.4, t.zb - 0.4, c)) made.push({ p, r: [t.x0, t.za, t.x1, t.zb] }); zoneN++; } };
        for (let z2 = r.zN; z2 < r.zS - 0.5; z2 += ch) { const zb = Math.min(z2 + ch, r.zS); let open = [];
          for (let x = r.x0; x + step <= r.x1 + 0.01; x += step) {
            const only = hitR(x, x + step, z2, zb, SKa, 0.6), free = [];
            if (only) { let a0 = null; for (let y = z2; y < zb - 0.01; y += 0.5) { const yb = Math.min(y + 0.5, zb), ok = !hitR(x, x + step, y, yb, SKa, 0.6);
                if (ok && a0 === null) a0 = y; if (!ok && a0 !== null) { free.push([a0, y]); a0 = null; } } if (a0 !== null) free.push([a0, zb]); }
            const next = [];
            for (const [fa, fb] of free) { const t = open.find((o) => !o.used && Math.min(o.zb, fb) - Math.max(o.za, fa) >= 2);
              // 한 장의 길이는 한 줄 높이 조각과 같이 Q.field/2를 넘기지 않는다: 넘으면 그 장을 깔고 이 칸에서 새로 시작한다
              if (t && x + step - t.x0 > Q.field / 2) { t.used = true; lay(t); next.push({ x0: x, x1: x + step, za: fa, zb: fb }); }
              else if (t) { t.used = true; next.push({ x0: t.x0, x1: x + step, za: Math.max(t.za, fa), zb: Math.min(t.zb, fb) }); } else next.push({ x0: x, x1: x + step, za: fa, zb: fb }); }
            open.filter((o) => !o.used).forEach(lay); open = next; }
          open.forEach(lay); } }
      // 그 위에 작은 종이(나무, 차, 사람)나 구역 이름이 놓이는 조각은 처음부터 붙여 둔다(빈 카드 위에 차와 글자가 먼저 서 있지 않게). 나머지 조각이 조각으로 채우기로 놓인다
      // 구역 이름은 구역 가운데에 놓는다. 가운데가 끝 카메라에서 건물에 가리면 구역 안을 2mm 간격으로 짚어, 가리지 않고 건물·붙인 부분·이름표에 닿지 않는 곳 가운데 가운데에서 가장 가까운 곳으로 옮긴다. 없으면 가운데에 두고 엔진 경고로 센다
      let zc = [(r.x0 + r.x1) / 2, (r.zN + r.zS) / 2];
      if (z.label) { const tw = z.label.length * Q.tagSize * 0.95 + 2.4, th = z.label ? Q.tagSize + 2.4 : 0, sk = [...(ERAS ? clearCoex.filter((q) => coex(zRef, q.g)).map((q) => q.r) : clear), ...zTab, ...slitRects, ...PG.filter((g) => coex(zRef, g)).map((g) => polyOf(g, 1.0)), ...G.filter((g) => !g.plan && coex(zRef, g) && !(g.b.gone && !g.sinks)).map((g) => [g.x0, g.zN, g.x1, g.zS])];
        const hid = (x, zz) => hidden(x, zz, tw / 2 - 0.6, 0.75, null, th / 2 - 0.6, ERAS ? zRef : null);
        if (hid(zc[0], zc[1])) { const cs = []; for (let x = r.x0 + tw / 2; x <= r.x1 - tw / 2 + 0.01; x += 2) for (let zz = r.zN + th / 2; zz <= r.zS - th / 2 + 0.01; zz += 1) cs.push([x, zz, Math.hypot(x - zc[0], (zz - zc[1]) * 3)]);
          const c2 = cs.sort((a, b) => a[2] - b[2]).find(([x, zz]) => !hitR(x - tw / 2, x + tw / 2, zz - th / 2, zz + th / 2, sk, 1) && !hid(x, zz));
          if (c2) zc = [c2[0], c2[1]]; else window.__pm.warnings.push(`구역 이름표 「${z.label}」가 끝 카메라에서 건물에 가리고, 구역 안에 가리지 않는 빈 곳이 없습니다. camera.to의 el을 높이거나 구역을 넓힙니다`); } }
      const on = ERAS && ei > 0 ? [] : [...propList.filter((pr) => pr.ei === 0).map((pr) => (pr.p.kind === 'plane' ? [pr.x, pr.z, 17 * (pr.p.size || 1), 14 * (pr.p.size || 1)] : [pr.x, pr.z, 7, 5])), ...(z.label ? [[zc[0], zc[1], z.label.length * Q.tagSize * 0.6 + 2, Q.tagSize + 2]] : [])];
      const fillPs = made.filter((q) => !on.some(([x, zz, hx, hz]) => q.r[2] > x - hx && q.r[0] < x + hx && q.r[3] > zz - hz && q.r[1] < zz + hz)).map((q) => q.p);
      zoneP.push({ ps: fillPs, ei });
      if (z.label) { const tr = groundTag(S, LY, `z${i}_tg`, z.label, zc[0], zc[1], { size: Q.tagSize, y: 0.75 }); lateTag(`z${i}_tg`, tr, ERAS && ei > 0 ? eraRiseAt[ei] + 0.4 : -1, tOut(ui)); tagSpans.push({ r: tr, t0: tIn(ei), t1: tOut(ui) }); }
      return { r, ei, ui, hasUntil, made, fillSet: new Set(fillPs) }; });
    const walk = saek(nearSaek(Q.walk, { noMetal: true }));
    // 꺾은선 길. 길 중심선을 따라 폭만큼의 색종이 띠를 오려 바닥 칸 위(y 0.4)에 붙인다. 건물 터(둘레 1.5mm)와 네모 구역, 이름표 자리에 닿는 곳은 끊는다(건물 밑으로 지나가지 않게).
    //   폭이 3mm보다 좁게 옮겨지는 길도 3mm로 오린다(가위로 오릴 수 있는 폭). 처음에는 바닥 칸을 길 색으로 칠했으나 7mm 칸 때문에 건물 사이에서 조각조각 끊겨 길로 읽히지 않았다
    const lines = LD.map((g, i) => ({ g, i, ei: eiOf(g), ui: uiOf(g), hasUntil: !!(ERAS && uiOf(g) < ERAS.length - 1), ps: [], pts: g.line.map(([x, z]) => [(x - mx) * K, (z - mz) * K]), hw: Math.max(g.width * K, 3) / 2, c: g.kind === 'grass' && WH && WH.season ? grassColor(WH.season, def.snow) : saek(nearSaek(g.color || (g.kind === 'grass' ? '#3f8f4a' : g.kind === 'water' ? '#2c7fb8' : g.kind === 'road' ? '#8e8a8a' : Q.walk), g.colorName ? { gallae: g.colorName } : { noMetal: true })), inN: 0, onN: 0, n: 0 }));   // 색은 네모 구역과 같은 갈래별 기본색
    // 길 이름은 가장 긴 토막의 가운데에 놓는다. 그곳이 끝 카메라에서 건물에 가리면 긴 토막부터 차례로 가운데·3/10·7/10 지점을 짚어 가리지 않는 첫 곳에 놓고, 없으면 처음 곳에 두고 엔진 경고로 센다
    for (const l of lines) if (l.g.label) { const tw = l.g.label.length * Q.tagSize * 0.95 + 2.4, th = Q.tagSize + 2.4, segs = [];
      for (let k = 0; k < l.pts.length - 1; k++) segs.push({ k, d: Math.hypot(l.pts[k + 1][0] - l.pts[k][0], l.pts[k + 1][1] - l.pts[k][1]) });
      segs.sort((a, b) => b.d - a.d || a.k - b.k); const at = (k, f) => [l.pts[k][0] + (l.pts[k + 1][0] - l.pts[k][0]) * f, l.pts[k][1] + (l.pts[k + 1][1] - l.pts[k][1]) * f];
      const inC = ([x, z]) => Math.abs(x) < W / 2 - 8 && Math.abs(z) < D / 2 - 5, hid = ([x, z]) => hidden(x, z, tw / 2 - 0.6, 1.5, null, th / 2 - 0.6, ERAS ? l : null), first = at(segs[0].k, 0.5);
      if (!inC(first)) continue; let c = first;
      if (hid(first)) { const cs = segs.flatMap((sg) => [0.5, 0.3, 0.7].map((f) => at(sg.k, f))).filter(inC); c = cs.find((q) => !hid(q)) || null;
        if (!c) { c = first; window.__pm.warnings.push(`길 이름표 「${l.g.label}」가 끝 카메라에서 건물에 가리고, 길 위에 가리지 않는 곳이 없습니다. camera.to의 el을 높입니다`); } }
      const tr = groundTag(S, LY, `l${l.i}_tg`, l.g.label, c[0], c[1], { size: Q.tagSize, y: 1.5 });
      lateTag(`l${l.i}_tg`, tr, ERAS && l.ei > 0 ? eraRiseAt[l.ei] + 0.4 : -1, tOut(l.ui)); tagSpans.push({ r: tr, t0: tIn(l.ei), t1: tOut(l.ui) }); }
    // 타거나 흩어지거나 모양 그대로 내려가는 건물(칼집이 없는 상자)의 터에도 바닥 칸을 깐다(상자 벽은 카드 위 0.65mm에 서 있어 그 밑의 칸과 닿지 않는다).
    // 바닥에 표시하는 건물(flat): 그 건물의 윤곽 안을 벽 색 색종이 띠(높이 2.5mm)로 채워 바닥에 붙인다. 세우는 건물의 칼집·붙인 부분·행각·구역·이름표에 닿는 곳은 바닥 칸과 같은 방식으로 비운다.
    //   윤곽 안에서 0.5mm 간격으로 짚어 띠의 끝을 정하므로 돌려 놓인 건물은 띠마다 끝이 조금씩 어긋난다(가위로 오린 띠를 이어 붙인 모양)
    const flats = F0.map((b) => { const R = b.plan ? b.plan.map(([x, z]) => [(x - mx) * K, (z - mz) * K]) : (() => { const r = mm(b); return [[r.x0, r.zN], [r.x1, r.zN], [r.x1, r.zS], [r.x0, r.zS]]; })(); return { b, ei: eiOf(b), ui: uiOf(b), hasUntil: !!(ERAS && uiOf(b) < ERAS.length - 1), ps: [], rings: [R], bb: bboxOf([R]), pad: 0 }; });
    let flatN = 0; const ftags = [], placedFlats = [];
    { for (const f of flats) {
        const keep = ERAS
          ? [...G.filter((g) => coex(f, g)).map((g) => (g.plan ? polyOf(g, 1.0) : [g.x0 - 2.6, g.zN - 2.6, g.x1 + 2.6, g.zS + (g.box ? 2.6 : 9)])),
            ...boardWins.filter((w) => w.t1 > tIn(f.ei) && w.t0 < tOut(f.ui)).flatMap((w) => w.rects),
            ...RW.filter((_, ri) => coex(f, RR[ri])), ...zones.filter((z) => coex(f, z)).map((z) => [z.r.x0, z.r.zN, z.r.x1, z.r.zS]),
            ...clearCoex.filter((q) => coex(f, q.g)).map((q) => q.r), ...placedFlats.filter((pf) => coex(f, pf)).map((pf) => Object.assign({}, pf, { pad: 0.6 }))]
          : [...G.filter((g) => !g.hasUntil && !(g.b.gone && !g.sinks)).map((g) => (g.plan ? polyOf(g, 1.0) : [g.x0 - 2.6, g.zN - 2.6, g.x1 + 2.6, g.zS + (g.box ? 2.6 : 9)])), ...slitRects, ...RW, ...zones.map((z) => [z.r.x0, z.r.zN, z.r.x1, z.r.zS]), ...clear, ...placedFlats.map((pf) => Object.assign({}, pf, { pad: 0.6 }))];
        const c = saek(nearSaek(f.b.wall || '#989698', f.b.wallName ? { gallae: f.b.wallName } : { noMetal: true })), [bx0, bz0, bx1, bz1] = f.bb, rowsN = Math.max(1, Math.round((bz1 - bz0) / 2.5)), ch = (bz1 - bz0) / rowsN; let n = 0;
        const inside = (x, za, zb) => [za + 0.3, (za + zb) / 2, zb - 0.3].every((z) => ringsDist(f.rings, x, z) < -0.3) && Math.abs(x) < W / 2 - 3 && za > -D / 2 + 3 && zb < D / 2 - 3;
        for (let k = 0; k < rowsN; k++) { const za = bz0 + k * ch, zb = za + ch; let run = null;
          for (let x = bx0; x <= bx1 + 0.5; x += 0.5) { const ok = x <= bx1 && inside(x, za, zb) && !hitR(x - 0.25, x + 0.25, za, zb, keep, 0.3);
            if (ok && run === null) run = x; if (!ok && run !== null) { if (x - 0.5 - run > 1.5) { f.ps.push(LY.ground(`f${f.b.id}_${n++}`, run, za + 0.15, x - 0.5, zb - 0.15, c)); flatN++; } run = null; } } }
        placedFlats.push(f);
        f.n = n; if (!f.b.label) continue;
        // 이름표는 띠 바로 위(0.27mm)에 놓는다. 놓는 곳은 둘레 네모의 가운데부터, 그 건물의 윤곽 안을 1mm 간격으로 짚어 가운데에서 가까운 차례로 찾는다:
        //   이름표 네모(글자 수 × 글자 높이 0.95 + 2.4mm)가 윤곽 안이고, 띠를 비운 곳(keep: 세우는 건물과 그 둘레, 행각, 구역, 앞서 놓은 이름표)과 앞모습 종이가 눕는 곳(lie), 다른 바닥 표시 건물의 이름표에 닿지 않는 첫 자리.
        //   윤곽 안에 없으면 가운데에서 60mm 안의 카드를 3mm 간격으로 짚어 다른 바닥 표시 건물 밖의 빈 곳에 두고, 그래도 없으면 가운데에 두고 엔진 경고로 센다
        const nm = f.b.label, tw = nm.length * Q.tagSize * 0.95 + 2.4, th = Q.tagSize + 2.4, cx = (bx0 + bx1) / 2, cz = (bz0 + bz1) / 2;
        const fitF = (c2, own, under) => { const xa = c2.x - tw / 2, xb = c2.x + tw / 2, za = c2.z - th / 2, zb = c2.z + th / 2; if (xa < -W / 2 + 3 || xb > W / 2 - 3 || za < -D / 2 + 3 || zb > D / 2 - 3) return false;
          const pts = [[xa, za], [xb, za], [xb, zb], [xa, zb], [c2.x, c2.z], [c2.x, za], [c2.x, zb], [xa, c2.z], [xb, c2.z]];
          if (own ? !pts.every(([x, z]) => ringsDist(f.rings, x, z) < -0.3) : flats.filter((o) => o !== f && coex(f, o)).some((o) => pts.some(([x, z]) => ringsDist(o.rings, x, z) < 1) || o.rings[0].some(([x, z]) => x > xa - 1 && x < xb + 1 && z > za - 1 && z < zb + 1))) return false;
          if (hitR(xa, xb, za, zb, keep, own ? 0.3 : 1) || [...(under ? [] : lie), ...ftags.filter((ft2) => coex(f, ft2.f)).map((ft2) => ft2.r)].some((r) => xb > r[0] - 1 && xa < r[2] + 1 && zb > r[1] - 1 && za < r[3] + 1)) return false;
          return own || !G.filter((o) => coex(f, o)).some((o) => o.plan && o.plan.world.some((R) => R.some(([x, z]) => x > xa - 1 && x < xb + 1 && z > za - 1 && z < zb + 1))); };
        //   끝 카메라에서 서 있는 건물에 가리는 곳은 가리지 않는 곳이 없을 때만 쓴다
        const inC = [{ x: cx, z: cz, k: -1 }]; for (let x = bx0; x <= bx1; x += 1) for (let z = bz0; z <= bz1; z += 1) inC.push({ x, z, k: Math.hypot(x - cx, z - cz) }); for (const q of inC) if (hidden(q.x, q.z, tw / 2, 0.28, null, th / 2, ERAS ? f : null)) q.k += 1000;
        inC.sort((p, q2) => p.k - q2.k); let at = inC.find((q) => fitF(q, true)) || inC.find((q) => fitF(q, true, true));
        if (!at) { const far = []; for (let dx = -60; dx <= 60; dx += 3) for (let dz = -60; dz <= 60; dz += 3) far.push({ x: cx + dx, z: cz + dz, k: Math.hypot(dx, dz) }); far.sort((p, q2) => p.k - q2.k); at = far.find((q) => fitF(q, false)) || far.find((q) => fitF(q, false, true)); }
        if (!at) { at = { x: cx, z: cz }; window.__pm.warnings.push(`바닥에 표시한 건물 ${f.b.id}의 이름표 「${nm}」를 놓을 빈 곳이 카드에 없습니다(이웃 건물에 가리거나 겹칠 수 있습니다). values의 margin을 늘리거나 label을 줄입니다`); }
        const tr = groundTag(S, LY, `f${f.b.id}_tg`, nm, at.x, at.z, { size: Q.tagSize, y: ERAS ? 0.28 : 0.27 }); clear.push(tr); clearCoex.push({ g: f, r: tr }); ftags.push({ f, r: tr });
        lateTag(`f${f.b.id}_tg`, tr, ERAS && f.ei > 0 ? eraRiseAt[f.ei] + 0.4 : -1, tOut(f.ui)); tagSpans.push({ r: tr, t0: tIn(f.ei), t1: tOut(f.ui) }); } }   // 눕는 곳 밖에 놓을 곳이 없어 누운 종이 밑에 놓인 이름표는 그 종이가 다 일어난 뒤에 놓인다
    let cells = 0; const gcDyn = [], zoneDyn = [];
    const mergeSpans = (sp) => {
      if (!sp.length) return [];
      const s = sp.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), out = [[s[0][0], s[0][1]]];
      for (let i = 1; i < s.length; i++) { const last = out[out.length - 1]; if (s[i][0] <= last[1] + 0.02) last[1] = Math.max(last[1], s[i][1]); else out.push([s[i][0], s[i][1]]); }
      return out;
    };
    if (!ERAS) {
      const blockR = [...G.filter((g) => !g.hasUntil && !g.drum && !(g.b.gone && !g.sinks)).map((g) => (g.plan ? polyOf(g, 0) : [g.x0, g.zN, g.x1, g.zS + (g.box ? 0 : 9)])), ...RW, ...zones.map((z) => [z.r.x0, z.r.zN, z.r.x1, z.r.zS])];
      cells = fill(-W / 2 + 3, W / 2 - 3, -D / 2 + 3, D / 2 - 3, Q.cell, Q.field, walk, 'gc', [...blockR.map((r) => (Array.isArray(r) ? [r[0] - 2.6, r[1] - 2.6, r[2] + 2.6, r[3] + 2.6] : Object.assign({}, r, { pad: 2.6 }))), ...slitRects.map((r) => [r[0] - 0.5, r[1] - 0.5, r[2] + 0.5, r[3] + 0.5]), ...flats.map((f) => Object.assign({}, f, { pad: 0.6 })), ...clear], 0);
    } else {
      const gPolys = G.map((g) => ({ t0: Math.max(0, g.at - 0.02), t1: goneEnd(g), shape: g.plan ? polyOf(g, 2.6) : [g.x0 - 2.6, g.zN - 2.6, g.x1 + 2.6, g.zS + (g.box ? 2.6 : 11.6)] }));
      const rSpans = RW.map((rw, ri) => ({ t0: 0, t1: RR[ri].hasUntil ? RR[ri].goneAt + 1.6 : Infinity, r: [rw[0] - 2.6, rw[1] - 2.6, rw[2] + 2.6, rw[3] + 2.6] }));
      const zSpans = zones.map((z) => ({ z, t0: tIn(z.ei), t1: tOut(z.ui), r: [z.r.x0 - 2.6, z.r.zN - 2.6, z.r.x1 + 2.6, z.r.zS + 2.6] }));
      const fSpans = flats.map((f) => ({ t0: tIn(f.ei), t1: tOut(f.ui), shape: Object.assign({}, f, { pad: 0.6 }) }));
      const hideFor = (xa, xb, za, zb, skipZone = null) => {
        const sp = [];
        for (const w of boardWins) if (hitR(xa, xb, za, zb, w.rects, 0.5)) sp.push([w.t0, w.t1]);
        for (const gp of gPolys) if (hitR(xa, xb, za, zb, [gp.shape], 0)) sp.push([gp.t0, gp.t1]);
        for (const rs of rSpans) if (xb > rs.r[0] && xa < rs.r[2] && zb > rs.r[1] && za < rs.r[3]) sp.push([rs.t0, rs.t1]);
        for (const zs of zSpans) if (zs.z !== skipZone && xb > zs.r[0] && xa < zs.r[2] && zb > zs.r[1] && za < zs.r[3]) sp.push([zs.t0, zs.t1]);
        for (const fs of fSpans) if (polyHit(xa, xb, za, zb, fs.shape, 0)) sp.push([fs.t0, fs.t1]);
        for (const ts of tagSpans) if (xb > ts.r[0] && xa < ts.r[2] && zb > ts.r[1] && za < ts.r[3]) sp.push([ts.t0, ts.t1]);
        return mergeSpans(sp);
      };
      const sigOf = (sp) => sp.map(([a, b]) => `${a.toFixed(2)}:${b === Infinity ? 'I' : b.toFixed(2)}`).join(',');
      const x0 = -W / 2 + 3, x1 = W / 2 - 3, z0 = -D / 2 + 3, z1 = D / 2 - 3, step = Math.min(Q.cell, 3.5);
      for (let z = z0; z < z1 - 0.5; z += Q.cell) {
        const zb = Math.min(z + Q.cell, z1); let run = null, rSp = null, rSig = '';
        for (let x = x0; x <= x1 + 0.01; x += step) {
          const end = x + step > x1 + 0.01, sp = end ? null : hideFor(x, x + step, z, zb), always = !!(sp && sp.length === 1 && sp[0][0] <= 0 && sp[0][1] === Infinity);
          const ok = !end && !always, sg = ok ? sigOf(sp) : '', long = run !== null && x - run >= Q.field, turn = run !== null && ok && sg !== rSig;
          if (ok && run === null) { run = x; rSp = sp; rSig = sg; }
          if ((!ok || long || turn) && run !== null) {
            if (x - run > 2) { const p = LY.ground(`gc${cells++}`, run + 0.4, z + 0.4, x - 0.4, zb - 0.4, walk); if (rSp.length) gcDyn.push({ p, hide: rSp }); }
            run = ok ? x : null; rSp = ok ? sp : null; rSig = ok ? sg : '';
          }
        }
      }
      for (const z of zones) for (const m of z.made) {
        const sp = hideFor(m.r[0], m.r[2], m.r[1], m.r[3], z);
        if (z.hasUntil) sp.push([tOut(z.ui), Infinity]);
        const h = mergeSpans(sp);
        if (h.length) zoneDyn.push({ p: m.p, inFill: z.fillSet.has(m.p), hide: h });
      }
    }
    { const drawnP = [], inDrawn = (q, hw, lRef) => drawnP.some((P) => coex(lRef, P) && [-1, -0.5, 0, 0.5, 1].some((k) => { const x = q.x + q.nx * hw * k, z = q.z + q.nz * hw * k; return x > P.bb[0] - 0.2 && x < P.bb[2] + 0.2 && z > P.bb[1] - 0.2 && z < P.bb[3] + 0.2 && ringsDist([P.R], x, z) < 0.1; }));
      const drawn = [], dSeg = (px, pz, [ax, az], [bx, bz]) => { const vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz || 1e-9, t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / L2)); return Math.hypot(px - ax - t * vx, pz - az - t * vz); };
      // 길은 바닥 칸이 실제로 끝나는 선에서 끝난다(바닥 칸은 가장자리에서 3mm 안쪽부터 3.5mm 간격으로 놓이고 장마다 0.4mm를 떼어, 동쪽 끝이 W/2 − 3보다 안쪽이다. 길이 그보다 더 나가면 카드 밖으로 튀어나온 것처럼 보였다)
      const gStep = Math.min(Q.cell, 3.5), gxE = -W / 2 + 3 + Math.floor((W - 6 + 0.01) / gStep) * gStep - 0.4;
      const inCard = (x, z) => x > -W / 2 + 3.4 && x < gxE && Math.abs(z) < D / 2 - 3.4;
      // 길의 양쪽 가장자리도 카드 안이어야 한다(가운데만 보면 카드 귀퉁이를 비스듬히 지나는 넓은 길의 모서리가 카드 밖으로 나갔다)
      //   양쪽 가장자리가 건물 터에 0.8mm보다 가까워도 놓지 않는다. 가운데에서 폭의 0.7배까지만 보면 비스듬히 스치는 넓은 길의 가장자리가 올라오는 벽 밑에 깔렸다
      const onCard = (q, hw, l) => [-1, 1].every((k) => { const x = q.x + q.nx * hw * k, z = q.z + q.nz * hw * k; return Math.abs(x) < W / 2 - 1 && Math.abs(z) < D / 2 - 1 && !G.some((g) => (ERAS ? coex(l, g) : !g.hasUntil) && near0(g, x, z, g.drum ? g.drum.Ra - g.drum.R + 0.5 : 0.8)); });
      // 길 중심선을 0.5mm 간격으로 짚고(꺾이는 점에서는 두 토막의 가운데 방향), 놓을 수 있는 점이 이어지는 구간마다 다각형 1장으로 오린다. 한 장이어서 꺾이는 곳에서 겹치지 않는다.
      //   높이는 바닥 칸의 윗면(0.25mm)과 작은 종이의 받침(0.5mm) 사이인 0.27mm(색종이 두께 0.2mm). 길 위에 차나 사람을 놓아도 받침과 닿지 않는다
      for (const l of lines) {
        const stop = ERAS
          ? [...flats.filter((f) => coex(l, f)).map((f) => Object.assign({}, f, { pad: 1.0 })),
            ...G.filter((g) => coex(l, g)).map((g) => (g.plan ? polyOf(g, 1.5) : [g.x0 - 1.5, g.zN - 1.5, g.x1 + 1.5, g.zS + (g.box ? 1.5 : 9)])),
            ...boardWins.filter((w) => w.t1 > tIn(l.ei) && w.t0 < tOut(l.ui)).flatMap((w) => w.rects).map((r) => [r[0] - 0.8, r[1] - 0.8, r[2] + 0.8, r[3] + 0.8]),
            ...RW.filter((_, ri) => coex(l, RR[ri])), ...zones.filter((z) => coex(l, z)).map((z) => [z.r.x0, z.r.zN, z.r.x1, z.r.zS]),
            ...clearCoex.filter((q) => coex(l, q.g)).map((q) => q.r)]
          : [...flats.map((f) => Object.assign({}, f, { pad: 1.0 })), ...G.filter((g) => !g.hasUntil).map((g) => (g.drum ? polyOf(g, g.drum.Ra - g.drum.R + 0.5) : g.plan ? polyOf(g, 1.5) : [g.x0 - 1.5, g.zN - 1.5, g.x1 + 1.5, g.zS + (g.box ? 1.5 : 9)])), ...slitRects.map((r) => [r[0] - 0.8, r[1] - 0.8, r[2] + 0.8, r[3] + 0.8]), ...RW, ...zones.map((z) => [z.r.x0, z.r.zN, z.r.x1, z.r.zS]), ...clear];
        const free = (x, z, h) => inCard(x, z) && !stop.some((r) => (Array.isArray(r) ? x > r[0] - h && x < r[2] + h && z > r[1] - h && z < r[3] + h : ringsDist(r.rings, x, z) < h + r.pad)) && !drawn.some((d) => coex(l, d) && dSeg(x, z, d.a, d.b) < d.hw + h + 0.3);
        const mine = [], mineP = [], S2 = [];
        for (let k = 0; k < l.pts.length - 1; k++) { const [ax, az] = l.pts[k], [bx, bz] = l.pts[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.01) continue;
          const ux = (bx - ax) / len, uz = (bz - az) / len, cnt = Math.max(1, Math.ceil(len / 0.5));
          for (let j = (k === 0 ? 0 : 1); j <= cnt; j++) { const t = len * j / cnt; let nx = -uz, nz = ux;
            if (j === cnt && k < l.pts.length - 2) { const [cx, cz] = l.pts[k + 2], L2 = Math.hypot(cx - bx, cz - bz) || 1, mx2 = -(cz - bz) / L2, mz2 = (cx - bx) / L2, sx = nx + mx2, sz = nz + mz2, sl = Math.hypot(sx, sz) || 1, cs = Math.max(0.5, (sx * nx + sz * nz) / sl); nx = sx / sl / cs; nz = sz / sl / cs; }
            S2.push({ x: ax + ux * t, z: az + uz * t, nx, nz }); } }
        const ok = S2.map((q) => { const f = free(q.x, q.z, l.hw * 0.7) && onCard(q, l.hw, l) && !inDrawn(q, l.hw, l); if (inCard(q.x, q.z)) { l.inN++; if (f) l.onN++; } return f; });
        let i = 0; while (i < S2.length) { if (!ok[i]) { i++; continue; } let j = i; while (j + 1 < S2.length && ok[j + 1]) j++;
          const run = S2.slice(i, j + 1), rl = run.slice(1).reduce((a, q, m) => a + Math.hypot(q.x - run[m].x, q.z - run[m].z), 0);
          if (run.length >= 2 && rl >= 2) { const R = [...run.map((q) => [q.x + q.nx * l.hw, q.z + q.nz * l.hw]), ...run.slice().reverse().map((q) => [q.x - q.nx * l.hw, q.z - q.nz * l.hw])], bb = bboxOf([R]);
            const p = LY.groundPoly(`l${l.i}_${l.n}`, R, l.c, { y: 0.27 }); l.ps.push({ p, bb }); mineP.push({ R, bb, ei: l.ei, ui: l.ui });
            roadCells++; l.n++; for (let m = 0; m < run.length - 1; m++) mine.push({ a: [run[m].x, run[m].z], b: [run[m + 1].x, run[m + 1].z], hw: l.hw, ei: l.ei, ui: l.ui }); }
          i = j + 1; }
        drawn.push(...mine); drawnP.push(...mineP); } }
    // 길마다: 카드 안을 지나는 길이 가운데 띠가 놓인 비율(건물 터, 구역, 앞서 놓은 길에 닿아 끊긴 곳은 빠진다)
    const roadEach = lines.map((l) => ({ 길: l.i, 폭_m: l.g.width, 띠: l.n, 카드_안_길이_가운데_놓인_비율: l.inN ? +(l.onN / l.inN).toFixed(2) : 0 }));
    const propDyn = [], blooms = [], flowers = []; let tiny = 0;
    // 길에 칠한 선(mark): 차선과 횡단보도. 길 띠(윗면 0.47mm)와 작은 종이의 받침(0.5mm) 사이에 얇게 놓는다. 횡단보도는 길을 가로지르는 넓은 선을 dash로 끊어 적는다. 건물 터와 카드 밖에는 놓지 않는다
    MK.forEach((m, i) => { const pts = m.line.map(([x, z]) => [(x - mx) * K, (z - mz) * K]), hw = Math.max(0.12, m.width * K / 2), [on, off] = m.dash ? m.dash.map((v) => v * K) : [Infinity, 0], c = saek(nearSaek(m.color || '#ffffff', { noMetal: true })), ps = [], ei = eiOf(m), ui = uiOf(m), me = { ei, ui };
      for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L2 = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L2, uz = (bz - az) / L2;
        for (let u = 0; u < L2 - 0.1; u += Math.min(on, L2) + off) { const e = Math.min(L2, u + on), R = [[u, -hw], [e, -hw], [e, hw], [u, hw]].map(([a, b]) => [ax + ux * a - uz * b, az + uz * a + ux * b]), md = [(R[0][0] + R[2][0]) / 2, (R[0][1] + R[2][1]) / 2];
          if (R.some(([x, z]) => Math.abs(x) > W / 2 - 3 || Math.abs(z) > D / 2 - 3) || G.some((g) => coex(me, g) && [...R, md].some(([x, z]) => near0(g, x, z, 1)))) continue;
          let Q2 = R.map(([x, z]) => [x, -z]); if (pArea(Q2) < 0) Q2 = Q2.reverse(); ps.push(S.piece({ name: `mk${i}_${ps.length}`, pts: Q2, t: 0.015, color: c, back: saek(19), side: c, step: 1 }).set(flat(0, 0.478, 0))); } }
      if (ERAS && (ei > 0 || ui < ERAS.length - 1)) propDyn.push({ t0: tIn(ei), t1: tOut(ui), ps }); });
    propList.forEach((pr) => { const { p, i, x, z } = pr, s0 = PH ? REAL[p.kind][0] * K / REAL[p.kind][1] : 1, m5 = p.kind === 'plane' ? 15.5 * s0 * (p.size || 1) : PH ? Math.max(1.8, 5 * Math.min(1, s0 * (p.size || 1))) : 5, hit = G.find((g) => coex(pr, g) && (g.plan ? ringsDist(g.plan.world, x, z) < m5 : x > g.x0 - m5 && x < g.x1 + m5 && z > g.zN - 0.8 * m5 && z < g.zS + (g.box ? 0.8 * m5 : 10)));
      const fh = flats.find((f) => coex(pr, f) && ringsDist(f.rings, x, z) < 2); if (fh) fail(`작은 종이(${p.kind}, x ${p.x}, z ${p.z})가 바닥에 표시한 건물 ${fh.b.id}에 닿습니다. 그 건물 밖으로 2mm 넘게 떼어 놓습니다`);
      if (hit) fail(`작은 종이(${p.kind}, x ${p.x}, z ${p.z})가 건물 ${hit.id}에 닿습니다. 카드에서 건물 옆으로 ${m5.toFixed(1)}mm, 앞으로 ${hit.box ? (0.8 * m5).toFixed(1) : 10}mm 넘게 떼어 놓습니다`);
      // 작은 종이는 알아보게 키운 크기가 기본이다. 사진과 같은 화면에서는 카메라가 길 위에 있어 그 크기가 건물만큼 크게 보이므로 실제 크기(REAL, m)로 줄인다. size는 그 배수다
      if (PH && s0 * (p.size || 1) < 0.3) tiny++;
      if (p.kind === 'snowman' && WH && !def.snow) return;   // 눈사람은 눈이 올 때만 세운다
      const sz = s0 * (p.size || 1), pc = p.color ? saek(nearSaek(p.color, { noMetal: true })) : null, season = WH && WH.season, so = { UY, FY, blooms, flowers }, b0 = blooms.length, f0 = flowers.length;
      if (p.kind === 'flower') flowerProp(S, LY, `pr${i}`, x, z, sz, season, pc, so); else if (p.kind === 'lamp') lampProp(LY, `pr${i}`, x, z, sz, !!WH && ['evening', 'night'].includes(WH.time), so);
      else if (p.kind === 'tree' && season && season !== 'winter' && !def.snow) seasonTree(S, LY, `pr${i}`, x, z, sz, season, so);   // 잎이 지는 나무의 색은 계절이 정한다(적은 color보다 먼저다)
      else prop(LY, `pr${i}`, p.kind === 'tree' && season === 'winter' ? 'baretree' : p.kind, x, z, p.kind === 'tree' && season === 'winter' ? null : pc, p.kind === 'tree' && season === 'winter' ? sz * 0.85 : sz, !!def.snow, { view: p.view, text: p.text });
      if (p.kind === 'person' && WH && WH.weather === 'rain') umbrella(LY, `pr${i}`, x, z, sz, so);
      for (const q of [...blooms.slice(b0), ...flowers.slice(f0)]) { if (ERAS && pr.ei > 0) q.t0 = tIn(pr.ei) + 0.5; if (ERAS && (pr.ei > 0 || pr.ui < ERAS.length - 1)) q.win = [tIn(pr.ei), tOut(pr.ui)]; }
      if (p.turn && !PH) { const TM = (a, b) => new THREE.Matrix4().makeTranslation(a, 0, b), M = TM(x, z).multiply(new THREE.Matrix4().makeRotationY(rad(p.turn))).multiply(TM(-x, -z)); for (const q of S.pieces) if (q.name === `pr${i}` || q.name.startsWith(`pr${i}_`)) q.mesh.matrix.premultiply(M); }
      // 사진과 같은 화면에서는 작은 종이를 카메라 쪽으로 돌려 세운다. 가까운 종이를 비스듬히 보면 띄워 붙인 색종이가 흰 종이에서 벗어나 보인다
      if (PH) { const cx = (PH.x - mx) * K, cz = (PH.z - mz) * K, TM = (a, b) => new THREE.Matrix4().makeTranslation(a, 0, b), M = TM(x, z).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(cx - x, cz - z))).multiply(TM(-x, -z)); for (const q of S.pieces) if (q.name === `pr${i}` || q.name.startsWith(`pr${i}_`)) { if (q.name === `pr${i}_ft`) q.mesh.matrix.premultiply(TM(x, z).multiply(new THREE.Matrix4().makeScale(Math.min(1, s0), 1, Math.min(1, s0))).multiply(TM(-x, -z))); q.mesh.matrix.premultiply(M); } }
      if (ERAS && (pr.ei > 0 || pr.ui < ERAS.length - 1)) propDyn.push({ t0: tIn(pr.ei), t1: tOut(pr.ui), ps: S.pieces.filter((q) => q.name === `pr${i}` || q.name.startsWith(`pr${i}_`)) }); });
    // 하늘 종이와 내리는 눈(winter.js)
    // 사진과 같은 화면의 하늘에 건물의 그림자가 지면 먼 곳에 다른 건물이 있는 것처럼 보인다. 그래서 하늘 종이는 그림자를 받지 않게 한다
    const n0 = S.pieces.length; if (WH) seasonSky(S, LY, { W, D, H: skyT, w: skyW || undefined, season: WH.season, time: WH.time, weather: WH.weather }); else if (def.sky) addSky(S, LY, { W, D, H: skyT, w: skyW || undefined, color: saek(nearSaek(def.sky.color || '#80cff0', { noMetal: true })), snow: !!def.snow });
    if (PH) for (const p of S.pieces.slice(n0)) if (p.name.startsWith('sky')) p.mesh.receiveShadow = false;
    // 떨어지는 것: 눈, 비, 봄 꽃잎, 가을 잎. 바닥에 흩어 놓는 것: 봄 작은 꽃, 가을 떨어진 잎, 비 물웅덩이
    const falls = []; if (def.snow) falls.push(makeSnowfall(S, { W, D, H: skyH, n: Math.round(W * D * Q.snowFlakes) }));
    if (WH && WH.weather === 'rain') falls.push(makeRain(S, { W, D, H: skyH, n: Math.min(800, Math.round(W * D * Q.rainDrops)) })); else if (WH && !def.snow && (WH.season === 'spring' || WH.season === 'autumn')) falls.push(makeDrift(S, { W, D, H: skyH, n: Math.min(220, Math.round(W * D * Q.driftLeaves)), kind: WH.season === 'spring' ? 'petal' : 'leaf' }));
    const strewn = (() => { if (!WH) return null; const n1 = S.pieces.length, inZ = (z, x, y, r) => x > z.r.x0 - r && x < z.r.x1 + r && y > z.r.zN - r && y < z.r.zS + r;
      const free = (x, z, r, self) => Math.abs(x) < W / 2 - 4 - r && Math.abs(z) < D / 2 - 5 - r && !G.some((g) => (g.box ? near0(g, x, z, r + 2.4 + (g.drum ? g.drum.Ra - g.drum.R : 0)) : x > g.x0 - r - 1 && x < g.x1 + r + 1 && z > g.zN - r - 1 && z < g.zS + r + 10)) && !RW.some((q) => x > q[0] - r - 9 && x < q[2] + r + 9 && z > q[1] - r - 1 && z < q[3] + r + 1)
        && !propList.some((q) => Math.abs(x - q.x) < r + 3.2 && z > q.z - r - 1.5 && z < q.z + r + 4.6) && !tagSpans.some((q) => x > q.r[0] - r && x < q.r[2] + r && z > q.r[1] - r && z < q.r[3] + r) && !lines.some((l) => l.pts.some((a, k) => k + 1 < l.pts.length && segDist(x, z, a, l.pts[k + 1]) < l.hw + r + 0.4)) && !flats.some((f) => ringsDist(f.rings, x, z) < r + 0.6) && !zones.some((q) => q !== self && inZ(q, x, z, r + 0.3));
      const all = zones.map((z, i) => ({ z, kind: Z0[i].kind, i, x0: Math.max(z.r.x0, -W / 2), x1: Math.min(z.r.x1, W / 2), z0: Math.max(z.r.zN, -D / 2), z1: Math.min(z.r.zS, D / 2) })).filter((q) => !(q.z.ei > 0 || q.z.hasUntil)); all.push({ z: null, kind: 'walk', i: 'w', x0: -W / 2, x1: W / 2, z0: -D / 2, z1: D / 2 });
      let n = {}; for (const q of all) { const m = scatter(S, { zones: [q], season: WH.season, weather: WH.weather, free: (x, z, r) => free(x, z, r, q.z), blooms }); for (const k of Object.keys(m)) n[k] = (n[k] || 0) + m[k]; } return { n, ps: S.pieces.slice(n1).filter((p) => !/^sc_flower/.test(p.name)) }; })();
    if (tiny) window.__pm.warnings.push(`작은 종이 ${tiny}개가 2mm보다 작아 알아보기 어렵습니다. 사진과 같은 화면에서는 scale을 키웁니다`);
    // ④ 나타나는 차례. 바뀌는 컷이 아니면 모든 건물이 나타난다. 바뀌는 컷이면 그 터에 서는 건물(after)만 앞 건물이 없어진 뒤에 나타나고, 나머지는 처음부터 서 있다
    for (const g of G) (g.box ? Bx[g.k].place() : Px[g.k].set(90));
    // ⑥ 건물이 나타나는 컷에서는 바닥 구역의 색종이가 조각으로 채우기로 놓인다(구역마다 0.15초씩 늦게 시작). 바뀌는 컷에서는 바닥도 처음부터 있다
    if (!change) zoneP.forEach((zp, i) => A.fill(zp.ps, { at: ERAS && zp.ei > 0 ? eraRiseAt[zp.ei] + 0.1 : 0.1 + 0.15 * i, span: Q.fillSpan * Q.pace }));
    if (strewn && !change && strewn.ps.length) A.fill(strewn.ps, { at: 0.1 + (0.15 * zoneP.length + Q.fillSpan) * Q.pace, span: 0.9 * Q.pace });   // 떨어진 잎과 물웅덩이는 바닥이 다 깔린 뒤에 놓인다
    for (const d of drumCaps) if (d.ap.length) A.fill(d.ap, { at: d.g.at + DUR.rise + 0.1, span: 0.9 * Q.pace });   // 둥근 건물이 다 올라와 구멍이 메워진 뒤에 둘레 고리가 놓인다
    if (ERAS) {
      for (const f of flats) if (f.ei > 0 && f.ps.length) A.fill(f.ps, { at: eraRiseAt[f.ei], span: 0.8 * Q.pace });
      for (const l of lines) if (l.ei > 0 && l.ps.length) A.fill(l.ps.map((q) => q.p), { at: eraRiseAt[l.ei], span: 0.7 * Q.pace });
    }
    // 같은 높이 갈래 안에서는 처음 카메라(from)가 보는 곳에 가까운 건물부터 올라와 색이 붙는다.
    //   차례(g.at)는 cut 앞부분에서 정했다(카메라가 머무는 시간을 같은 차례에서 셈한다)
    ps.forEach((g) => A.paper(Px[g.k], g.k, { at: g.at, motion: g.kind, hide: !!ERAS }));
    bs.forEach((g) => A.box(Bx[g.k], { at: g.at, motion: g.kind, hide: !!ERAS || !!PH || !!g.drum }));   // 사진과 같은 화면은 낮은 곳에서 봐, 올라오기 전에 카드 위에 얹혀 있는 지붕이 보인다. 그때까지 감춘다
    for (const g of G.filter((x) => change && x.b.after !== undefined)) { if (g.box) A.box(Bx[g.k], { at: g.at, motion: g.kind, hide: true }); else A.paper(Px[g.k], g.k, { at: g.at, motion: g.kind, hide: true }); }
    A.capture();
    // 색이 다 붙는 때가 컷 끝을 넘으면 마지막 프레임에 덜 붙은 조각이 남는다. 엔진 경고로 센다
    window.__pm.warnings.push(...early);
    { const th = A.through(); if (th.length) window.__pm.warnings.push(`붙는 동안 벽을 뚫고 나오는 색종이가 ${th.length}장 있습니다(${th.slice(0, 3).join(', ')}). 색종이는 벽의 바깥쪽에서 와서 붙어야 합니다`); }
    { const e = A.end(); if (e > def.seconds - 0.05) window.__pm.warnings.push(`색이 다 붙는 때(${e.toFixed(2)}초)가 컷 길이(${def.seconds}초)를 넘습니다. 마지막 프레임에 덜 붙은 색종이가 남습니다`); }
    if (ERAS) A.update(def.seconds + 10);
    // 이름표가 나타나는 때 — 그 건물의 색이 다 붙기 0.6초 전부터(세우는 이름표는 0.8초 동안 일어나고, 바닥 이름표는 4mm 위에서 0.3초 동안 놓인다). 처음부터 서 있는 건물의 이름표는 처음부터 있다
    const tagT = (g) => (g.appears ? A.endOf(g.box ? Bx[g.k] : Px[g.k]) - 0.6 : -1);
    const laid = G.filter((g) => tagOf[g.k] && tagOf[g.k].kind === 'ground').map((g) => ({ at: Math.max(tagT(g), tagOf[g.k].late ?? -1), untilAt: Infinity, ps: tagPieces(g).map((p) => ({ p, base: p.mesh.matrix.clone() })) }));
    for (const L of lateTags) laid.push({ at: L.at, untilAt: L.untilAt ?? Infinity, ps: S.pieces.filter((p) => p.name === L.tk || p.name.startsWith(L.tk + '_')).map((p) => ({ p, base: p.mesh.matrix.clone() })) });
    const lift = (y) => new S.THREE.Matrix4().makeTranslation(0, y, 0);
    // 꽃은 첫 건물에 색이 붙기 시작할 때부터 카메라에 가까운 것부터 차례로 핀다. 컷이 끝나기 전에 다 피게 간격을 줄인다
    const bloom = (() => { if (!blooms.length && !flowers.length) return null; const f = [...ps, ...bs][0], t0b = change || !f ? 0.6 : f.at + (f.box ? DUR.rise : DUR.stand) + 0.4, mk = (span) => makeBlooms(blooms, flowers, { t0: t0b, span, pace: Q.pace, from: [ft[0], ft[2]] }); let b = mk(1.6 * Q.pace); if (b.end > def.seconds - 0.3) b = mk(Math.max(0, 1.6 * Q.pace - (b.end - def.seconds + 0.3))); if (b.end > def.seconds) window.__pm.warnings.push(`꽃이 다 피는 때(${b.end.toFixed(1)}초)가 컷 길이(${def.seconds}초)를 넘습니다. seconds를 늘립니다`); return b; })();
    // ⑦ 없어지는 건물: 방식은 howOf가 정한다(장면 파일이 고른 것이 먼저다). 고르지 않으면 불탄 건물은 타서 없어지기. 그 터에 다음 건물이 서면 모양과 색 그대로 카드 속으로 내려가기(칼집은 다음 건물이 쓰므로 내지 않는다). 그 밖은 붙인 색종이 떼기 → 칼집으로 내려보내기. 없어지는 건물은 ①에서 모두 접은 상자가 된다
    // 없어지는 건물은 처음부터 서 있는 건물이다(나타나는 움직임이 없다. eras에서는 앞 시기에 나타난 뒤 다음 시기 시작에 없어진다). 프레임마다 그 시각의 모습으로 다시 놓는다(어느 프레임을 먼저 찍어도 같은 그림이 되게)
    // 없어지는 건물의 이름표(바닥, 세우는 것)도 함께 없어진다(참고 문서 「화면 규칙」의 「이름표」).
    const gone = G.filter((g) => g.b.gone || g.hasUntil).map((g) => {
      const at = g.hasUntil ? g.goneAt : g.b.gone.at;
      const mine = S.pieces.filter((p) => p.name === g.k || p.name.startsWith(g.k + '_')), tp = tagPieces(g);
      if (g.how === '타기') { const F = LY.burn([...mine, ...tp], {}); return { g, at, how: '타서 없어지기', pre: () => F.set(0), set: (t) => F.set(smooth(seg(t, at, at + 2.2))) }; }
      if (g.how === '흩어지기') { const F = flock([...mine, ...tp]); return { g, at, how: '흩어져 없어지기', pre: () => F.rest(), set: (t) => F.scatter(smooth(seg(t, at, at + 1.6))) }; }
      // 내려가기: 같은 때에 없어지는 건물이 여럿이면 처음 카메라가 보는 곳에서 먼 건물부터 0.4초 안에서 조금씩 늦게 내려간다
      if (g.how === '내려가기') { const F = flock([...mine, ...tp]), same = G.filter((o) => o.how === '내려가기' && (o.hasUntil ? o.goneAt : o.b.gone && o.b.gone.at) === at).sort((a, b) => near(b) - near(a)), d0 = same.length > 1 ? 0.4 * same.indexOf(g) / (same.length - 1) : 0;
        return { g, at, how: '모양과 색 그대로 카드 속으로 내려가기', pre: () => F.rest(), set: (t) => F.sink(smooth(seg(t, at + d0, at + d0 + 1.15))) }; }
      if (g.box) { const faces = Bx[g.k].faces ? Bx[g.k].faces() : ['front', 'top', 'east', 'west', 'rear'].map((f) => Bx[g.k][f]), loose = Bx[g.k].pieces().filter((p) => !faces.includes(p)), TF = flock(tp), roofed = g.roof !== 'flat' || !!ERAS;   // 떼어지는 동안의 색종이는 서로 지나가므로 겹침 검사에서 뺀다
        // 지붕을 얹은 상자는 윗면 떼어 올리기로 지붕을 먼저 들어 올린 뒤 벽을 내려보낸다(참고 문서 「장치」의 「접은 상자를 없애는 움직임」)
        return { g, at, how: roofed ? '붙인 색종이 떼기 → 윗면 떼어 올리기 → 카드의 칼집으로 내려보내기' : '붙인 색종이 떼기 → 카드의 칼집으로 내려보내기',
          pre: () => { Bx[g.k].pose({ peel: 0 }); TF.rest(); },
          set: (t) => { const pe = smooth(seg(t, at, at + 1.2)), snk = smooth(seg(t, at + (roofed ? 1.5 : 1.0), at + (roofed ? 2.7 : 2.2)));
            Bx[g.k].pose(roofed ? { peel: pe, t: smooth(seg(t, at + 1.0, at + 2.0)), sink: snk } : { peel: pe, sink: snk }); if (pe > 0 && pe < 1) for (const p of loose) p.nocheck = true;
            if (ERAS && snk >= 1) for (const p of faces) { p.mesh.visible = false; p.nocheck = true; }
            TF.drop(1 - pe); } }; }
      fail(`건물 ${g.id}: 없어지는 건물이 접은 상자가 아닙니다. 앞모습 종이를 눕혀 없애는 길은 엔진에 아직 없습니다`); });
    const rowGone = RR.filter((r) => r.hasUntil).map((r) => { const k = `r${r.id}`, at = r.goneAt, F = flock(S.pieces.filter((p) => p.name === k || p.name.startsWith(k + '_')));
      if (r.how === '타기') { const Bn = LY.burn(F.pieces, {}); return { r, at, how: '타서 없어지기', pre: () => Bn.set(0), set: (t) => Bn.set(smooth(seg(t, at, at + 2.2))) }; }
      return r.how === '흩어지기' ? { r, at, how: '흩어져 없어지기', pre: () => F.rest(), set: (t) => F.scatter(smooth(seg(t, at, at + 1.6))) } : { r, at, how: '모양과 색 그대로 카드 속으로 내려가기', pre: () => F.rest(), set: (t) => F.sink(smooth(seg(t, at, at + 1.5))) }; });
    const st = A.stats(), count = (k) => G.filter((g) => g.kind === k).length;
    Object.assign(mod.notes, Object.assign(ERAS ? { 시기: eraSchedule } : {}, { 바닥에_표시한_건물: flats.map((f) => `${f.b.id}: 띠 ${f.n}장`), 건물: G.length, 나타나는_건물: G.filter((g) => g.appears).length, 처음부터_서_있는_건물: G.filter((g) => !g.appears).length, 행각과_담장: R0.length, 접은_상자: boxes.length, 앞모습_종이: papers.length, 색종이가_붙는_시각을_정한_건물: st.colored, 붙는_조각: st.acts, 조각으로_채우는_바닥_색종이: st.fills, 붙이는_동작: { '놓였다가 눌려 붙기': count('press'), '창 조각 덧붙이기': count('windows'), '아래부터 쌓아 붙이기': count('stack'), ...(count('around') ? { '둘레를 따라 붙이기': count('around') } : {}) },
      둥근_건물: drumN, 평면_건물: { 수: PG.length, 돌린_건물: PG.filter((g) => g.plan.deg !== 0).length, 네모_부분이_둘_이상인_건물: PG.filter((g) => g.plan.parts.length > 1).length, 네모_부분: PG.reduce((s2, g) => s2 + g.plan.parts.length, 0),
        만든_면적이_평면_면적의_90퍼센트보다_작은_건물: PG.filter((g) => g.plan.madeArea < 0.9 * g.plan.dataArea).map((g) => `${g.id}: ${(g.plan.madeArea / g.plan.dataArea).toFixed(2)}`), 이웃과_떼느라_옮긴_변: movedN, 가장_많이_옮긴_거리_mm: +movedMax.toFixed(2),
        벽: planCount.walls, 이웃보다_높아_위쪽에만_붙인_벽: planCount.upperWalls, 색종이를_붙이지_않은_벽: planCount.bareWalls, 지붕을_얹는_건물: planCount.roofed, 비탈_대신_평평한_색종이로_덮은_지붕_부분: planCount.flatStrips, 비탈이_하나도_없는_지붕_건물: planCount.roofedNoSlope,
        자료_area의_85퍼센트보다_작은_건물: PG.filter((g) => g.b.area && g.plan.madeArea / (K * K) < 0.85 * g.b.area).map((g) => `${g.id}: 만든 ${(g.plan.madeArea / (K * K)).toFixed(0)}㎡(네모로 나눈 직후 ${(g.plan.decArea / (K * K)).toFixed(0)}㎡), 평면 ${(g.plan.dataArea / (K * K)).toFixed(0)}㎡, area ${g.b.area}㎡`) },
      이름표: tags, 색을_자료에서_받지_못한_건물: plainN, 벽과_창이_같은_번호여서_창_번호를_바꾼_건물: sameN, 바닥_칸: cells + zoneN, 간판: signN, 이름을_가린_간판: hidN, 하늘_종이: def.sky ? `높이 ${skyT.toFixed(0)}mm` : '', 화면: PH ? `사진과 같은 화면${phWide ? ' → 카드 전체 화면' : ''}` : '', 내리는_눈: def.snow ? falls[0].n : 0, 때: WH ? { 정한_것: whenText(WH), 시계: WH.clock || '', 떨어지는_종이: falls.reduce((a, f) => a + f.n, 0), 바닥에_흩은_종이: strewn ? strewn.n : {}, 피는_꽃: bloom ? bloom.n : 0, 꽃이_다_피는_초: bloom ? +bloom.end.toFixed(2) : 0, 불이_켜진_건물: G.filter((g) => g.C.lit).length } : null, 자료에서_빼고_그리지_않은_건물: (def.left_out || []).map((o) => `${o.id}: ${o.why}`), 자료_바닥_면적의_85퍼센트보다_작게_놓인_건물: G.filter((g) => g.b.area && (g.plan ? g.plan.madeArea / (K * K) : (g.b.x1 - g.b.x0) * (g.b.zS - g.b.zN)) < 0.85 * g.b.area).length + flats.filter((f) => f.b.area && Math.abs(pArea(f.rings[0])) / (K * K) < 0.85 * f.b.area).length, 길: { 길마다: roadEach, 그린_길: LD.length, 폭이_좁아_거른_길: L0.length - LD.length, 기준_폭_m: Q.roadMin, 길_띠: roadCells }, 없어지는_건물: [...gone.map((x) => `${x.g.id}: ${x.how}`), ...rowGone.map((x) => `행각·담장 ${x.r.id}: ${x.how}`)], 색종이가_붙는_구간: A.span(), 색이_다_붙는_초: +A.end().toFixed(2), 색이_다_붙는_프레임: Math.min(N - 1, Math.ceil((+A.end().toFixed(2)) * FPS) + 1),
      표: G.map((g) => [g.id, g.b.name || '', g.box ? '접은 상자' : '앞모습 종이', g.why, g.roof, { press: '놓였다가 눌려 붙기', windows: '창 조각 덧붙이기', stack: '아래부터 쌓아 붙이기', around: '둘레를 따라 붙이기' }[g.kind]]) }));
    const goneK = new Set(gone.map((x) => x.g.k));
    return (t) => {
      let aw = null;
      if (ERAS) {
        aw = boardWins.find((w) => t >= w.t0 && t < w.t1) || null;
        for (const p of S.boardPieces) { p.mesh.visible = !aw; p.nocheck = !!aw; }
        for (const w of boardWins) { const onW = w === aw; for (const p of w.ps) { p.mesh.visible = onW; p.nocheck = !onW; } }
        for (const x of gone) if (t <= x.at) x.pre();
        for (const x of rowGone) if (t <= x.at) x.pre();
      }
      const on = A.update(t);
      for (const d of drumCaps) { const h = d.open.some(([a, b]) => t >= a && t < b); d.cap.mesh.visible = !h; d.cap.nocheck = h; }
      for (const d of drumFloor) for (const p of d.ps) { p.mesh.visible = t >= d.at; p.nocheck = t < d.at; }
      // 옥상 간판은 건물이 반쯤 올라온 뒤 지붕에서 솟는다. 건물과 함께 두면 건물이 칼집 속에 있는 동안 간판만 카드 위에 서 있다
      // 둥근 지붕은 높이가 커서, 다른 지붕처럼 카드 위에 얹힌 채 시작하면 지붕이 먼저 나타난다. 카드 밑에서 올라와 벽과 이어지게 한다
      for (const r of vaults) { const b = r.g.at + 0.7 * DUR.rise; if (t < r.g.at || t >= b) continue; const u = smooth(seg(t, r.g.at, b)); for (const p of r.ps) { p.nocheck = true; p.mesh.matrix.premultiply(new THREE.Matrix4().makeTranslation(0, -(1 - u) * r.h, 0)); } }
      for (const r of roofSigns) { const a = r.g.at + 0.45 * DUR.rise, b = r.g.at + DUR.rise + 0.1; if (t >= b) continue; const u = smooth(seg(t, a, b)); r.P.mesh.visible = u > 0; r.P.nocheck = true; if (u > 0) r.P.mesh.matrix.premultiply(new THREE.Matrix4().makeTranslation(0, -(1 - u) * r.h, 0)); }
      if (ERAS) {
        for (const q of gcDyn) { const h = q.hide.some(([a, b]) => t >= a && t < b); q.p.mesh.visible = !h; q.p.nocheck = h; }
        for (const q of zoneDyn) { const h = q.hide.some(([a, b]) => t >= a && t < b); if (!q.inFill) { q.p.mesh.visible = !h; q.p.nocheck = h; } else if (h) { q.p.mesh.visible = false; q.p.nocheck = true; } }
        for (const f of flats) if (f.hasUntil) { const h = t >= tOut(f.ui); if (f.ei === 0) { for (const p of f.ps) { p.mesh.visible = !h; p.nocheck = h; } } else if (h) { for (const p of f.ps) { p.mesh.visible = false; p.nocheck = true; } } }
        for (const l of lines) for (const q of l.ps) {
          const h = t >= tOut(l.ui) || !!(aw && hitR(q.bb[0], q.bb[2], q.bb[1], q.bb[3], aw.rects, 0.8));
          if (l.ei === 0) { q.p.mesh.visible = !h; q.p.nocheck = h; } else if (h) { q.p.mesh.visible = false; q.p.nocheck = true; }
        }
        for (const pr of propDyn) { const onP = t >= pr.t0 && t < pr.t1; for (const p of pr.ps) { p.mesh.visible = onP; p.nocheck = !onP; } }
      }
      for (const s of standing) if (!goneK.has(s.g.k) || (ERAS && t <= s.g.goneAt)) { s.T.set(90 * smooth(seg(t, tagT(s.g), tagT(s.g) + 0.8)));
        // 앞 건물이 없어진 뒤 그 터에 서는 건물의 세우는 이름표는 그 건물이 나타나기 전까지 감춘다(앞 건물이 서 있는 동안 그 앞에 누워 있으면 앞 건물의 이름표와 겹쳤다 — 시험 장면 t_cut_after_box_lo)
        if ((change && s.g.b.after !== undefined) || ERAS) { const h = t < s.g.at; for (const p of tagPieces(s.g)) { p.mesh.visible = !h; p.nocheck = h; } } }
      for (const L of laid) {
        if (t >= L.untilAt) { for (const q of L.ps) { q.p.mesh.visible = false; q.p.nocheck = true; } continue; }
        const u = seg(t, L.at, L.at + 0.3); for (const q of L.ps) { q.p.mesh.visible = u > 0; q.p.nocheck = u < 1; q.p.mesh.matrix.copy(u > 0 && u < 1 ? lift(4 * (1 - smooth(u))).multiply(q.base) : q.base); } }
      for (const x of gone) if (!ERAS || t > x.at) x.set(t);
      for (const x of rowGone) if (t > x.at) x.set(t);
      if (bloom) bloom.update(t);
      for (const f of falls) f.update(t);
      return { appear: on }; };
  };
  return mod;
}
