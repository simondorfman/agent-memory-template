# 02: Architecture

Status: Draft
Owner: OWNER_NAME
Last updated: YYYY-MM-DD

> The map of how the system is put together: the big pieces, their
> responsibilities, and the boundaries between them. Keep it at a level
> someone can hold in their head. Replace everything below.

## Intent

- One paragraph: the overall shape of the system and the single most
  important architectural idea.

## Components

| Component      | Responsibility                          | Notes / boundaries        |
| -------------- | --------------------------------------- | ------------------------- |
| COMPONENT_A    | _what it owns_                          | _what it must not do_     |
| COMPONENT_B    | _what it owns_                          |                           |

## Key boundaries

- Where are the seams? What talks to what, and through what interface?
- _Example:_ "UI never calls storage directly; it goes through the
  command layer so the same action is scriptable and testable."

## Data & state

- Where does canonical state live? What's derived/rebuildable?
- What is the source of truth for X?

## Constraints

- Architectural invariants future work must not break.

## Anti-patterns

- _Example:_ business logic living only inside a UI button handler.

## Open questions

- Decisions not yet made. Link to ADRs as they're decided.

## Related

- Decisions: [../adrs/](../adrs/)
- Specs: [00 Product Principles](00-product-principles.md)
