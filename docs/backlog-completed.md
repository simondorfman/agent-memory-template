# Completed & dropped backlog

Archive of finished and dropped items, **newest first**. When an item in
[`backlog.md`](backlog.md) reaches Status `completed` or `dropped`, cut it
from that file and paste it here, directly below this README, above any
older entries.

For each archived item add:

- `Closed:` — the date (YYYY-MM-DD) it was completed or dropped.
- `Closing commit:` — for completed items, the git short hash that landed
  it. A commit can't reference its own hash, so the implementation commit
  archives the item with `Closing commit: pending`, and a small follow-up
  commit fills in the real hash. The recorded hash should always point at a
  reachable commit.

This file is append-only history; it is not parsed by the docs viewer's
backlog tree (that view reads `backlog.md` only). Keeping completed work
out of `backlog.md` keeps the active view focused.

---

<!-- Paste completed/dropped items below, newest first. Example shape:

- FEAT-000 Example finished item
	- Closed: 2026-01-15
	- Closing commit: abc1234
	- Why:
		- …
	- Notes:
		- …
-->
