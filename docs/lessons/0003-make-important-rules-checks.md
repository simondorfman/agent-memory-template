# Lesson 0003: Make the important rules checks, not prose

Date: 2026-12-18
Status: Active
Tags: process, hooks, ci, agents

## Summary

- Rules written only in prose get forgotten, by agents and people alike. If
  breaking a rule causes real damage, enforce it with a hook, a lint or CI.
- A file the human edits in another app has to survive that app's save. Test
  one real edit-and-save round trip, then lint the format the file needs.

## What went wrong

- A project had a helper script for editing its backlog safely, and a line in
  the agent guide saying to use it. Agents edited the file by hand anyway,
  because a line in a long guide is easy to skip in the middle of a task.
- The backlog was also edited in an outliner app. An update to the app
  changed how it saved: it joined wrapped lines without a space and escaped
  characters with backslashes. The file slowly broke, and nothing flagged it.

## Symptoms

- The same correction given to agents again and again.
- Words run together (`endof line` + `next` → `endof linenext`), stray `\`
  characters, numbered lists that read `1\.`.

## Root cause

- The rules lived only where a reader had to remember them. Nothing failed
  when they were broken.
- Nobody had tested what the outside app did to the file on save, and nothing
  checked the format afterwards.

## Fix

- `Scripts/backlog.py lint`, run by the pre-commit hook and CI, checks item
  files and `NEXT.md` and names the line that's wrong.
- `NEXT.md` uses a format that survives an outliner: one unnumbered row per
  line, plain text, no backslashes. Lint checks exactly those things.
- The commit-msg hook refuses a commit with no item ID, instead of a rule
  asking for one.

## Prevention guidance

- When you write a rule, ask what a check for it would look like. If it's
  cheap, write the check instead of (or as well as) the sentence.
- Make the check's message say how to fix the problem, not only what's wrong.
- Before relying on another app to edit a file, make one real edit in it,
  save, and `git diff` the result. Then lint for what you saw.

## Related files

- `.githooks/`, `.github/workflows/checks.yml`, `Scripts/backlog.py`
