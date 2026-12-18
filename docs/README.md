# Docs

The project's durable memory: what should be true, why it was decided, what
bit us before, and what's next. Written for a solo developer working with
coding agents, so it stays short enough to be read.

> Replace this paragraph with one sentence about **your** project.

## What belongs where

| Location | Purpose |
| --- | --- |
| [`NEXT.md`](NEXT.md) | The short ranked list of what's next. Read every session. |
| [`work/`](work/) | One file per work item; `ideas/` and `done/` beside them. Rules in [`work/README.md`](work/README.md). |
| [`milestones/`](milestones/) | Optional release stages and their exit criteria. |
| [`specs/`](specs/) | Load-bearing product and implementation constraints. |
| [`adrs/`](adrs/) | Decisions, the alternatives, and why. |
| [`lessons/`](lessons/) | Hard-won debugging and workflow memory. |

Only `NEXT.md` is read up front. Everything else is searched when it's
relevant: specs before architectural work, lessons before debugging, ADRs
before undoing something that looks deliberate.

Add other folders when you need them, not before: `research/` (written
recommendations), `runbooks/` (operational procedures), `scenarios/`
(repeatable manual test runs).

## Maintenance rules

- Update a spec in the **same commit** as the change that alters intended
  behaviour.
- Add or supersede an ADR when direction changes. Don't rewrite old ones;
  mark them `Superseded` and add a new one.
- Add a lesson when something was subtle, costly or likely to recur, not
  for every small bug.
- Keep work items current with the work, and close them when they're done.
