# Specs

Specs are **load-bearing constraints**. They describe desired behavior,
product philosophy, boundaries, and acceptance criteria. They are not a
changelog and not implementation notes — they describe what *should* be
true, so a coding assistant can check its work against them.

## How to use specs

- Read the relevant spec(s) before implementation or architectural work.
- Update the spec in the **same change** when implementation
  intentionally changes the desired behavior.
- Treat hard invariants as constraints for future coding sessions, not
  suggestions.
- Keep decision *history* in [`../adrs/`](../adrs/) and debugging memory
  in [`../lessons/`](../lessons/).

## Index

| Spec                                              | Purpose                                              |
| ------------------------------------------------- | ---------------------------------------------------- |
| [00 Product Principles](00-product-principles.md) | The non-negotiables: what the product is and isn't   |
| [01 Product Brief](01-product-brief.md)           | What you're building, for whom, and the core flows   |
| [02 Architecture](02-architecture.md)             | High-level shape, boundaries, and key components     |

Add numbered specs as the project grows (`03-…`, `04-…`). Numbers are for
ordering, not strict sequence — keep `00` as principles.

## Template

Use [template.md](template.md) for new specs. The skeleton:

- **Intent** — what this area is for, in a sentence or two.
- **Boundaries** — what is explicitly in and out of scope.
- **Current reality** — how it works today (delete once it matches desired).
- **Desired behavior** — what should be true.
- **Constraints** — hard invariants future work must not break.
- **Anti-patterns** — things to actively avoid.
- **Open questions** — unresolved decisions (link to ADRs when decided).
- **Acceptance criteria** — how you'd know it's correct.
- **Related files** — pointers into the codebase.
- **Notes** — anything else.
