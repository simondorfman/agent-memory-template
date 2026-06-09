# Implementation prompt

Use this to hand a single backlog item to a coding assistant. Fill in the
`<<…>>` placeholders and delete this header before pasting.

---

Read `AGENTS.md` first, then the docs it points to.

We're implementing backlog item **`<<ITEM_ID>>`** from `docs/backlog.md`.

Before writing code:

1. Read the item's `Why`, `Tasks`, and `Refs` in `docs/backlog.md`.
2. Read the specs it references (and any obviously related spec in
   `docs/specs/`). Treat them as load-bearing constraints, not
   suggestions.
3. Skim `docs/adrs/` for any decision that constrains this area, and
   `docs/lessons/` for known hazards.
4. If the spec and the desired change disagree, **stop and tell me** —
   we update the spec first, then implement.

While implementing:

- Make the smallest change that satisfies the item. Don't bundle an
  unrelated refactor with a behavior change — split them into separate
  commits.
- Keep the build and tests green.
- Match the surrounding code's style and conventions.

When done, in the **same commit** (unless trivial):

- Update the item's `Tasks` checkboxes in `docs/backlog.md`. If the item
  is fully complete, cut it to `docs/backlog-completed.md` with a
  `Closed:` date. Leave its `Closing commit:` as `pending` for now — a
  commit can't contain its own hash, so fill it in with a small follow-up
  commit once this one has landed and you know the hash.
- Update any spec whose desired behavior intentionally changed.
- Add an ADR if a decision changed direction; add a lesson if you solved
  something subtle that future work could trip on again.

Then show me the diff and a one-line summary of what landed and how you
verified it (build/tests/manual check). Do not push to any remote unless
I ask.

Constraints for this task: `<<ANY_EXTRA_CONSTRAINTS>>`
