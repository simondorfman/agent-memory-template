# Backlog triage prompt

Use this when the backlog has drifted — stale items, fuzzy priorities,
duplicates, things already done but not closed. Fill in the `<<…>>`
placeholders and delete this header before pasting.

---

Read `AGENTS.md` first, then `docs/backlog.md` and `docs/README.md`.

Groom `docs/backlog.md`. **Propose changes first as a summary; don't edit
the file until I approve.**

Do this:

1. **Find dead/done items.** Anything already implemented or no longer
   relevant → propose closing (cut to `docs/backlog-completed.md`) or
   dropping, with a one-line reason.
2. **Check priorities.** Flag items whose `Priority` looks wrong given the
   current focus: `<<CURRENT_FOCUS>>`. Suggest a re-order (the file is
   ordered top-to-bottom by priority).
3. **Find duplicates / overlaps.** Suggest merges, keeping the
   lower-numbered stable ID.
4. **Find oversized items.** Anything that's really several pieces →
   suggest splitting into separate items with their own IDs.
5. **Spot gaps.** Work implied by the specs/ADRs but missing from the
   backlog → propose new items (with `Why` and `Tasks`).
6. **Check format.** Every item should have `Status`, `Priority`, `Why`,
   and `Tasks`. Flag malformed items. Remember: IDs are stable — never
   renumber existing items.

Output a tidy proposal: items to close, re-prioritise, merge, split, and
add — each with a short reason. After I approve, apply the edits, keeping
the tab-indented outline format intact (one TAB per level).
