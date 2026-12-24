// photo_street.js — 거리 사진을 보고 만든 장면. 길 건너에서 본 화면에서 카드 전체 화면으로 물러난다. 실제 이름은 모두 가렸다(hideNames)
// 만든 법: python scripts/from_photo.py 에 찍은 곳과 방향을 주어 건물 윤곽과 길을 받고, 거리 사진을 보고 층수, 색, 창의 짜임, 간판, 나무를 적었다
//   사진은 공개할 수 있는 것이 아니어서 저장소에 넣지 않았고, 찍은 곳도 적지 않았다
// 본 방향이 북쪽(-z)이 되게 돌려 적었다. 찍은 곳이 (0, 0)이고 x는 오른쪽, z는 찍은 사람 쪽(m)
// 높이: 지도에 높이가 있는 것은 뒤쪽 건물 1채뿐이다. 나머지는 사진에서 센 층수에 3.3m를 곱한 추정이다. 윤곽은 지도의 것을 네모에 가깝게 고쳤다
// 이름 가리기: hideNames를 true로 적어 간판이 네모 색종이가 된다. text는 간판의 크기를 정하는 데만 쓰이므로, 실제 이름을 지우고 글자 수가 같은 「가나다라…」로 바꿔 적었다
// 건물 윤곽과 길: © OpenStreetMap contributors(ODbL). 영상에 이 출처를 표시한다
// 바라는 결과: 겹침 0, 25색 밖의 색 0, 경고 0
import { cut } from '/engine/cut.js';
const BLUE = '#0083cb', RED = '#e71b24', INK = '#231f20', GREEN = '#008a66', WHITE = '#ffffff';
export default cut({ title: '이름을 가린 거리', hideNames: true, seconds: 17.5, scale: 2.13, source: '오픈스트리트맵의 건물 윤곽. 높이는 사진에서 센 층수로 추정',
  buildings: [
    { id: 'main', name: '가운데 건물(7층에 옥상 난간 벽, 추정)', plan: [[-16.8, -54.1], [10.9, -61.3], [5.4, -82.1], [-16.3, -76.4], [-14.8, -70.7], [-18.2, -69.8]], h: 25, wall: '#989698', glass: '#80cff0', shop: INK, zones: [{ h: 22.4 }, { front: 'plain' }],
      signs: [{ side: 'south', at: 0.3, y: 23.55, h: 1.5, text: '가나다라 마바사아', ink: WHITE }, { side: 'south', at: 0.99, y: 23.3, h: 2.2, text: '가나다라', color: WHITE, ink: BLUE },
        { side: 'south', at: 0.0, y: 17.4, h: 13.6, w: 1.8, text: '가나다라마바', color: BLUE, vertical: true },
        { side: 'south', at: 0.102, y: 3.9, h: 1.3, w: 7, text: '가나다라마바사', color: RED }, { side: 'south', at: 0.0788, y: 1.6, h: 2.9, w: 0.7, color: RED }, { side: 'south', at: 0.3047, y: 1.6, h: 2.9, w: 0.7, color: RED }] },
    { id: 'left', name: '왼쪽 건물(5층, 추정)', plan: [[-43.8, -75.6], [-41.8, -79.5], [-28.6, -72.9], [-32.8, -64.6], [-38.9, -67.6], [-36.7, -72.1]], h: 16.5, wall: '#ffffff', glass: '#989698', shop: RED, zones: [{ h: 13.4 }, { wall: INK, glass: '#989698', front: 'bands' }], signs: [{ side: 'south', at: 0.5, y: 3.9, h: 1.2, w: 5.4, color: RED }] },
    { id: 'round', name: '둥근 지붕 건물(8층 높이, 추정)', plan: [[10.9, -73.8], [38.4, -84.9], [27.9, -110.8], [0.4, -99.7]], h: 26.4, roof: 'vault', roofColor: GREEN, wall: GREEN, glass: '#19a8e7', front: 'curtain' },
    { id: 'round2', name: '둥근 지붕 별관(4층 높이, 추정)', plan: [[50.2, -94.0], [72.5, -103.2], [64.0, -124.0], [41.6, -115.0]], h: 14, roof: 'vault', roofColor: GREEN, wall: GREEN, glass: '#19a8e7', front: 'curtain' },
    { id: 'right', name: '오른쪽 건물(9층, 추정)', plan: [[66.8, -122.9], [77.0, -107.4], [99.4, -122.1], [89.9, -137.3]], h: 29.7, wall: WHITE, glass: '#80cff0', front: 'bands' },
    { id: 'back', name: '뒤쪽 건물', plan: [[-13.3, -120.3], [17.6, -131.0], [8.9, -153.5], [-20.9, -142.7]], h: 38.4, wall: '#ca952e', glass: WHITE },
  ],
  ground: [
    { kind: 'mark', line: [[41, -20.3], [13.0, -25.0], [-25.6, -33.2], [-40, -36.8]], width: 0.22, dash: [3, 4] }, { kind: 'mark', line: [[41, -15.6], [13.9, -20.2], [-24.5, -28.7], [-40, -32.6]], width: 0.22, dash: [3, 4] },
    { kind: 'mark', line: [[-12.6, -20.9], [-15.4, -35.6]], width: 3.8, dash: [0.6, 0.6] },
    { kind: 'road', line: [[41.9, -17.7], [13.4, -22.5], [-25.0, -30.9], [-40.6, -35.0], [-72.7, -46.1]], width: 14 },
    { kind: 'road', line: [[41.9, -17.7], [55.0, -36.5], [61.0, -46.3], [78.5, -69.1], [101.2, -93.2]], width: 12 },
    { kind: 'road', line: [[14.5, -172.8], [36.9, -123.2], [50.4, -78.3], [53.3, -68.8]], width: 6 },
    { kind: 'grass', line: [[-22, -44.5], [14, -47.5], [42, -43.5]], width: 6 },
  ],
  props: [
    ...[[14, -46.5], [20, -48], [26.5, -45], [33.5, -46.5], [40.5, -44]].map(([x, z], i) => ({ kind: 'pine', x, z, size: [1, 1.1, 0.95, 1.1, 1][i] })),
    { kind: 'tree', x: -20.5, z: -46, size: 1.35 }, { kind: 'tree', x: 8.4, z: -47.6, size: 1.1 }, { kind: 'tree', x: -27, z: -50, size: 0.9 }, { kind: 'tree', x: 47, z: -60 },
    { kind: 'person', x: -10.5, z: -50, color: BLUE }, { kind: 'person', x: -8.8, z: -50.4, color: '#ffc900', size: 0.75 }, { kind: 'person', x: 1, z: -53, color: RED }, { kind: 'person', x: -13.6, z: -27.5, color: INK }, { kind: 'person', x: -9.2, z: -17.6, color: '#ffc900' }, { kind: 'person', x: -8.1, z: -17.3, color: '#00a54e', size: 0.7 }, { kind: 'person', x: 13, z: -53, color: '#6d2b8a' },
    { kind: 'bus', x: 23, z: -26, color: BLUE }, { kind: 'car', x: 5.5, z: -28, color: '#ffc900' }, { kind: 'car', x: 14.5, z: -20.2, color: WHITE }, { kind: 'car', x: -25, z: -33.4, color: RED },
    { kind: 'board', x: 38, z: -36, color: BLUE, text: '가나다라마', size: 1.1 },
  ],
  sky: { color: '#80cff0' },
  camera: { photo: { x: 0, z: 0, y: 1.6, look: 0, tilt: 0, rise: 0.2, fov: 36.5 },
    to: { fov: 30, az: 14, el: 26, dist: 830, target: [0, 28, 12] } } });
