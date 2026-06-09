# ADR-0001: Record architecture decisions as ADRs

Status: Active
Date: YYYY-MM-DD
Owner: OWNER_NAME

> This is a worked example so the folder isn't empty and so an AI agent
> can see the expected shape. Keep it, adapt it, or replace it with your
> own first real decision.

## Decision

- Record significant architecture and direction decisions as numbered
  ADRs in `docs/adrs/`, and reference them from specs and the backlog.

## Context

- This project is built in close collaboration with AI coding assistants.
  Agents (and future me) re-derive context every session and can
  unknowingly reverse a deliberate choice.
- A short, durable record of *why* a decision was made is cheaper to read
  than re-litigating it.

## Alternatives considered

- **No formal record.** Rely on commit messages and memory. Cheap, but
  context evaporates and gets reversed.
- **One giant DECISIONS.md.** Simple, but grows unreadable and merges
  badly.
- **Numbered ADR files (chosen).** Each decision is a small, linkable,
  supersede-able unit.

## Why this decision

- Protects institutional memory across long-running AI-assisted work.
- Makes "why does this exist?" answerable before something is changed or
  removed.

## Consequences

- Positive: deliberate choices survive refactors and agent handoffs.
- Cost: a small amount of discipline — write the ADR when direction
  changes.
- Follow-up: keep the index table in [README.md](README.md) current.

## Related

- Specs: [../specs/00-product-principles.md](../specs/00-product-principles.md)
- Lessons: [../lessons/](../lessons/)
- Backlog items:

## Notes

- Supersede, don't rewrite. History is the point.
