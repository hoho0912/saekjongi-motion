#!/usr/bin/env python3
"""check_public.py — 저장소에 올라갈 파일만 골라, 올리면 안 되는 것이 들어 있는지 찾는다.

쓰는 법
  python scripts/check_public.py
    스킬 폴더가 git 저장소면 `git ls-files`로, 아니면 스킬 폴더를 임시 폴더에 복사해 git을 적용한 목록으로 올라갈 파일을 고른다(.gitignore를 그대로 쓴다).
    찾은 것이 없으면 0으로, 있거나 검사한 파일이 0개면 1로 끝난다.

찾는 것
  - 파일 이름: 영문·숫자·기호(ASCII) 밖의 글자, 빈칸
  - 파일 크기: 5MB 넘는 파일
  - 이 컴퓨터의 경로: /Users/, /home/, C:\\Users
  - 작업 기록: 세션 기록 파일(.jsonl), 「세션 기록」, 「지시대장」, 「장애대장」, 장애 번호(I-123), 「말씀」, 「하심」·「하셨」, 작업한 날짜(20261207, 2026-12-07처럼 2020년 뒤의 날짜)
  - 판 번호: SKILL.md의 version, cut.js의 CUT_VERSION, CHANGELOG.md 맨 위의 판, README 2개의 「최근 업데이트」 맨 위의 판이 서로 다른 것
  막는 것: 위 글자가 공개 파일에 다시 들어가는 것.  못 막는 것: 위 글자 없이 적은 작업 기록(사람 이름, 편 폴더의 한글 이름, 날짜 없는 경위 글).
예외는 아래 ALLOW에 파일과 그 줄의 글자로 하나씩 적는다. 패턴을 좁혀서 통과시키지 않는다.
"""
from __future__ import annotations

import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SELF = "scripts/check_public.py"  # 이 파일은 찾는 글자를 적고 있어서 글자 검사에서 뺀다(파일 이름과 크기는 본다)
MAX_BYTES = 5 * 1024 * 1024

PATTERNS = [
    ("이 컴퓨터의 경로", re.compile(r"/Users/|/home/|[Cc]:\\\\?Users")),
    ("홈 폴더 경로", re.compile(r"~/\.claude|~/\.gemini|~/Work|/opt/homebrew")),
    ("초안·임시 폴더 이름", re.compile(r"skill_draft|render_v\d")),
    ("만든 쪽 표시", re.compile(r"Claude가 (정했|정함|정한|적은|가른|골라)|것은 Claude다")),
    ("세션 기록 파일", re.compile(r"\.jsonl\b")),
    ("세션 기록", re.compile(r"세션 기록")),
    ("지시대장", re.compile(r"지시대장")),
    ("장애대장", re.compile(r"장애대장")),
    ("장애 번호", re.compile(r"(?<![A-Za-z0-9])I-\d{3}(?!\d)")),
    ("말씀", re.compile(r"말씀")),
    ("하심·하셨", re.compile(r"하심|하셨")),
    ("작업한 날짜(8자리)", re.compile(r"(?<!\d)20[2-9]\d[01]\d[0-3]\d(?!\d)")),
    ("작업한 날짜", re.compile(r"(?<!\d)20[2-9]\d-[01]\d-[0-3]\d(?!\d)")),
    ("작업한 날짜(밑줄)", re.compile(r"(?<!\d)20[2-9]\d_[01]\d_[0-3]\d(?!\d)")),
]

# (파일, 그 줄에 든 글자): 규칙 문장이나 값이어서 남기는 줄
ALLOW = [
    ("SKILL.md", "그 말씀이 바란 것이 이 문서와 참고 문서에"),  # 사용자가 컷을 짚었을 때 원인을 가리는 규칙 문장
    ("SKILL.md", "그 그림에서 Claude가 정한 것 몇 줄"),  # 이미지컷 검수 때 보내는 것을 정한 규칙 문장
    ("assets/engine/appear.js", "let s = q.seed ?? 20261207;"),  # 난수 시작값. 바꾸면 찍은 화소가 달라진다
]


def public_files() -> list[str]:
    """저장소에 올라갈 파일(스킬 폴더 기준 경로)."""
    if subprocess.run(["git", "-C", str(ROOT), "rev-parse"], capture_output=True).returncode == 0:
        out = subprocess.run(["git", "-C", str(ROOT), "-c", "core.quotePath=false", "ls-files", "-co", "--exclude-standard"], capture_output=True, text=True, check=True).stdout
        return [l for l in out.splitlines() if l]
    with tempfile.TemporaryDirectory() as td:
        dst = Path(td) / "s"
        shutil.copytree(ROOT, dst, symlinks=True)
        shutil.rmtree(dst / ".git", ignore_errors=True)
        subprocess.run(["git", "init", "-q"], cwd=dst, check=True)
        subprocess.run(["git", "add", "-A"], cwd=dst, check=True)
        out = subprocess.run(["git", "-c", "core.quotePath=false", "ls-files"], cwd=dst, capture_output=True, text=True, check=True).stdout
        return [l for l in out.splitlines() if l]


def main() -> int:
    files = public_files()
    print(f"올라갈 파일 {len(files)}개를 검사합니다")
    if not files:
        print("검사한 파일이 0개입니다. 목록을 만들지 못했습니다")
        return 1
    found = []
    for rel in files:
        p = ROOT / rel
        if any(ord(c) > 126 for c in rel) or " " in rel:
            found.append(f"{rel}: 파일 이름에 영문·숫자·기호 밖의 글자나 빈칸이 있습니다")
        if p.is_file() and p.stat().st_size > MAX_BYTES:
            found.append(f"{rel}: {p.stat().st_size // 1024 // 1024}MB입니다(5MB 넘음)")
        if rel == SELF or not p.is_file():
            continue
        try:
            text = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue  # 그림 같은 이진 파일
        for i, line in enumerate(text.splitlines(), 1):
            if any(rel == f and s in line for f, s in ALLOW):
                continue
            for what, rx in PATTERNS:
                m = rx.search(line)
                if m:
                    found.append(f"{rel}:{i}: {what} 「{m.group(0)}」 — {line.strip()[:120]}")
    vs = {}
    for rel, rx in (("SKILL.md", r'^\s*version:\s*"([^"]+)"'), ("assets/engine/cut.js", r"CUT_VERSION = '([^']+)'"), ("CHANGELOG.md", r"^## v?(\d+\.\d+\.\d+)"), ("README.md", r"^\*\*\[(\d+\.\d+\.\d+)\]\([^)]*/releases/tag/v\1\)"), ("README.ko.md", r"^\*\*\[(\d+\.\d+\.\d+)\]\([^)]*/releases/tag/v\1\)")):
        m = re.search(rx, (ROOT / rel).read_text(encoding="utf-8"), re.M) if (ROOT / rel).is_file() else None
        vs[rel] = m[1] if m else "없음"
    if len(set(vs.values())) != 1:
        found.append(f"판 번호가 서로 다릅니다: {vs}")
    for f in found:
        print(f)
    if not (ROOT / "LICENSE").exists():
        print("알림: LICENSE(저장소의 사용 조건)가 없습니다")
    print(f"찾은 것 {len(found)}곳")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
