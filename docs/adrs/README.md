# Architecture Decision Records

ADRs record important decisions and **why** they were made. They are not
implementation specs and should stay short enough to read during a coding
session. They capture the reasoning so future you (or an AI agent)
doesn't undo a deliberate choice by accident.

## How to use ADRs

- Read the relevant ADRs before changing architecture, app flow, storage
  behavior, major dependencies, or service boundaries.
- Add a new ADR when a decision changes direction or constrains future
  work.
- **Supersede** old ADRs instead of rewriting history — mark the old one
  `Superseded` and link to the new one.
- Keep implementation detail in [`../specs/`](../specs/); keep decision
  history here.

## Status values

- `Proposed` — being considered.
- `Active` — current direction.
- `Superseded` — replaced by a later ADR.
- `Deprecated` — retained as history, no longer recommended.

## Index

| ADR                                          | Status | Decision                                       |
| -------------------------------------------- | ------ | ---------------------------------------------- |
| [0001](0001-example-record-decisions.md)     | Active | Record architecture decisions as ADRs          |

Keep this table current — it's the fastest way for an agent to scan past
decisions.

## Template

Use [template.md](template.md) for new ADRs. Number them sequentially
(`0002-…`, `0003-…`) and never renumber.
