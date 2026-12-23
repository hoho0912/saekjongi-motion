# Changelog / 바뀐 점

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
