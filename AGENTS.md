# Agent Guidance

This is the **canonical** guidance file for working on PROJECT_NAME with
coding assistants. It is the single source of truth: `CLAUDE.md` and
`.cursorrules` are thin pointers back here, so Claude Code, Codex, Cursor,
and any other assistant follow the same rules.

> **Set-up note:** rename `PROJECT_NAME` / `OWNER_NAME` throughout this
> file, and trim any rules that don't apply to your project. Keep it
> short — guidance that's too long gets skimmed.

## Start here (every session)

1. Read this file.
2. Read [`docs/README.md`](docs/README.md) for the documentation map.
3. Read [`docs/specs/`](docs/specs/) before any architectural change.
   Treat specs as load-bearing constraints, not background notes.
4. Consult [`docs/adrs/`](docs/adrs/) for decision history and intent.
5. Consult [`docs/lessons/`](docs/lessons/) before major debugging,
   refactors, or toolchain/build work.
6. Read [`docs/backlog.md`](docs/backlog.md) for current work and
   context.

## Keeping the durable memory layer current

The docs are memory for future you and future agents. Keep them honest:

- Update the relevant **spec** in the same change when implementation
  intentionally changes desired behavior.
- Add or **supersede an ADR** when architectural direction changes (don't
  rewrite old ones).
- Add a **lesson** when you solve a subtle bug or discover a workflow
  hazard future agents should not repeat.
- Update the **backlog** when completing work or discovering new work;
  cut completed/dropped items to `docs/backlog-completed.md`.

## How we work

- **Specs first.** Write or update the spec before architectural
  implementation work. If the spec and a desired change disagree, fix the
  spec first (with the human), then implement.
- **Backlog-driven.** Work flows through `docs/backlog.md`. Pick an item,
  implement it, update its tasks/status.
- **Small, reviewable commits.** One commit, one concern. Do not bundle a
  broad refactor and a behavior change in the same commit — split them.
  Commit titles should match what actually landed.
- **Keep it green.** Builds and tests pass after each coherent step.
- **Match the codebase.** Follow the surrounding style, naming, and
  conventions rather than importing your own.
- **Explain before removing.** Before changing or deleting something that
  looks deliberate, understand why it exists (check ADRs/lessons). Surface
  the conflict instead of silently overriding it.

## Git workflow

- Work directly on the local `main` branch unless the human explicitly
  asks for a branch or PR.
- After each coherent slice: review the diff, run relevant checks, commit
  locally with a clear message.
- **Do not push to any remote, and do not open PRs/issues, unless the
  human explicitly asks in this session.**

## Product constraints

> Replace this section with your project's real non-negotiables (pull them
> from `docs/specs/00-product-principles.md`). Examples of the right
> altitude:
>
> - Preserve <key product behavior>.
> - Never <destructive / irreversible thing the product must not do>.
> - Prefer <preferred approach> over <brittle alternative>.

## Build / test / run

> Replace with the actual commands for this project.

```sh
# build
<<BUILD_COMMAND>>

# test
<<TEST_COMMAND>>

# run
<<RUN_COMMAND>>
```

## Tools

- **Docs viewer** — browse the backlog and docs (incl. from a phone over
  Tailscale): see [`tools/docs-viewer/README.md`](tools/docs-viewer/README.md).
