#!/usr/bin/env python3
"""update.py — 이 스킬을 새 판으로 바꾼다. git으로 받은 폴더에서만 된다.

쓰는 법
  python scripts/update.py --check     지금 판과 저장소의 최신 판을 비교만 한다(아무것도 바꾸지 않는다)
  python scripts/update.py             최신 판을 받고, 바뀐 점(CHANGELOG.md)과 더 할 일을 알려 준다
  python scripts/update.py --to 0.21.0 그 판으로 바꾼다(앞 판으로 되돌릴 때)

막는 것: 직접 고친 파일이 있을 때 덮어쓰는 것(고친 파일의 이름을 알려 주고 멈춘다). 만든 장면과 out/처럼 저장소에 없는 파일은 건드리지 않는다.
못 막는 것: 새 판에서 화면이 달라지는 것(CHANGELOG.md에 적는다).
저장소에 묻는 것은 이 명령을 실행했을 때뿐이다. 찍을 때 저절로 확인하지 않는다.
글은 컴퓨터의 언어가 한국어면 한국어로, 아니면 영어로 나온다(환경 변수 SAEKJONGI_LANG=ko 또는 en으로 고를 수 있다).
"""
from __future__ import annotations

import argparse
import locale
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MSG = {
    "nogit": ("이 폴더는 git으로 받은 것이 아니어서 업데이트할 수 없습니다. README의 설치 명령으로 다시 받아 주세요.", "This folder was not installed with git, so it cannot be updated. Install it again with the commands in the README."),
    "remote": ("저장소에 연결하지 못했습니다: {0}", "Could not reach the repository: {0}"),
    "notag": ("저장소에 공개된 판이 없습니다.", "The repository has no released versions."),
    "badtag": ("{0} 판이 없습니다. 있는 판: {1}", "There is no version {0}. Available versions: {1}"),
    "same": ("최신 판입니다({0}).", "You have the latest version ({0})."),
    "ahead": ("지금 판({0})이 공개된 최신 판({1})보다 새것입니다.", "Your version ({0}) is newer than the latest release ({1})."),
    "new": ("새 판이 있습니다: {0} → {1}\n받으려면: python scripts/update.py", "A new version is available: {0} → {1}\nTo update: python scripts/update.py"),
    "dirty": ("직접 고친 파일이 있어 멈췄습니다. 따로 복사해 두거나 되돌린 뒤 다시 실행해 주세요.\n{0}", "Stopped because these files have been changed. Copy your changes elsewhere or undo them, then run this again.\n{0}"),
    "commits": ("이 폴더에 저장소에 없는 커밋이 있어 멈췄습니다. git으로 직접 합쳐 주세요.", "Stopped because this folder has commits that are not in the repository. Please merge them with git."),
    "fail": ("바꾸지 못했습니다: {0}", "Update failed: {0}"),
    "done": ("바꿨습니다: {0} → {1}", "Updated: {0} → {1}"),
    "changes": ("\n바뀐 점", "\nWhat changed"),
    "deps": ("\n필요한 프로그램의 판이 바뀌었습니다. 다음 명령을 실행해 주세요.", "\nThe required packages have changed. Please run:"),
}


def korean() -> bool:
    lang = os.environ.get("SAEKJONGI_LANG") or os.environ.get("LC_ALL") or os.environ.get("LANG") or (locale.getlocale()[0] or "")
    return lang.lower().startswith(("ko", "korean"))


def say(key: str, *a) -> str:
    return MSG[key][0 if korean() else 1].format(*a)


def git(*a, check=True) -> str:
    r = subprocess.run(["git", "-C", str(ROOT), *a], capture_output=True, text=True)
    if check and r.returncode:
        lines = (r.stderr or r.stdout).strip().splitlines() or ["git"]
        raise RuntimeError(next((l for l in lines if l.startswith(("fatal:", "error:"))), lines[-1]))
    return r.stdout


def ver(s: str):
    m = re.fullmatch(r"v?(\d+)\.(\d+)\.(\d+)", s.strip())
    return tuple(map(int, m.groups())) if m else None


def text(v) -> str:
    return ".".join(map(str, v))


def current():
    return ver(re.search(r'^\s*version:\s*"([^"]+)"', (ROOT / "SKILL.md").read_text(encoding="utf-8"), re.M)[1])


def changes(old, new) -> str:
    """CHANGELOG.md에서 old보다 새롭고 new까지인 판의 글."""
    f, out = ROOT / "CHANGELOG.md", []
    for part in re.split(r"^(?=## )", f.read_text(encoding="utf-8") if f.is_file() else "", flags=re.M):
        m = re.match(r"## v?(\d+\.\d+\.\d+)", part)
        if m and old < ver(m[1]) <= new:
            out.append(part.strip())
    return "\n\n".join(out)


def main() -> int:
    ap = argparse.ArgumentParser(description="Update this skill / 이 스킬을 새 판으로 바꾼다")
    ap.add_argument("--check", action="store_true", help="compare versions only / 비교만 한다")
    ap.add_argument("--to", metavar="X.Y.Z", help="switch to this version / 이 판으로 바꾼다")
    a = ap.parse_args()
    top = subprocess.run(["git", "-C", str(ROOT), "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
    if not top or Path(top).resolve() != ROOT:  # 다른 저장소 안에 파일만 복사해 넣은 폴더도 여기서 멈춘다
        print(say("nogit")); return 1
    try:
        tags = {ver(l.split("refs/tags/")[1]) for l in git("ls-remote", "--tags", "--refs", "origin").splitlines() if "refs/tags/" in l} - {None}
    except RuntimeError as e:
        print(say("remote", e)); return 1
    if not tags:
        print(say("notag")); return 1
    now, last = current(), max(tags)
    want = ver(a.to) if a.to else last
    if want not in tags:
        print(say("badtag", a.to, ", ".join(text(t) for t in sorted(tags, reverse=True)))); return 1
    if a.check or (not a.to and now >= last):
        print(say("same", text(now)) if now == last else say("ahead", text(now), text(last)) if now > last else say("new", text(now), text(last)))
        return 0
    if now == want:
        print(say("same" if want == last else "done", text(now), text(want))); return 0
    dirty = git("status", "--porcelain", "--untracked-files=no").rstrip()
    if dirty:
        print(say("dirty", dirty)); return 1
    before = git("rev-parse", "HEAD").strip()
    try:
        git("fetch", "--quiet", "--tags", "origin")
        if git("rev-list", "HEAD", "--not", "--remotes=origin", "--tags").strip():
            print(say("commits")); return 1
        git("-c", "advice.detachedHead=false", "checkout", "--quiet", f"v{text(want)}")
    except RuntimeError as e:
        print(say("fail", e)); return 1
    print(say("done", text(now), text(want)))
    log = changes(now, want)
    if log:
        print(say("changes") + "\n" + log)
    moved = set(git("diff", "--name-only", before, "HEAD").split())
    todo = [c for f, c in (("requirements.txt", "pip install -r requirements.txt\npython -m playwright install chromium"), ("package.json", "npm install")) if f in moved]
    if todo:
        print(say("deps") + "\n" + "\n".join(todo))
    return 0


if __name__ == "__main__":
    sys.exit(main())
