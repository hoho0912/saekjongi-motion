# saekjongi-motion

흰 카드 위에 흰 종이를 오려 세우거나 접고, 색은 색종이(종이나라 25색)를 오려 붙여 넣는 짧은 종이 팝업 컷을 three.js로 만드는 Claude Code 스킬입니다. 쓰는 법과 규칙은 `SKILL.md`에 있습니다.

건물이 나타나는 컷(`examples/cut_block.js`)

![흰 종이 건물이 올라온 뒤 색종이가 붙는 컷](docs/cut_block.gif)

여러 시기가 이어지는 컷(`examples/tests/t_cut_eras_tower.js`)

![시계탑 건물이 남고 둘레의 건물이 시기마다 바뀌는 컷](docs/eras_tower.gif)

두 컷의 건물은 실제 장소가 아닌 시험용입니다.

## 설치

쓰려는 프로젝트의 `.claude/skills/` 폴더에 받으면 Claude Code가 이 스킬을 읽습니다.

```bash
git clone https://github.com/hoho0912/saekjongi-motion.git .claude/skills/saekjongi-motion
cd .claude/skills/saekjongi-motion
pip install -r requirements.txt
python -m playwright install chromium
npm install
```

- ffmpeg가 `PATH`에 있어야 합니다. 다른 곳에 있으면 환경 변수 `SAEKJONGI_FFMPEG_DIR`에 그 폴더를 적습니다.
- three.js는 `npm install`로 이 폴더의 `node_modules/three`에 받습니다. 다른 곳의 three.js를 쓰려면 환경 변수 `SAEKJONGI_THREE`에 그 폴더를 적습니다.
- 이름표 글자는 컴퓨터에 설치된 한글 서체로 그립니다(Apple SD Gothic Neo, Noto Sans KR, Noto Sans CJK KR, Malgun Gothic, NanumGothic 가운데 먼저 있는 것). 서체가 다르면 글자 모양과 폭이 달라집니다.

## 찍기

```bash
python scripts/shoot.py examples/cut_block.js --still 0 180 269
python scripts/shoot.py examples/cut_block.js --twice 12 --sheet 12
```

결과는 장면 파일이 있는 폴더의 `out/`에 생기고 저장소에는 올리지 않습니다.

## 이 컴퓨터에서만 쓰는 파일

`local.json`(올리지 않음)에 이미 만든 편 폴더의 경로를 적으면, `cut.js`를 거치지 않은 이전 방식의 장면 파일도 그 폴더에서는 찍습니다.

```json
{ "cut_없이_찍는_폴더": ["/path/to/episode/scenes"] }
```

## 올리기 전 확인

- 파일과 폴더 이름이 영문 소문자, 숫자, `-`, `_`, `.`로만 되어 있는지
- 공개 파일에 사용자 폴더 경로가 없는지(`local.json`, `out/`은 `.gitignore`에 있다)
- `records/`(판마다의 작업 기록)는 `.gitignore`에 있어 올라가지 않는다. 공개 파일(`SKILL.md`, `references/`, 엔진, 스크립트, 값 파일, 본보기)에 작업 기록이 다시 들어가지 않았는지 아래 스크립트로 본다. 찾은 것이 0곳이어야 한다

```bash
python scripts/check_public.py
```

- 이 폴더는 git 저장소다. 올릴 때는 git으로 올린다(`git push`). 깃허브 웹 화면에 폴더를 끌어다 놓으면 `.gitignore`가 적용되지 않아 `records/`, `local.json`, `out/`도 올라간다
- git 없이 묶어 넘길 때는 올라갈 파일만 묶는다: `git archive -o saekjongi-motion.zip HEAD`

## 사용 조건

MIT(`LICENSE`). three.js도 MIT 사용 조건이다.
