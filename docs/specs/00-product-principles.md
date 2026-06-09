# 00: Product Principles

Status: Draft
Owner: OWNER_NAME
Last updated: YYYY-MM-DD

> These are the non-negotiables — the constraints that survive
> refactors, pivots, and new features. A coding assistant should treat
> them as load-bearing. Rewrite this whole file for your project; the
> bullets below are **examples** showing the right altitude and tone.

## Intent

- One or two sentences: what is this product, and what experience is it
  trying to create?
- _Example: "PRODUCT_NAME helps people do X locally on their own
  machine, transparently, without sending their data anywhere."_

## What the product should feel like

- _Example:_ collaborative, transparent, non-destructive, inspectable,
  recoverable.

## What it should never feel like

- _Example:_ magical, opaque, destructive, one-shot, manipulative.

## Principles

State each as a durable rule, with a one-line "why". Examples:

- **Local-first / privacy-first.** Default to processing on the user's
  machine; treat anything leaving the device as an explicit, opt-in
  decision. _Why: trust is the product._
- **Non-destructive.** Never overwrite the user's originals; every
  operation is recoverable. _Why: users must be able to undo and trust
  the tool with real work._
- **Transparent.** The product can explain what it did and why.
  _Why: transparency is a feature, not overhead._
- **Don't preserve bad architecture just because it exists.** Preserve
  good working code; replace what blocks the principles above.

## Cleanup / direction constraints

If this is an existing codebase being cleaned up rather than a green
field, state the rules that keep the work safe. Examples:

- Do not rewrite from scratch; clean up in place.
- Write or update specs before architectural implementation work.
- Keep builds and tests green after each phase.
- Prefer small, reviewable commits that land one concern at a time.

## Anti-patterns

- _Example:_ shipping a behavior change and a broad refactor in the same
  commit.
- _Example:_ adding a feature that contradicts a principle above without
  first writing an ADR that changes the principle.

## Related

- Specs: [01 Product Brief](01-product-brief.md),
  [02 Architecture](02-architecture.md)
- Decisions: [../adrs/](../adrs/)
