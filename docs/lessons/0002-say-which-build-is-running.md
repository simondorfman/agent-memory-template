# Lesson 0002: Say which build is running

Date: 2026-12-18
Status: Active
Tags: builds, testing, handoff

## Summary

- Rebuilding doesn't change the copy that's already running. When you hand
  something over for testing, name the version or build that's running, not
  only the one you just built.

## What went wrong

- An agent fixed a bug, rebuilt, and said "fixed, try it". The human tried the
  app that was already open, saw the bug, and both went chasing a fix that
  had worked all along.

## Symptoms

- "Still broken" right after a fix that tests confirm.
- Behaviour that matches the code from a few commits ago.

## Root cause

- The running process (an app, a dev server, a background worker, an
  installed copy on a phone) was started from an older build. A new build on
  disk doesn't replace it.

## Fix

- Quit and relaunch, or reinstall, and check the version it reports.

## Prevention guidance

- Make the app show its version and build (an About screen, a log line at
  launch, a `--version` flag), ideally with the commit hash.
- End every "try it" with what's running: "Version 1.4 (build 212, commit
  abc1234) is running on the phone; the laptop still has 211."
- When a report contradicts a passing test, check the running build first.

## Related memory

- Work items: any with a device check in its Done when.
