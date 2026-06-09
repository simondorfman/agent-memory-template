# Prompts

Reusable prompts for working on this project with a coding assistant
(Claude Code, Codex, Cursor, etc.). They encode the workflow so you don't
have to re-explain it every session.

Copy a prompt, fill in the `<<…>>` placeholders, and paste it to your
assistant. Keep them short and concrete — long prompts dilute.

| Prompt                                                | Use when…                                                  |
| ----------------------------------------------------- | ---------------------------------------------------------- |
| [implementation-prompt.md](implementation-prompt.md)  | Picking up a backlog item to implement                     |
| [docs-update-prompt.md](docs-update-prompt.md)        | Behavior/architecture changed and docs must catch up       |
| [backlog-triage-prompt.md](backlog-triage-prompt.md)  | The backlog has drifted and needs grooming/reprioritising  |

These prompts assume the assistant has already read `AGENTS.md` and the
relevant docs. The first thing every session should do is read
`AGENTS.md`.
