# Agent guidance

The rules for every coding agent on PROJECT_NAME (Claude Code, Codex, Cursor
and the rest). `CLAUDE.md` imports this file; the others read it directly.

> **Set-up note:** replace `PROJECT_NAME` and `OWNER_NAME`, fill in the
> commands and standing rules, and delete what doesn't apply. Keep it short:
> long guidance gets skimmed.

## Start here

Read this file and [`docs/NEXT.md`](docs/NEXT.md), the short ranked list.
That's all a session reads up front. The rest is searched when relevant:

- the item you're working on: `python3 Scripts/backlog.py find ID`, and the
  rules in [`docs/work/README.md`](docs/work/README.md);
- [`docs/specs/`](docs/specs/) before an architectural change: they're
  load-bearing constraints, not background;
- [`docs/adrs/`](docs/adrs/) for why things are the way they are, and
  [`docs/lessons/`](docs/lessons/) before major debugging or build work.

## How we work

- **Every change starts from an item**, even a one-line request in a voice
  note: find its file in `docs/work/` or make one with
  `python3 Scripts/backlog.py new`, with the human's words under Why and a
  checkable Done when. A long brain dump becomes several items
  ([`prompts/brain-dump.md`](prompts/brain-dump.md)).
- **A big change gets a plan first.** Anything bigger than one session gets a
  Plan in its item, cold-read by a fresh agent and approved by the human
  before any code ([`prompts/plan.md`](prompts/plan.md)).
- **Agents don't start ideas.** Only the human promotes an item from
  `docs/work/ideas/`. When nothing in `NEXT.md` is ready for an agent, suggest
  up to three ideas to promote, each with a first step.
- **Every open decision comes with your pick** and a one-line reason, so the
  human can answer in a word.
- **Keep the memory current, in the same commit as the work:** tick the
  item's tasks, update a spec whose behaviour changed, add or supersede an ADR
  when direction changes, add a lesson after a subtle bug. Finished:
  `python3 Scripts/backlog.py done ID` and delete its row from `NEXT.md`.
- **Keep build logs out of items.** Test runs, timings and dead ends go in
  commit messages. The item says what, why, what was decided and what's left.
- **Small, green commits.** One concern per commit; never bundle a refactor
  with a behaviour change. Builds and tests pass after each one.
- **Explain before removing.** Something that looks deliberate probably is:
  check the ADRs and lessons, and raise the conflict rather than override it.

## Git

- `main` is the one trunk. The main checkout works on it directly.
- Parallel sessions (Claude Code side sessions, Codex, Bitrig and the like)
  each work in their own git worktree on a short branch, on their own item or
  on plan steps that don't share files. A branch merges into `main` only on the
  human's word.
- Every commit message names its item ID; the hook refuses one that doesn't
  (`[no-item]` for pure housekeeping). A fresh clone needs
  `git config core.hooksPath .githooks`.
- **Pushing** — keep one of these and delete the other:
  - *The human pushes.* Agents commit locally and never push, open pull
    requests or tag releases unless asked in this session.
  - *The agent pushes `main` after each finished item*, once the checks pass.
    Never force-push; branches, pull requests and tags still need asking.

## Standing rules

The human's permanent rules, for every agent and every session. Write them
here once instead of repeating them each time work moves from one agent to
another: with `NEXT.md` and the item files, there's nothing else to hand
over. The handoff is the repo.

> Replace these examples with your own.

- **Secrets:** never read, type or print passwords, keys or tokens. Scripts
  may use them from the keychain or a git-ignored `.env`.
- **Never in git:** customer data, personal data, large media, anything
  licensed to you but not yours to publish. Scratch work goes in git-ignored
  `build/`.
- **Ask first:** deploys, store submissions, emails or messages to anyone,
  changes to paid services, deleting anything you didn't create.
- **Processes:** stop only processes you started.

## Product constraints

> Replace with the non-negotiables from
> [`docs/specs/00-product-principles.md`](docs/specs/00-product-principles.md),
> e.g. "never delete user data without an undo".

## Build, test, run

```sh
<<BUILD_COMMAND>>
<<TEST_COMMAND>>
<<RUN_COMMAND>>
python3 Scripts/backlog.py lint   # work items and NEXT.md
```
