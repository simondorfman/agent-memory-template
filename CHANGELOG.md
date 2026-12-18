# Changelog

## v2.0 (2026-12-18)

What six months of daily use changed. The story is in the README.

- **One file per work item** in `docs/work/`, with `ideas/` and `done/`
  beside it, replacing the single `docs/backlog.md` outline and
  `docs/backlog-completed.md`.
- **`docs/NEXT.md`**, a short ranked list and the only doc a session reads
  first. One unnumbered row per line, so it can be re-ranked in an outliner
  or with Option+arrow in VS Code.
- **`Scripts/backlog.py`** (standard-library Python): `new`, `find`, `done`,
  `promote`, `park`, `list`, `ids`, `next-id`, `due`, `lint`.
- **Enforced rules:** a pre-commit hook lints work items and prints due
  items; a commit-msg hook refuses commits with no item ID; CI runs lint and
  a Markdown link check.
- **Due dates** on items, for dated and yearly jobs.
- **Optional milestones** in `docs/milestones/`.
- **Shorter `AGENTS.md`**, with standing rules, worktrees for parallel
  sessions, and a choice of who pushes. `CLAUDE.md` now imports it with
  `@AGENTS.md`.
- **Three credited prompts** (`plan`, `rank` with a sweep, `brain-dump`)
  replace the old ones.
- **Three seed lessons** that apply to any project.
- **Removed:** the web docs viewer, the launchd example and `.cursorrules`
  (Cursor reads `AGENTS.md` natively).

## v1 (2026)

The first version: specs, ADRs, lessons, a tab-indented backlog outline and
a read-only web viewer.
