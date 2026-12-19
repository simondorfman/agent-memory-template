# agent-memory-template

[![checks](https://github.com/simondorfman/agent-memory-template/actions/workflows/checks.yml/badge.svg)](https://github.com/simondorfman/agent-memory-template/actions/workflows/checks.yml)

A memory layer for building software with coding agents (Claude Code, Codex,
Cursor and the rest): a short ranked list of what's next, one file per work
item, and specs, decisions and lessons that outlive any one session. Plain
Markdown, one Python script with no dependencies, and git hooks and CI that
enforce the rules, because agents and people both forget rules written only
in prose.

Copy it, replace the placeholders, and your agents start every session from
the same small, current context.

## What's in it

```
AGENTS.md              the rules, for every agent (CLAUDE.md imports it)
docs/
  NEXT.md              short ranked list: the only doc a session reads first
  work/                one file per committed work item
    ideas/             ideas and parked work; only the human promotes these
    done/              finished and dropped items, kept as the record of why
  milestones/          optional release stages with exit criteria
  specs/               what should be true: load-bearing constraints
  adrs/                decisions and why, so they aren't undone by accident
  lessons/             hard-won debugging and workflow memory
prompts/               plan an item, re-rank NEXT.md, sort a voice note
Scripts/backlog.py     new, find, done, promote, park, list, due, lint
.githooks/             lint on commit; refuse commits with no item ID
.github/workflows/     the same lint in CI, plus a Markdown link check
```

## The loop

1. **Ask.** Tell the agent what you want, even as a rambling voice note. It
   finds or writes the item file first: your words under Why, a checkable
   Done when.
2. **Plan big things.** Anything bigger than one session gets a plan in its
   item, "cold read" by a fresh agent until it has no questions left, and
   your OK before any code.
3. **Build.** The agent works the top Ready row of `NEXT.md`, commits with
   the item ID (the hook insists), and updates the spec, ADR or lesson in
   the same commit when one changed.
4. **Close.** `backlog.py done ID` moves the item to `done/`, and its row
   leaves `NEXT.md`.
5. **Re-rank.** You drag rows in `NEXT.md`, in an outliner or with
   Option+arrow in VS Code, or ask an agent to re-rank and report
   ([`prompts/rank.md`](prompts/rank.md)), with its pick on every decision
   it leaves you.

Parallel sessions each take their own item, or plan steps that don't share
files, in their own git worktrees. Switching agents needs no handoff note:
`NEXT.md` and the item files are the handoff. The details are in
[`AGENTS.md`](AGENTS.md) and [`docs/work/README.md`](docs/work/README.md).

## Setup

Click **[Use this template](https://github.com/simondorfman/agent-memory-template/generate)**
at the top of this page to make your own repo. It starts with one commit
holding this template, and GitHub shows "generated from" with a link back
here. Then clone your new repo and turn the hooks on:

```sh
git clone https://github.com/YOU/my-project.git
cd my-project
git config core.hooksPath .githooks   # once per clone: clones never carry it
python3 Scripts/backlog.py lint       # backlog.py lint: OK
```

Without GitHub, clone this repo and start a fresh history:
`git clone --depth 1 https://github.com/simondorfman/agent-memory-template.git my-project`,
then `rm -rf .git && git init` inside it.

Then:

- [ ] Replace the placeholders: `PROJECT_NAME`, `PRODUCT_NAME`, `OWNER_NAME`,
      `<YEAR>` and the `<<BUILD_COMMAND>>`-style commands. Find what's left
      with `grep -rnE 'PROJECT_NAME|PRODUCT_NAME|OWNER_NAME|<<[A-Z_]+>>|<YEAR>|YYYY-MM-DD' . --exclude-dir=.git`.
- [ ] Rewrite [`docs/specs/00-product-principles.md`](docs/specs/00-product-principles.md)
      and [`01-product-brief.md`](docs/specs/01-product-brief.md). These are
      the highest-leverage edits.
- [ ] Fill in the commands, standing rules and product constraints in
      [`AGENTS.md`](AGENTS.md), and pick one of its two pushing options.
- [ ] Replace the example items, milestone and `NEXT.md` rows with your own
      (`python3 Scripts/backlog.py new FEAT "Title"`). Delete
      `docs/milestones/` if you don't ship in stages.
- [ ] **Choose your project's license.** The [`LICENSE`](LICENSE) here is
      MIT, which makes a project open source. For a closed project, delete
      it or replace it with your own notice.
- [ ] Point the README's checks badge at your repo, or delete it, and
      start `CHANGELOG.md` over (or delete it).
- [ ] Check `.gitignore` covers your build output and secrets before your
      first commit. The hook wants an item ID in every commit message;
      `[no-item]` is fine for the set-up commit.
- [ ] Optional: a line in your README such as "Built with
      [agent-memory-template](https://github.com/simondorfman/agent-memory-template)".

**Agents:** Claude Code reads `CLAUDE.md`, which imports `AGENTS.md`. Codex
and Cursor read `AGENTS.md` directly. Cursor now supports `AGENTS.md`
natively, so v2 drops the old `.cursorrules` pointer.

**Upgrading from v1:** the single `docs/backlog.md` outline and the web viewer
are gone. Split the old backlog into item files with a script, and check
the result line by line ([lesson 0004](docs/lessons/0004-keep-planning-files-lean-and-check-bulk-edits.md)).

## Six months in

This template comes out of one real project: a Mac and iPhone app I've been
building since June 2026, almost entirely by talking to coding agents. Most
days that's Claude Code, and Codex when my weekly Claude allowance runs out.
I'm one person on two $20-a-month plans, and I mostly use the mid-tier models
so the allowance lasts the week.

By mid-December the project had:

- **2,181 commits** in six and a half months
- **about 186,000 lines of Swift**, with more than 2,500 automated tests in
  its core package
- **73 decision records, 63 lessons, 29 specs and 59 research notes**
- **510 work items** filed, from one-line bugs to multi-week features

I'm not a large team, and much of that code exists because the agents write
quickly and I ask for a lot. What I'm proudest of is that the project still
holds together. That's mostly down to the memory layer this template
describes. Lessons in particular keep paying off: the agent hits a familiar
symptom, finds the lesson from two months ago, and skips a day of debugging
it already did once.

**What broke was the backlog.** Version 1 kept every item in one Markdown
outline, tab-indented so I could browse it in an outliner app. Six months
later that file was about 220,000 tokens: bigger than any agent's working
memory, while the rules still said "read the backlog at the start of every
session." Agents quietly searched it instead. Parallel sessions all edited
the same file and collided when merging. The outliner changed its save
format and began damaging the file. There was a helper script for editing it
safely, but the rule to use it lived in prose, and prose gets forgotten.

**Version 2 changes the shape, not the idea:**

- one Markdown file per work item, with `ideas/` and `done/` folders beside
  them;
- a short ranked `NEXT.md` that is the only thing a session must read. I
  still re-rank it by dragging rows in my outliner, or with Option+arrow in
  VS Code; the format is one row per line so that keeps working, and lint
  checks it;
- git hooks and CI that enforce the rules, since agents and people both
  forget. A commit without an item ID is refused, and an item with a due
  date nags on every commit until it's done;
- for anything bigger than one session, a plan written before the code and
  "cold read" by a fresh agent until it has no questions left.

Several of these ideas come from Dan Romero's published prompts (credits
below). Moving a 263-item backlog over took one session and a script that
compared every line before and after: 6,648 lines in, 6,648 out. The
finished-work archive followed the same way (5,302 lines, none lost), and a
first sweep found 17 items that had been built but never marked done. The
hand-written handoff notes I used to write when switching between Claude and
Codex went too: the repo is the handoff now.

## Credits

- **Dan Romero**'s published prompts shaped v2. His
  [proceed prompt](https://danromero.org/prompts/proceed) separates committed
  work from ideas and ends every report with the agent's pick on each open
  decision: the `ideas/` folder and [`prompts/rank.md`](prompts/rank.md)
  follow it. His [plan prompt](https://danromero.org/prompts/plan) settles
  every decision before code and has a fresh agent cold-read the plan:
  [`prompts/plan.md`](prompts/plan.md) follows it. His
  [Mac mini agent hub](https://danromero.org/prompts/mac-mini-agent-hub)
  sets up an always-on machine for agent sessions in worktrees. Read the
  originals.
- [Bike](https://www.hogbaysoftware.com/bike/), the outliner I rank
  `NEXT.md` in, and the reason its format rules exist.

## License

Two separate things:

- **This template** is [MIT](LICENSE): reuse it freely.
- **Your project's license** is your choice. The inherited `LICENSE` is only
  an example; MIT makes your project open source. If it's proprietary,
  delete `LICENSE` (no license means all rights reserved) or replace it with
  your own notice.
