# Lesson 0004: Keep planning files lean, and prove bulk doc edits lost nothing

Date: 2026-12-18
Status: Active
Tags: docs, backlog, migrations, agents

## Summary

- A planning file that collects build logs becomes a lab notebook, grows past
  what anyone reads, and stops doing its job. Logs go in commit messages.
- When an agent moves, splits or rewrites docs in bulk, check that nothing was
  lost: compare the content lines before and after, with a script.

## What went wrong

- A single backlog file grew to about 220,000 tokens over six months, mostly
  from test runs, timings and dead ends pasted under items. The guide still
  said "read the backlog every session". It no longer fit in an agent's
  context, so agents quietly searched it instead, and missed things.
- Splitting that file into one file per item was a bulk rewrite of thousands
  of lines by an agent: exactly where a few lines silently vanish.

## Symptoms

- Agents asking questions the backlog already answers.
- Items whose newest lines are a week of measurements, with the decision
  buried somewhere in the middle.

## Root cause

- Nothing separated "what we decided and what's left" from "what happened
  while building it", so both went in the same place.
- Agents summarise as they copy unless told not to, and a long diff hides it.

## Fix

- One file per item, with a rule: the item says what, why, what was decided
  and what's left; logs go in commit messages.
- The migration ran with a script that collected every non-blank content line
  before and after, ignoring only the deliberate format changes, and
  compared the two lists. Every line was accounted for before the commit.

## Prevention guidance

- When an item's history gets longer than its plan, move the history to the
  commit message and keep only the outcome.
- For any bulk docs change, ask for the before/after line comparison as part
  of Done when, and for the counts in the commit message.

## Related files

- `docs/work/README.md`, `Scripts/backlog.py`
