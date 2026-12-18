# Work items

One Markdown file per piece of work, plus one short ranked list. Parallel
sessions each touch their own item file, so they don't collide, and a session
reads only the list and the item it's working on.

## Where things are

| Place | What it holds |
| --- | --- |
| [`../NEXT.md`](../NEXT.md) | The short ranked list. Read it at the start of a session. The top row is next. |
| `docs/work/<ID>-<slug>.md` | Committed work: planned, in progress or blocked. |
| [`ideas/`](ideas/) | Ideas and parked work. Agents never start these; only the human promotes one. |
| [`done/`](done/) | Finished and dropped items, kept as the record of why. |
| [`../milestones/`](../milestones/) | Optional release stages, each with its exit criteria. |

[`Scripts/backlog.py`](../../Scripts/backlog.py) makes IDs, moves files
between folders and checks everything (`--help` lists the commands).

## How NEXT.md is written

`NEXT.md` is meant to be re-ranked by hand: drag rows in an outliner such as
[Bike](https://www.hogbaysoftware.com/bike/), or move a line with
Option+Up and Option+Down in VS Code (Alt+Up/Down elsewhere). Moving whole
lines is only safe if every row is exactly one line, so the format is strict:

- **Each row is one line starting with `- `, and never wraps.** Outliners join
  a wrapped line onto the one above without a space, and moving one line of a
  wrapped row tears it in half. Let your editor soft-wrap the display instead.
- **Rows aren't numbered.** Position is the rank. Numbers go out of order the
  moment a row moves, and outliners escape `1.` to `1\.` on save.
- **Plain text only, no backslashes.** Outliners escape or drop Markdown
  characters; a backslash in the file usually means one just did.
- **Row shape:** ID and short name — who — `Ready` or `Waits on: …`, then a
  sentence or two. Who is `You` (only the human can do it), `Agent` (any agent,
  alone on this machine) or `Agent + device` (needs a real phone, tablet or a
  second computer). A row for the human may have no ID.
- The first row may be a header saying who ranked the list and when.
- An indented child row (one tab) may carry a short note under a row.
- An outliner may add a `---` front-matter block at the top. Leave it; lint
  skips it.

`python3 Scripts/backlog.py lint` checks this and names the line number. When
a row's work is finished, delete the row; the item file keeps the history.

## Every change starts from an item

Before building anything, even a small fix asked for in a voice note:

1. Find the item (`python3 Scripts/backlog.py find FEAT-001`, or search
   `docs/work/`), or make one:
   `python3 Scripts/backlog.py new FEAT "Title" --why "..."`. Add `--idea` for
   something nobody has committed to yet. Never invent an ID by hand.
2. Put the human's words, with the date, under **Why**. Under **Done when**,
   write how anyone can check it's done: a command and its output, a test
   name, or what the screen shows.
3. Size the plan to the work. A small fix needs only Why and Done when.
   Anything bigger than one session gets a **Plan** before any code (below).
4. Commit the item file with the work, and name the ID in the commit message.
   The `commit-msg` hook refuses a message without one; write `[no-item]` only
   for pure housekeeping (a typo, a version bump).
5. When it's finished, `python3 Scripts/backlog.py done FEAT-001`, and delete
   its row from `NEXT.md` in the same commit.

## An item file

```markdown
# FEAT-001 Add a dark mode

- Status: in progress
- Priority: P2
- Milestone: MILE-001 first users
- Due: 2027-03-01
- Tags:
  - ui
- Why:
  - Sam, 2026-12-18: "the white screen is blinding at night."
- Done when:
  - With the system in dark mode every screen is dark, and the contrast test passes.
- Tasks:
  - [x] Agree the plan
  - [ ] Step 1: colour tokens
- Plan:
  - (optional; see below)
```

- **Status** starts with a word that matches the folder: `planned`,
  `in progress` or `blocked` in `docs/work/`; `proposed` or `parked` in
  `ideas/`; `done` or `dropped` in `done/`. Words after it are free
  (`done 2026-12-18 — shipped in 1.2`).
- **Priority** is P0 (drop everything) to P3 (someday).
- **Milestone** names a file in `docs/milestones/`, or says `unassigned`.
- **Due** is optional: see below.
- Add other fields when useful: `Refs`, `Related`, `Blocked by`, `Notes`.
- Indent with two spaces, never tabs.
- **Keep it short.** The item says what and why, what was decided, and what is
  left. Build logs, timings and test runs go in commit messages. An item that
  turns into a lab notebook stops being read.

## Due dates

Some work belongs to a date: renew a certificate, refresh a yearly data table,
check a price before a launch. Give the item a `- Due: YYYY-MM-DD` line and
leave it in `docs/work/` (or `ideas/`). From that day on, every commit prints
it as a reminder, without blocking, until it's done or the date moves. No
calendar or reminder app needed; `python3 Scripts/backlog.py due` lists them.

For a yearly job, mark it done and make next year's item with
`new ... --due` in the same commit.

## A plan, for anything bigger than one session

After Dan Romero's [plan prompt](https://danromero.org/prompts/plan); the
working prompt is [`prompts/plan.md`](../../prompts/plan.md). Add a `- Plan:`
section before writing code:

- **Decided:** every open question with its answer, who decided it and when
  (the human's words, or "agent's pick" with a one-line reason).
- **Not doing:** what's left out on purpose.
- **Steps:** each can ship on its own, names the files it owns, and has its
  own Done when. Steps that don't share files can run in parallel sessions.
- **Cold read:** before the human approves, a fresh agent with no other
  context reads the item and lists every question it would need answered
  before step 1. Fix the plan until it has none.

## IDs

`PREFIX-NNN`, never reused or renumbered; `next-id` scans every folder,
including `done/`. Suggested prefixes: `FEAT` feature, `BUG`, `DOCS`, `INFRA`
build and tooling, `CHORE`, `PERF`, `MAINT` recurring upkeep, `RSCH` research
(ends in a written recommendation), `DSGN` design. A prefix may have two parts
(`FEAT-MKT-001`), so in scripts match IDs with `(?:[A-Z]+-)+\d{3}`.

## Checks

- `python3 Scripts/backlog.py lint`: file names, first lines, statuses
  against folders, due-date format, duplicate IDs, every ID in `NEXT.md` has a
  file, and NEXT.md's one-row-per-line format.
- `.githooks/pre-commit` runs lint when a commit touches these files, and
  prints due items on every commit.
- `.githooks/commit-msg` refuses a commit message with no item ID.
- CI runs lint on every push and pull request.

A fresh clone turns the hooks on with `git config core.hooksPath .githooks`.
