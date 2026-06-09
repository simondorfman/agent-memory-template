# Lesson 0001: Split behavior changes and refactors into separate commits

Date: YYYY-MM-DD
Status: Active
Tags: process, commits, review, example

> A worked example so the folder isn't empty. Replace it with your first
> real hard-won lesson.

## Summary

- When a commit mixes a behavior change with a broad mechanical refactor,
  review and bisection both get much harder.

## What went wrong

- A single commit both moved a lot of code around *and* changed what the
  code did. A regression showed up later and `git bisect` landed on the
  giant commit, which was too big to reason about.

## Symptoms

- A bug appeared "sometime in the last few commits" but the suspect commit
  touched dozens of files for two unrelated reasons.
- Code review missed the behavior change because it was buried in
  rename/move noise.

## Root cause

- Two concerns (a refactor and a feature/behavior change) landed in one
  commit, so neither could be reviewed or reverted independently.

## Fix

- Split the work: land the mechanical refactor first (no behavior change),
  verify green, then land the behavior change as its own small commit.

## Prevention guidance

- One commit, one concern. If two changes are tempting and one changes
  behavior, split them.
- Commit titles should match what actually landed.

## Related files

- N/A (process lesson)

## Related memory

- Specs: [../specs/00-product-principles.md](../specs/00-product-principles.md)
- ADRs:
- Backlog items:

## Notes

- This is the cheapest discipline with the highest payoff in AI-assisted
  work, where commits can otherwise sprawl.
