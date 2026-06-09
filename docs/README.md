# Docs

This directory is the **durable memory layer** for the project. It is
optimized for a solo-developer-plus-AI-agent workflow: concise, readable,
and easy to update. Specs, decisions, and lessons live here so a coding
assistant (and future you) can rebuild context quickly at the start of
any session.

> Replace this paragraph with one sentence describing **your** project,
> then keep the structure below.

## Read order for coding agents

1. [Specs](specs/) — desired behavior and constraints.
2. [ADRs](adrs/) — architectural decisions and *why* they were made.
3. [Lessons](lessons/) — debugging and workflow memory.
4. [Backlog](backlog.md) — open work and session context. Completed
   items are cut to [backlog-completed.md](backlog-completed.md).

## What belongs where

| Location                     | Purpose                                                                                  |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| `docs/specs/`                | Load-bearing product and implementation constraints for future work                      |
| `docs/adrs/`                 | Architecture decisions, alternatives, tradeoffs, and consequences                        |
| `docs/lessons/`              | Hard-won debugging lessons and workflow hazards                                          |
| `docs/backlog.md`            | Active backlog and session context (tab-indented outline)                                |
| `docs/backlog-completed.md`  | Archive of completed/dropped backlog items                                               |

You can grow this set as the project needs it. Other useful folders, to
add only when you actually need them: `audits/` (current-state mirrors of
load-bearing flows), `scenarios/` (repeatable manual test runs),
`business/` (pricing/licensing/distribution context), and `runbooks/`
(operational procedures). Don't create empty folders up front.

## Maintenance rules

- Update specs when intended behavior changes — **in the same change** as
  the implementation that changed it.
- Add or supersede an ADR when architectural direction changes. Don't
  rewrite old ADRs; mark them `Superseded` and add a new one.
- Add a lesson when a subtle bug, toolchain hazard, or workflow trap is
  solved. Not for every small bug — only the costly, surprising, or
  likely-to-recur ones.
- Update the backlog when work is completed or newly discovered; cut
  finished items to `backlog-completed.md`.

Keep entries short. The goal is memory that future humans and agents will
actually read.
