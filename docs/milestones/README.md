# Milestones

Optional. A milestone is a release stage with exit criteria: "first users",
"public beta", "1.0". It isn't work, so it never appears in `NEXT.md`; items
name it on their `- Milestone:` line, and that's enough to see what a stage
still needs (`grep -l "MILE-001" docs/work/*.md`).

Each file is `MILE-NNN-<slug>.md` and starts with `# MILE-NNN <name>`. Below
that, write who the stage is for, its exit criteria, and, once checked, the
exit test: when, how, and the result. Use `python3 Scripts/backlog.py next-id
MILE` for the number.

Delete this folder if your project doesn't ship in stages.
