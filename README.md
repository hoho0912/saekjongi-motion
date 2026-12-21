# saekjongi-motion

**건물과 거리를 색종이 공작처럼 만들어 영상으로 보여 주는 Claude Code 스킬**

흰 종이 건물에 색종이가 한 장씩 붙으며 거리가 완성됩니다. 장소를 알려 주면 Claude가 건물 자료를 찾아 장면을 만들고 MP4로 렌더링합니다.

<img src="docs/cut_block.gif" width="100%" alt="흰 종이 건물에 색종이가 붙으며 거리가 완성되는 영상">

<sub>가상의 거리 · 9초 · 1920×1080 · 프레임 270장 렌더링에 32초(Apple M4)</sub>

- **별도의 API 키가 필요 없습니다.** 이미지·영상 생성 AI를 쓰지 않고 three.js 코드로 그립니다.
- **원하는 부분만 고칠 수 있습니다.** 건물 한 채의 색이나 높이만 바꿔 다시 렌더링하면 됩니다.

[특징](#특징) · [비교](#다른-종이-팝업-스킬과-비교-기준-2026년-12월) · [설치](#설치) · [사용법](#사용법) · [자동 검사](#자동-검사) · [제한 사항](#제한-사항)

## 특징

### 진짜 색종이를 오려 붙인 듯한 질감

![색종이 조각마다 흰 테두리와 그림자가 보이는 확대 화면](docs/closeup.jpg)

벽과 창, 기둥, 기와까지 모두 색종이 조각입니다. 조각마다 흰 테두리와 얇은 그림자가 있고, 가위로 오린 듯 가장자리가 살짝 비뚤비뚤합니다. 색은 종이나라 단면 색종이 25색만 사용합니다. 건물 사진의 색을 입력하면 가장 비슷한 색종이로 자동 변환됩니다.

### 만드는 과정이 곧 볼거리

![흰 종이, 벽, 창, 완성된 거리의 네 단계](docs/steps.jpg)

<sub>흰 종이 → 벽 → 창 → 완성</sub>

종이가 일어서고 벽과 창이 차례로 붙습니다. 고층 건물은 아래층부터 쌓아 올리고, 창이 많은 건물은 창을 하나씩 붙입니다. 붙이는 방식은 건물의 높이와 창의 개수에 따라 자동으로 정해집니다.

### 한자리에서 보는 장소의 변천사

<img src="docs/eras_tower.gif" width="100%" alt="시계탑 건물 주변이 세 시기에 걸쳐 바뀌는 영상">

<sub>가상의 병원 · 초기 → 확장 → 현재</sub>

시기를 나눠 입력하면 옛 건물이 사라지고 새 건물이 들어섭니다. 길과 마당, 나무도 함께 바뀝니다. 건물이 사라지는 연출은 이유에 따라 다릅니다. 불탄 건물은 타들어 가고, 철거된 건물은 색종이가 떨어지거나 흩어집니다.

### 한옥과 궁궐까지

![현대식 건물이 철거되고 그 자리에 궁궐 문이 들어서는 세 장면](docs/change.jpg)

<sub>가상의 궁궐 · 옛 건물 → 철거 → 새 문</sub>

우진각·맞배·팔작지붕과 2단 지붕 문, 행각, 담장을 만들 수 있습니다. 기와도 색종이를 한 줄씩 붙여 표현합니다. 현대 건물과 한 장면에 함께 넣어도 됩니다.

### 실제 크기 비율을 살린 거리

![서울 북촌한옥마을의 한옥에 색종이가 붙어 가는 장면](docs/real_bukchon.jpg)

<sub>서울 북촌한옥마을 건물 152채 · 지도 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · 높이 정보가 없는 136채는 3.5m로 통일, 지붕 모양은 건물 크기로 추정</sub>

공개 지도의 건물 크기를 같은 비율로 줄여 옮깁니다. 비스듬한 건물, ㄱ자·ㄷ자 건물, 안뜰이 있는 건물도 실제 평면 모양을 따릅니다.

### 복잡한 연출은 자동으로

건물의 위치와 크기, 색, 길, 카메라 등 장면의 기본 정보만 입력하세요. 종이를 접고 세우는 방법, 등장 순서, 이름표 위치는 자동으로 정해집니다. 장면을 여러 개 만들어도 스타일이 일정합니다.

## 다른 종이 팝업 스킬과 비교 (기준: 2026년 12월)

| | saekjongi-motion | [papercraft](https://github.com/xikhar/papercraft) | [popup-map](https://github.com/Moy339339/miami-popup-game-map) |
|---|---|---|---|
| **추천 용도** | 실제 건물과 거리, 장소의 변천사 | 게임, 웹, 자유 주제 영상 | 도시·게임 지도 영상 |
| **표현 방식** | 흰 종이에 색종이를 붙임 | 인쇄된 종이 카드를 세움 | 인쇄된 종이 카드를 세움 |
| **건물 디자인** | 지도의 크기와 사진의 색 반영 | 요청 내용과 참고 이미지 반영 | 원작 이미지 반영 |
| **화면** | 밝은 배경, 전체가 선명함 | 초점이 얕은 미니어처 | 초점이 얕은 미니어처 |
| **결과물** | 영상, 이미지 | 게임, 웹, 영상, 이미지 | 영상, 이미지 |
| **소리** | 없음 | 효과음, 음악 | 음악 직접 추가 |

역사, 건축, 문화유산, 동네 이야기를 다룬다면 saekjongi-motion이 잘 맞습니다. 캐릭터나 소리가 필요하면 papercraft를, 넓은 지도를 훑는 영상이 필요하면 popup-map을 추천합니다.

## 설치

Python 3, Node.js, ffmpeg가 필요합니다. 스킬을 사용할 프로젝트 폴더에서 실행하세요.

```bash
git clone https://github.com/hoho0912/saekjongi-motion.git .claude/skills/saekjongi-motion
cd .claude/skills/saekjongi-motion
pip install -r requirements.txt
python -m playwright install chromium
npm install
```

설치를 확인하려면 다음 명령을 실행하세요. `examples/out/stills/`에 예제 이미지 3장이 만들어지면 준비가 끝난 것입니다.

```bash
python scripts/shoot.py examples/cut_block.js --still 0 150 269
```

<details>
<summary>경로와 글씨체 설정</summary>

- **ffmpeg 경로**: `PATH`에 없으면 환경 변수 `SAEKJONGI_FFMPEG_DIR`에 폴더를 지정합니다.
- **three.js 경로**: 다른 곳에 설치했다면 환경 변수 `SAEKJONGI_THREE`에 폴더를 지정합니다.
- **이름표 글씨체**: Apple SD Gothic Neo, Noto Sans KR, Noto Sans CJK KR, Malgun Gothic, NanumGothic 순으로 찾아 사용합니다. 글씨체에 따라 이름표 크기가 조금 달라질 수 있습니다.

</details>

## 사용법

### Claude에게 요청하기

> 우리 동네 시장 거리를 색종이 팝업 영상으로 만들어 줘. 건물 크기는 오픈스트리트맵을 참고해.

> 옛 기차역이 철거되고 지금의 역이 들어서는 과정을 10초 영상으로 만들어 줘.

> 우리 학교가 1950년대, 1980년대, 지금까지 어떻게 바뀌었는지 차례로 보여 줘.

Claude가 먼저 미리 보기 이미지를 보여 줍니다. 마음에 들면 영상으로 렌더링해 달라고 하세요.

### 직접 장면 만들기

스킬 폴더에 다음 내용을 `my_scene.js`로 저장합니다. 건물과 길의 단위는 미터(m)입니다.

```js
import { cut } from '/engine/cut.js';
export default cut({ title: '우체국과 한옥', seconds: 9, scale: 1.6,
  source: '건물 크기를 확인한 자료 이름',
  buildings: [
    { id: 'a', name: '벽돌 건물', label: '우체국',
      x0: -20, x1: -4, zN: -10, zS: 4, h: 12,
      wall: '#a0573a', wallName: '갈색', glass: '#33393c' },
    { id: 'b', name: '한옥', roof: 'hipgable',
      x0: 6, x1: 22, zN: -10, zS: 2, h: 8,
      wall: '#7a5632', wallName: '갈색', glass: '#a9805a' },
  ],
  ground: [{ kind: 'road', x0: -30, x1: 32, zN: 10, zS: 20, label: '큰길' }],
  props: [{ kind: 'tree', x: 28, z: 6 }, { kind: 'person', x: 0, z: 7 }],
  camera: {
    from: { fov: 22, az: 18, el: 18, dist: 200, target: [0, 8, 4] },
    mid: { fov: 18, az: 12, el: 28, dist: 330, target: [0, 8, 4] },
    to: { fov: 18, az: 6, el: 34, dist: 420, target: [0, 6, 6] } } });
```

스킬 폴더에서 이미지로 먼저 확인한 뒤 영상을 렌더링합니다. 결과는 `out/` 폴더에 저장됩니다.

```bash
# 이미지로 미리 보기 (숫자는 프레임 번호)
python scripts/shoot.py my_scene.js --still 0 150 269

# 영상 렌더링
python scripts/shoot.py my_scene.js
```

| 옵션 | 기능 |
|---|---|
| `--size 1080x1920` | 화면 크기 변경. 세로 영상은 `mid`와 `to`의 카메라 거리(`dist`)도 늘려야 합니다 |
| `--sheet 12` | 영상에서 고르게 뽑은 장면 12개를 이미지 한 장으로 저장 |
| `--twice 12` | 프레임 12장을 다시 렌더링해 결과가 같은지 확인 |

### 예제

- [cut_block.js](examples/cut_block.js): 거리가 완성되는 장면
- [cut_change.js](examples/cut_change.js): 옛 건물이 새 건물로 바뀌는 장면
- [t_cut_eras_tower.js](examples/tests/t_cut_eras_tower.js): 여러 시기를 잇는 장면

전체 입력 항목은 [SKILL.md](SKILL.md)에서 확인할 수 있습니다.

## 자동 검사

영상을 렌더링할 때 다음 항목을 자동으로 확인합니다.

| 항목 | 확인 내용 |
|---|---|
| **겹침** | 종이가 서로 뚫고 지나가는 프레임이 있는지 |
| **색상** | 색종이 25색 외의 색이 쓰였는지 |
| **화면** | 건물이 화면 밖으로 잘리거나 이름표가 가려지는지 |

입력값이 잘못되면 렌더링하기 전에 어느 항목이 문제인지 알려 줍니다.

## 제한 사항

- 소리와 내레이션은 지원하지 않습니다. 영상 편집 프로그램에서 추가해 주세요.
- 원통형 건물과 2단 지붕을 얹은 독립 건물은 아직 만들 수 없습니다.
- 땅의 높낮이는 표현하지 않습니다.
- 실제로 오리고 접을 수 있는 도안은 제공하지 않습니다.
- 문서와 오류 메시지는 한국어로만 제공합니다.

## 라이선스

[MIT](LICENSE) 라이선스입니다. 단, 북촌한옥마을 이미지(`docs/real_bukchon.jpg`)를 다시 사용할 때는 © OpenStreetMap contributors를 표시해 주세요. 직접 만든 영상에도 사용한 지도와 건물 자료의 출처 표시 조건을 확인해 주세요.

색상은 종이나라가 공개한 단면 색종이 견본을 참고했습니다. 종이나라와 제휴하거나 후원을 받은 프로젝트는 아닙니다.

개발에 참여하려면 [관리 문서](docs/maintaining.md)를 참고해 주세요.
