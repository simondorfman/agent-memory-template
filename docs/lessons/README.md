# Lessons Learned

Lessons capture debugging and workflow memory so humans and coding agents
don't repeatedly rediscover the same failure modes.

This is intentionally lightweight. Add a lesson when something was subtle,
costly, surprising, or likely to recur. **Do not** add a lesson for every
small bug.

## When to read lessons

- Before a major debugging session.
- Before refactors or toolchain/build work in an area that has bitten you
  before.
- When symptoms look familiar but the cause isn't obvious.

## When to add a lesson

- A bug took real investigation to diagnose.
- The root cause was not obvious from the code.
- A build/tooling/config assumption surprised you (or the agent).
- A workaround is load-bearing and future work might remove it casually.
- The fix changes how future work should be approached.

## Status values

- `Active` — still relevant.
- `Resolved` — historical, but useful context.
- `Superseded` — replaced by newer guidance.

## Index

| Lesson                                       | Status | Tags             |
| -------------------------------------------- | ------ | ---------------- |
| [0001](0001-example-lesson.md)               | Active | process, example |
| [0002](0002-say-which-build-is-running.md)   | Active | builds, testing, handoff |
| [0003](0003-make-important-rules-checks.md)  | Active | process, hooks, ci, agents |
| [0004](0004-keep-planning-files-lean-and-check-bulk-edits.md) | Active | docs, backlog, migrations |

## Template

Use [template.md](template.md) for new lessons.
