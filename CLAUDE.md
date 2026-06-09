# Working on PROJECT_NAME (Claude Code)

Canonical assistant guidance lives in [`AGENTS.md`](AGENTS.md).

Claude sessions should read `AGENTS.md` first, then use
[`docs/README.md`](docs/README.md) to find specs, ADRs, lessons, and the
backlog before doing architectural work, migrations, or major debugging.
This file is intentionally a thin pointer so Claude follows the same rules
as Codex, Cursor, and other assistants.

## Git workflow (summary — see AGENTS.md)

Work directly on the local `main` branch unless explicitly told otherwise.
Do not create branches, pull requests, issues, or pushes unless asked.
After each coherent change: review `git diff`, run relevant checks, commit
locally to `main` with a clear message. Do not push to any remote unless
explicitly requested.
