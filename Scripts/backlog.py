#!/usr/bin/env python3
"""Helper for the work items in docs/work/ (one Markdown file per item).

Layout (see docs/work/README.md):
  docs/NEXT.md                 the short ranked list: what happens next
  docs/work/<ID>-<slug>.md     committed work (planned, in progress, blocked)
  docs/work/ideas/             ideas and parked work; agents don't start these
  docs/work/done/              finished or dropped items, kept as the record of why
  docs/milestones/             optional release stages (MILE-NNN) and their exit criteria

Usage:
  Scripts/backlog.py next-id [PREFIX]          Next free ID (default FEAT), e.g. FEAT-004
  Scripts/backlog.py new PREFIX "Title"        Create an item file and print its path
      [--idea] [--priority P2] [--milestone "..."] [--tag t] [--why "..."] [--due YYYY-MM-DD]
  Scripts/backlog.py done ID [--dropped] [--note "..."]   Mark done/dropped and move to done/
  Scripts/backlog.py promote ID                Move an idea into docs/work/ (the human's call only)
  Scripts/backlog.py park ID                   Move an item back to ideas/
  Scripts/backlog.py find ID                   Print the item's path
  Scripts/backlog.py list [work|ideas|done]    ID, status and title, one per line
  Scripts/backlog.py ids [PREFIX]              Every ID in use
  Scripts/backlog.py due                       Open items whose '- Due: YYYY-MM-DD' has come
  Scripts/backlog.py lint                      Check every item file and NEXT.md

IDs are PREFIX-NNN, where PREFIX may have two parts (FEAT-MKT-001). They are
never reused or renumbered: next-id scans every folder. Standard library only.
"""
from __future__ import annotations

import argparse
import datetime as dt
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "docs" / "work"
IDEAS = WORK / "ideas"
DONE = WORK / "done"
MILESTONES = ROOT / "docs" / "milestones"
NEXT = ROOT / "docs" / "NEXT.md"

ID_RE = re.compile(r"\b((?:[A-Z]+-)+)(\d{3})\b")
FILE_RE = re.compile(r"^((?:[A-Z]+-)+\d{3})-[a-z0-9-]+\.md$")
HEAD_RE = re.compile(r"^# ((?:[A-Z]+-)+\d{3}) \S")
DUE_RE = re.compile(r"^- Due: (\d{4}-\d{2}-\d{2})\s*$", re.M)
FOLDER_STATUSES = {
    "work": ("planned", "in progress", "blocked"),
    "ideas": ("proposed", "parked"),
    "done": ("done", "dropped"),
}


def rel(p: Path) -> str:
    return str(p.relative_to(ROOT))


def item_files(folder: Path) -> list[Path]:
    return sorted(p for p in folder.glob("*.md") if FILE_RE.match(p.name)) if folder.is_dir() else []


def all_items() -> dict[str, list[Path]]:
    found: dict[str, list[Path]] = {}
    for folder in (WORK, IDEAS, DONE, MILESTONES):
        for p in item_files(folder):
            found.setdefault(FILE_RE.match(p.name).group(1), []).append(p)
    return found


def split_id(item_id: str) -> tuple[str, int]:
    prefix, _, num = item_id.rpartition("-")
    return prefix, int(num)


def next_id(prefix: str) -> str:
    nums = [split_id(i)[1] for i in all_items() if split_id(i)[0] == prefix]
    return f"{prefix}-{(max(nums) + 1 if nums else 1):03d}"


def slug(title: str) -> str:
    out = ""
    for w in re.findall(r"[a-z0-9]+", title.lower()):
        if len(out) + len(w) + 1 > 48:
            break
        out = f"{out}-{w}" if out else w
    return out or "item"


def find(item_id: str) -> Path:
    paths = all_items().get(item_id.upper())
    if not paths:
        sys.exit(f"no item file for {item_id}")
    return paths[0]


def field(path: Path, name: str) -> str | None:
    prefix = f"- {name}:"
    for line in path.read_text().splitlines():
        if line.startswith(prefix):
            return line[len(prefix):].strip()
    return None


def title_of(path: Path) -> str:
    first = (path.read_text().splitlines() or [""])[0]
    return first.split(" ", 2)[2] if first.count(" ") >= 2 else first


def set_status(path: Path, value: str) -> None:
    lines = path.read_text().split("\n")
    for i, line in enumerate(lines):
        if line.startswith("- Status:"):
            lines[i] = f"- Status: {value}"
            break
    else:
        lines.insert(2, f"- Status: {value}")
    path.write_text("\n".join(lines))


def move(src: Path, dst_dir: Path) -> Path:
    """Move with `git mv` when the file is tracked, so history follows it."""
    dst_dir.mkdir(parents=True, exist_ok=True)
    dst = dst_dir / src.name
    tracked = subprocess.run(["git", "ls-files", "--error-unmatch", str(src)], cwd=ROOT,
                             capture_output=True).returncode == 0
    if tracked:
        subprocess.run(["git", "mv", str(src), str(dst)], cwd=ROOT, check=True)
    else:
        src.rename(dst)
    return dst


def cmd_new(a) -> None:
    prefix = a.prefix.upper()
    if not re.fullmatch(r"(?:[A-Z]+-)*[A-Z]+", prefix):
        sys.exit(f"bad prefix {a.prefix!r}: letters, optionally in two parts (FEAT, FEAT-MKT)")
    item_id = next_id(prefix)
    folder = IDEAS if a.idea else WORK
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"{item_id}-{slug(a.title)}.md"
    tags = "".join(f"\n  - {t}" for t in a.tag) or "\n  - (none)"
    due = f"- Due: {a.due}\n" if a.due else ""
    why = a.why or "(the human's words, with the date)"
    path.write_text(
        f"# {item_id} {a.title}\n\n"
        f"- Status: {'proposed' if a.idea else 'planned'}\n"
        f"- Priority: {a.priority}\n"
        f"- Milestone: {a.milestone}\n"
        f"{due}"
        f"- Tags:{tags}\n"
        f"- Why:\n  - {why}\n"
        f"- Done when:\n  - (a check anyone can run: a command and its output, a test name, or what the screen shows)\n"
        f"- Tasks:\n  - [ ] \n"
    )
    print(item_id if a.print_id else rel(path))


def cmd_done(a) -> None:
    path = find(a.id)
    word = "dropped" if a.dropped else "done"
    note = f" — {a.note}" if a.note else ""
    set_status(path, f"{word} {dt.date.today().isoformat()}{note}")
    print(rel(move(path, DONE)))


def cmd_promote(a) -> None:
    path = find(a.id)
    if path.parent != IDEAS:
        sys.exit(f"{a.id} is not in ideas/ ({rel(path)})")
    set_status(path, "planned")
    print(rel(move(path, WORK)))


def cmd_park(a) -> None:
    path = find(a.id)
    if path.parent == MILESTONES:
        sys.exit(f"{a.id} is a milestone")
    set_status(path, f"parked {dt.date.today().isoformat()}")
    print(rel(move(path, IDEAS)))


def cmd_find(a) -> None:
    for p in all_items().get(a.id.upper()) or [find(a.id)]:
        print(rel(p))


def cmd_list(a) -> None:
    folders = {"work": [WORK], "ideas": [IDEAS], "done": [DONE]}.get(a.folder, [WORK, IDEAS])
    for folder in folders:
        for p in item_files(folder):
            item_id = FILE_RE.match(p.name).group(1)
            print(f"{item_id}\t{(field(p, 'Status') or '?')[:30]}\t{title_of(p)}")


def cmd_ids(a) -> None:
    want = a.prefix.upper() if a.prefix else None
    for i in sorted(all_items()):
        if not want or split_id(i)[0] == want:
            print(i)


def lint_item(p: Path, folder_name: str | None) -> list[str]:
    problems = []
    m = FILE_RE.match(p.name)
    if not m:
        return [f"{rel(p)}: name must be <ID>-<lowercase-slug>.md, e.g. FEAT-001-add-dark-mode.md"]
    lines = p.read_text().splitlines()
    head = HEAD_RE.match(lines[0]) if lines else None
    if not head or head.group(1) != m.group(1):
        problems.append(f"{rel(p)}:1: first line must be '# {m.group(1)} <title>'")
    for n, line in enumerate(lines, 1):
        if line.startswith("\t"):
            problems.append(f"{rel(p)}:{n}: indent with two spaces, not tabs")
            break
    if folder_name is None:  # a milestone: free-form below the heading
        return problems
    status = field(p, "Status")
    if status is None:
        problems.append(f"{rel(p)}: missing '- Status:' line")
    elif not status.lower().startswith(FOLDER_STATUSES[folder_name]):
        problems.append(f"{rel(p)}: status '{status[:40]}' doesn't belong in {folder_name}/ "
                        f"(allowed here: {', '.join(FOLDER_STATUSES[folder_name])})")
    for n, line in enumerate(lines, 1):
        if line.startswith("- Due:") and not DUE_RE.match(line):
            problems.append(f"{rel(p)}:{n}: write the due date as '- Due: YYYY-MM-DD'")
        elif line.startswith("- Due:"):
            try:
                dt.date.fromisoformat(line.split(":", 1)[1].strip())
            except ValueError:
                problems.append(f"{rel(p)}:{n}: '{line.strip()}' is not a real date")
    return problems


def body_lines(path: Path) -> list[tuple[int, str]]:
    """Numbered lines after an optional front-matter block (--- ... ---) an outliner may add."""
    lines = path.read_text().splitlines()
    start = 0
    if lines and lines[0] == "---" and "---" in lines[1:]:
        start = lines.index("---", 1) + 1
    return [(n + 1, lines[n]) for n in range(start, len(lines))]


def lint_next(found: dict[str, list[Path]]) -> list[str]:
    """NEXT.md is edited by moving whole lines: one row per line, unnumbered, plain text."""
    problems = []
    for n, line in body_lines(NEXT):
        if not line.strip():
            continue
        where = f"docs/NEXT.md:{n}"
        if not re.match(r"^\t*- \S", line):
            problems.append(f"{where}: every line must be one row starting with '- ' (no wrapped lines, no headings)")
        elif re.match(r"^\t*- \d+\\?[.)] ", line):
            problems.append(f"{where}: don't number rows; position is the rank")
        if "\\" in line:
            problems.append(f"{where}: remove the backslash (outliners add them on save; plain text only)")
        for m in ID_RE.finditer(line):
            item_id = m.group(1) + m.group(2)
            if item_id not in found:
                problems.append(f"{where}: {item_id} has no item file")
    return problems


def lint() -> list[str]:
    problems: list[str] = []
    found = all_items()
    for item_id, paths in sorted(found.items()):
        if len(paths) > 1:
            problems.append(f"{item_id} has {len(paths)} files: " + ", ".join(rel(p) for p in paths))
    for folder_name, folder in (("work", WORK), ("ideas", IDEAS), ("done", DONE), (None, MILESTONES)):
        if folder.is_dir():
            for p in sorted(folder.glob("*.md")):
                if p.name != "README.md":
                    problems += lint_item(p, folder_name)
    if NEXT.exists():
        problems += lint_next(found)
    else:
        problems.append("docs/NEXT.md is missing")
    return problems


def overdue(today: dt.date | None = None) -> list[tuple[str, str, Path]]:
    """Open items (work or ideas) whose '- Due:' date is today or earlier."""
    today = today or dt.date.today()
    hits = []
    for folder in (WORK, IDEAS):
        for p in item_files(folder):
            m = DUE_RE.search(p.read_text())
            try:
                when = dt.date.fromisoformat(m.group(1)) if m else None
            except ValueError:
                continue  # lint reports it
            if when and when <= today:
                hits.append((m.group(1), FILE_RE.match(p.name).group(1), p))
    return sorted(hits)


def cmd_due(_a) -> None:
    for when, item_id, p in overdue():
        print(f"DUE {when}: {item_id} {title_of(p)}  ({rel(p)})")


def cmd_lint(_a) -> None:
    problems = lint()
    for p in problems:
        print(p, file=sys.stderr)
    if problems:
        sys.exit(f"backlog.py lint: {len(problems)} problem(s)")
    print(f"backlog.py lint: OK ({sum(len(v) for v in all_items().values())} item files, NEXT.md)")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("next-id", help="next free ID for a prefix")
    p.add_argument("prefix", nargs="?", default="FEAT")
    p.set_defaults(func=lambda a: print(next_id(a.prefix.upper())))
    p = sub.add_parser("ids", help="every ID in use")
    p.add_argument("prefix", nargs="?")
    p.set_defaults(func=cmd_ids)
    p = sub.add_parser("new", help="create an item file")
    p.add_argument("prefix")
    p.add_argument("title")
    p.add_argument("--idea", action="store_true", help="file it in ideas/ (nobody has committed to it)")
    p.add_argument("--priority", default="P2")
    p.add_argument("--milestone", default="unassigned")
    p.add_argument("--tag", action="append", default=[])
    p.add_argument("--why")
    p.add_argument("--due", type=lambda s: dt.date.fromisoformat(s).isoformat(), help="YYYY-MM-DD")
    p.add_argument("--print-id", action="store_true")
    p.set_defaults(func=cmd_new)
    p = sub.add_parser("done", help="mark done (or --dropped) and move to done/")
    p.add_argument("id")
    p.add_argument("--dropped", action="store_true")
    p.add_argument("--note")
    p.set_defaults(func=cmd_done)
    p = sub.add_parser("promote", help="move an idea into docs/work/")
    p.add_argument("id")
    p.set_defaults(func=cmd_promote)
    p = sub.add_parser("park", help="move an item back to ideas/")
    p.add_argument("id")
    p.set_defaults(func=cmd_park)
    p = sub.add_parser("find", help="print an item's path")
    p.add_argument("id")
    p.set_defaults(func=cmd_find)
    p = sub.add_parser("list", help="ID, status and title of open items")
    p.add_argument("folder", nargs="?", choices=["work", "ideas", "done"])
    p.set_defaults(func=cmd_list)
    sub.add_parser("lint", help="check item files and NEXT.md").set_defaults(func=cmd_lint)
    sub.add_parser("due", help="open items whose due date has come").set_defaults(func=cmd_due)
    a = ap.parse_args()
    a.func(a)


if __name__ == "__main__":
    main()
