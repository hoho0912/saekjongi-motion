# Changelog / 바뀐 점

## 0.24.0

- Scenes can match the season, time of day and weather with `when`. `when: 'now'` follows the date and time on your computer. You can also pick, for example `when: { season: 'autumn', time: 'evening', weather: 'rain' }`.
- Render an existing scene at another time without editing it: `--when "spring night rain"`, or `--when now --date 04-05T20:30`.
- Spring: blossoms open on the trees, tulips grow, petals drift. Summer: sunflowers. Autumn: colored trees, falling leaves, cosmos. Winter: snow, bare trees, camellias.
- Morning, day, evening and night skies with a sun, moon and stars. Windows light up in the evening and at night.
- Rain with puddles and umbrellas.
- Round buildings with `drum`: rows of windows by default, with a flat, cone or dome roof. Walls can narrow toward the ground, and slanted panels are available too.
- New small paper pieces: `flower`, `lamp`, `plane`, `windsock` and `statue`. Any small piece can be turned with `turn`.
- Fixed: when several videos were rendered at once, rendering could stall after the last frame without writing the video.
- Existing scene files work without changes.

만드는 날의 계절과 시각에 맞춘 장면을 만들 수 있습니다.

- `when`으로 계절, 때, 날씨를 정합니다. `when: 'now'`는 컴퓨터의 날짜와 시각을 따릅니다. `when: { season: 'autumn', time: 'evening', weather: 'rain' }`처럼 골라 적을 수도 있습니다.
- 이미 만든 장면도 고치지 않고 다른 때로 렌더링할 수 있습니다: `--when "spring night rain"`, `--when now --date 04-05T20:30`.
- 봄에는 나무에 꽃이 피고 튤립이 자라며 꽃잎이 날립니다. 여름에는 해바라기, 가을에는 단풍과 떨어지는 잎과 코스모스, 겨울에는 눈과 잎이 진 나무와 동백이 나옵니다.
- 아침, 낮, 저녁, 밤의 하늘에 해와 달, 별이 있습니다. 저녁과 밤에는 창에 불이 켜집니다.
- 비가 오면 물웅덩이가 생기고 사람들이 우산을 씁니다.
- 둥근 건물(`drum`)을 만들 수 있습니다. 기본은 창이 줄지은 원통이고, 지붕은 평지붕, 원뿔, 돔 가운데 고릅니다. 아래가 좁은 벽과 기운 판이 도는 벽도 됩니다.
- 작은 종이에 꽃(`flower`), 가로등(`lamp`), 비행기(`plane`), 바람자루(`windsock`), 동상(`statue`)을 더했습니다. 작은 종이는 `turn`으로 돌려 세울 수 있습니다.
- 여러 편을 한꺼번에 렌더링하면 마지막 프레임 뒤에 멈춰 영상이 만들어지지 않는 일이 있던 것을 고쳤습니다.
- 전에 만든 장면 파일은 고치지 않아도 그대로 돌아갑니다.

## 0.23.0

- Start from a street photo: `scripts/from_photo.py` reads the photo's location and direction, gets nearby building shapes, heights and roads from OpenStreetMap, and writes a draft scene. Only the coordinates are sent, never the photo.
- Match the buildings in the photo: window styles (`front`: ribbon windows, vertical fins, glass walls, small windows), different colors by floor (`zones`), and signs with cut-paper letters or rooftop screens (`signs`).
- Hide real names with `hideNames`: signs become plain rectangles of colored paper, and name tags are left out. Use `true` for the whole scene or a list of building ids. A single sign can be hidden with `hide: true`.
- Match the street: lane lines and crosswalks (`mark`), buses, front views of cars, bare winter trees and road signs.
- Keep the same view as the photo with `camera: { photo: { ... } }`, then pull back to the whole card with `to`.
- Rounded roofs (`roof: 'vault'`), pine trees (`pine`), and `values: { pace }` to slow down how buildings appear.
- Rendering is faster in scenes with many pieces.
- Fixed: a tall building next to a lower one had a blank white wall. Colored paper now covers the part above the neighbor.
- Fixed: on buildings drawn from map outlines (`plan`), colored paper came through the wall from inside. It now lands on the outside, tilted, and is pressed flat. The engine warns if this ever happens again.
- Fixed: sign letters could be glued before the panel under them.
- Fixed: roads next to buildings could disappear in scenes with several periods (`eras`).
- Fixed: a wide road crossing a corner could stick out of the card.
- Existing scene files work without changes.

거리 사진 한 장으로 시작할 수 있습니다.

- `scripts/from_photo.py`가 사진의 위치와 방향을 읽고, 둘레의 건물과 길을 오픈스트리트맵에서 받아 장면 초안을 만듭니다. 좌표만 보내고 사진은 보내지 않습니다.
- 사진 속 건물에 맞춰 창의 모양(`front`: 가로 띠 창, 세로줄, 유리벽, 작은 창), 층마다 다른 색(`zones`), 색종이 글자 간판과 옥상 광고판(`signs`)을 넣을 수 있습니다.
- `hideNames`로 실제 이름을 가릴 수 있습니다. 간판의 글자가 네모 색종이로 바뀌고 이름표는 붙지 않습니다. `true`면 화면 전체, 건물 `id`를 적으면 그 건물만 가립니다. 간판 1개만 가리려면 `hide: true`를 적습니다.
- 차선과 횡단보도(`mark`), 버스, 차의 앞모습, 잎이 진 겨울나무, 도로 표지판을 더했습니다.
- `camera: { photo: { ... } }`로 사진과 같은 화면을 유지하고, `to`를 적으면 마지막에 카드 전체로 물러납니다.
- 둥근 지붕(`roof: 'vault'`)과 소나무(`pine`)를 더했고, `values: { pace }`로 건물이 나타나는 속도를 늦출 수 있습니다.
- 종이 조각이 많은 장면의 렌더링이 빨라졌습니다.
- 낮은 건물 옆에 있는 높은 건물의 벽이 하얗게 남던 것을 고쳤습니다.
- 지도의 윤곽으로 만든 건물(`plan`)에서 색종이가 건물 안쪽에서 벽을 뚫고 나오던 것을 고쳤습니다. 이제 벽 바깥에 비스듬히 놓였다가 눌려 붙고, 다시 뚫고 나오면 경고합니다.
- 간판 글자가 바탕보다 먼저 붙던 것을 고쳤습니다.
- 여러 시기를 담은 장면(`eras`)에서 건물 옆의 길이 사라지던 것을 고쳤습니다.
- 넓은 길이 카드 귀퉁이 밖으로 나가던 것을 고쳤습니다.
- 전에 만든 장면 파일은 고치지 않아도 그대로 돌아갑니다.

## 0.22.0

- Winter scenes: `snow: true` adds falling paper snow and covers roofs, trees and cars with snow.
- A paper sky behind the scene with `sky: { color, h }`.
- New small paper pieces: `fir` (fir tree) and `snowman`.
- The first video in the README is now a snowy version.
- Existing scene files work without changes.

겨울 장면을 만들 수 있습니다.

- `snow: true`를 적으면 종이로 오린 눈이 내리고 지붕과 나무, 차에 눈이 쌓입니다.
- `sky: { color, h }`로 장면 뒤에 색종이 하늘을 세웁니다.
- 작은 종이에 전나무(`fir`)와 눈사람(`snowman`)을 더했습니다.
- README의 첫 영상을 눈 내리는 장면으로 바꿨습니다.
- 전에 만든 장면 파일은 고치지 않아도 그대로 돌아갑니다.

## 0.21.0

First public release.

- Animate a street, hanok village or palace as white paper covered with 25 colors of Korean saekjongi.
- Show several periods in one scene (`eras`), with clock towers and domes (`tower`) and roof colors (`roofColor`).
- Choose how each building leaves with `gone.how` or `untilHow`: `'타기'` (burn), `'떼기'` (peel), `'흩어지기'` (scatter) or `'내려가기'` (sink).
- Check for new versions and update with `scripts/update.py`.
- English README.

처음 공개하는 판입니다.

- 거리와 한옥 마을, 궁궐을 흰 종이와 종이나라 색종이 25색으로 만들어 영상으로 보여 줍니다.
- 여러 시기를 한 장면에 담고(`eras`), 시계탑과 돔(`tower`), 지붕 색(`roofColor`)을 넣을 수 있습니다.
- 건물마다 사라지는 방식을 고를 수 있습니다(`gone.how`, `untilHow`): 타기, 떼기, 흩어지기, 내려가기.
- `scripts/update.py`로 새 판을 확인하고 받을 수 있습니다.
- 영어 소개 페이지를 넣었습니다.
