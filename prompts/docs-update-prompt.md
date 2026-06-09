# Docs update prompt

Use this when code/behavior changed and the docs need to catch up, or
before a change so the spec leads the implementation. Fill in the `<<…>>`
placeholders and delete this header before pasting.

---

Read `AGENTS.md` first, then `docs/README.md`.

The change in question: **`<<WHAT_CHANGED>>`**
(files / area: `<<FILES_OR_AREA>>`).

Bring the durable memory layer back in sync. Specifically:

1. **Specs** (`docs/specs/`): update the spec(s) whose *desired behavior*
   this change affects. The spec describes what should be true, not a
   changelog. If no spec covers this area and it's load-bearing, draft a
   new one from `docs/specs/template.md`.
2. **ADRs** (`docs/adrs/`): if a decision changed direction, add a new
   ADR (don't rewrite old ones — mark the superseded one and link).
   Update the index table in `docs/adrs/README.md`.
3. **Lessons** (`docs/lessons/`): if this change came out of a subtle bug
   or a surprising toolchain/workflow trap, add a lesson from
   `docs/lessons/template.md` and update the index.
4. **Backlog** (`docs/backlog.md`): check off or close any item this
   covers; add follow-up items you discovered.

Rules:

- Keep entries short — memory that will actually get read.
- Don't invent behavior. If you're unsure what the intended behavior is,
  ask me before writing it into a spec.
- Show me the diff grouped by file with a one-line rationale per file.
