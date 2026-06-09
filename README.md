# agent-memory-template

A durable, tool-agnostic **memory layer** (specs · decisions · lessons ·
backlog) for building software with **LLM coding assistants** (Claude Code,
Codex, Cursor, …). It gives your assistant consistent context to re-read at
the start of every session, encodes a practical spec-driven, backlog-driven
workflow, and ships a small phone-friendly viewer for your backlog and docs.

Copy it, rename the placeholders, and start working with a coding assistant
in a structured, low-friction way.

> This template was extracted and generalized from a real project's
> working method. It is intentionally **boring and simple** — markdown
> files as the source of truth, plus one tiny read-only web viewer.

---

## The workflow in one minute

The core idea: give your AI assistant a **durable memory layer** it reads
at the start of every session, so it stops re-deriving context (and
re-litigating decisions) each time.

```
AGENTS.md          ← canonical rules for ALL assistants (CLAUDE.md, .cursorrules point here)
docs/
  specs/           ← what SHOULD be true (load-bearing constraints), specs lead the code
  adrs/            ← decisions + WHY (so they don't get reversed by accident)
  lessons/         ← hard-won debugging / workflow memory
  backlog.md       ← active work as a tab-indented outline (stable IDs)
  backlog-completed.md
prompts/           ← reusable prompts that encode the workflow
tools/docs-viewer/ ← read-only web viewer for backlog + docs (phone-friendly)
examples/launchd/  ← optional macOS auto-start for the viewer
```

The loop:

1. **Specs first.** Capture desired behavior in `docs/specs/` before
   building. If a change disagrees with a spec, fix the spec first.
2. **Backlog-driven.** Work flows through `docs/backlog.md`. Pick an item,
   implement it, update its status.
3. **Small prompts.** Hand the assistant one backlog item at a time using
   a prompt from [`prompts/`](prompts/).
4. **Keep memory current.** When behavior or architecture changes, update
   the spec / add an ADR / add a lesson **in the same commit**.
5. **Small, green commits.** One concern per commit; never bundle a broad
   refactor with a behavior change.

Why this works well with LLMs: the assistant gets consistent, compact
context every session; decisions survive across sessions and across
different tools; and the human stays in control of direction while the
assistant does the typing.

See [`AGENTS.md`](AGENTS.md) for the full rules and
[`docs/README.md`](docs/README.md) for the documentation map.

---

## Starting a new project from this template

A checklist. Work top to bottom; most steps are a few minutes.

**Copy & name**

- [ ] Copy this folder (or use it as a GitHub template repo).
- [ ] Pick your project name, repo name, product name, and owner.
- [ ] Find & replace the placeholders across the repo (see the table below).
- [ ] **Decide your project's license deliberately — don't skip this.**
      This template ships an example MIT [`LICENSE`](LICENSE), and MIT makes
      your project **open source**. If your project is closed/proprietary,
      **delete `LICENSE`** (code with no license is "all rights reserved")
      or replace it with a copyright / all-rights-reserved notice. Only keep
      MIT — and add your year/owner — if you actually intend open source.

**Make the docs yours**

- [ ] Rewrite [`docs/specs/00-product-principles.md`](docs/specs/00-product-principles.md)
      and [`01-product-brief.md`](docs/specs/01-product-brief.md) for your
      product (these are the highest-leverage edits).
- [ ] Fill in build/test/run commands and product constraints in
      [`AGENTS.md`](AGENTS.md).
- [ ] Replace the example backlog items in
      [`docs/backlog.md`](docs/backlog.md) with real ones. Keep the
      tab-indented format (one TAB per level).
- [ ] Delete the example ADR/lesson once you have real ones (or keep them
      as references).

**Wire up the viewer**

- [ ] Edit content-dir globs in
      [`tools/docs-viewer/src/lib/mdRegistry.ts`](tools/docs-viewer/src/lib/mdRegistry.ts)
      and the dir list in `src/lib/mdLinks.ts` to match your repo.
- [ ] Set the project name in `tools/docs-viewer/index.html`.
- [ ] If your backlog uses a different ID convention, edit `ITEM_ID_RE` in
      `tools/docs-viewer/src/parser/parseBacklog.ts`.
- [ ] `cd tools/docs-viewer && npm install && npm run dev` — confirm it
      loads.

**Safety pass before first commit**

- [ ] Confirm `.gitignore` covers your build output, caches, and any
      secrets/`.env` files.
- [ ] Make sure no API keys, machine names, media files, or personal data
      are about to be committed.
- [ ] Do your single initial commit.

---

## Placeholders to replace

Search the repo for these and replace them everywhere:

| Placeholder       | Meaning                               | Appears in                                  |
| ----------------- | ------------------------------------- | ------------------------------------------- |
| `PROJECT_NAME`    | Your project / repo name              | `AGENTS.md`, `CLAUDE.md`, docs, `index.html`|
| `PRODUCT_NAME`    | The user-facing product name          | `docs/specs/*`                              |
| `OWNER_NAME`      | You / the maintainer                  | `AGENTS.md`, docs frontmatter, `LICENSE`    |
| `<YEAR>`          | Copyright year                        | `LICENSE`                                   |
| `<<BUILD_COMMAND>>` etc. | Real build/test/run commands   | `AGENTS.md`                                 |
| `__REPO_PATH__`, `__LABEL__`, `__NODE_BIN_DIR__`, `__PORT__` | LaunchAgent values | `examples/launchd/*` |

A quick way to find anything still unfilled:

```sh
grep -rn -E 'PROJECT_NAME|PRODUCT_NAME|OWNER_NAME|<<[A-Z_]+>>|__[A-Z_]+__|<YEAR>' . \
  --exclude-dir=node_modules --exclude-dir=.git
```

---

## The backlog format (and Bike)

`docs/backlog.md` is a **tab-indented Markdown outline** — one TAB per
nesting level, every line a `- ` bullet, top-level items keyed by a stable
`PREFIX-NNN` id. It's plain Markdown and you can edit it in any text
editor, but the format is specifically designed to work with
**[Bike](https://www.hogbaysoftware.com/bike/)** by Hog Bay Software — a
fast, native macOS/iOS outliner with folding, focus, filtering, and
keyboard-driven editing.

Concretely it targets **Bike 2**, which stores outlines as exactly this
kind of tab-indented Markdown (Bike 1 used an HTML/XML format). Bike 2 is
currently in beta — see the
[Bike 2 release notes](https://www.hogbaysoftware.com/bike/releases2/).
Open `docs/backlog.md` in Bike 2 and you get a real outliner over the same
file the docs viewer reads.

You don't *need* Bike. The one rule for any other editor: **preserve real
tabs** — don't let it convert tabs to spaces, because the parser keys off
the TAB character (in VS Code, turn off "Insert Spaces" for this file).
The docs viewer is read-only, so Bike (or whatever editor you use) stays
the single source of truth.

## The docs viewer

A small React + Vite, **read-only**, mobile-friendly viewer for
`docs/backlog.md` and your markdown docs. Full details in
[`tools/docs-viewer/README.md`](tools/docs-viewer/README.md).

### Install & run

```sh
cd tools/docs-viewer
npm install
npm run dev
```

By default it binds to **loopback only** (`127.0.0.1`) and prints the
`localhost` URL plus a clear `▶ Docs viewer ready at: …` line. Loopback is
the secure default — see [Remote access](#remote-access-from-a-phone-tailscale)
for how the phone still reaches it over Tailscale.

### Choose the port

```sh
DOCS_VIEWER_PORT=8080 npm run dev   # fixed port (default is 4317)
npm run dev:random                  # random free port, printed on start
```

`DOCS_VIEWER_PORT` accepts a number, `random`, or `0` (also random). With a
fixed port, `strictPort` makes it fail loudly if the port is taken, so the
printed URL is always real.

---

## Remote access from a phone (Tailscale)

The viewer has no authentication and (via Vite's dev file serving) can
read repo files, so it must only be reachable by you. The secure pattern
is: **keep the server on loopback and let `tailscale serve` bridge your
tailnet to it.** `tailscale serve` runs on your Mac and proxies the
tailnet to `127.0.0.1`, so the loopback default Just Works — without ever
exposing the port to your local LAN.

### HTTPS via `tailscale serve` (recommended)

With the viewer running (`npm run dev`, loopback, default port 4317):

```sh
# Proxy your tailnet to the local viewer over HTTPS, in the background:
tailscale serve --bg 4317
# Check what's being served:
tailscale serve status
# Stop serving:
tailscale serve reset
```

Then, from any device on your tailnet, open:

```
https://<your-mac-name>.<your-tailnet>.ts.net
```

Find your Mac's MagicDNS name with `tailscale status`, then add it to the
viewer's Host-header allowlist via the `DOCS_VIEWER_ALLOWED_HOSTS` env var
in a **gitignored** `tools/docs-viewer/.env.local`:

```sh
cd tools/docs-viewer
cp .env.example .env.local
# then set, e.g.:  DOCS_VIEWER_ALLOWED_HOSTS=my-mac.tailXXXX.ts.net
```

Keeping the hostname in `.env.local` (not in `vite.config.ts`) means your
machine's URL is never committed. Restart `npm run dev` after editing it.

<!-- TODO(you): fill in your actual values once, for copy/paste:
     Mac MagicDNS name : __________.__________.ts.net
     viewer port       : 4317 (or your chosen DOCS_VIEWER_PORT)
     serve command     : tailscale serve --bg 4317
     DOCS_VIEWER_ALLOWED_HOSTS (in .env.local): __________.__________.ts.net
     Note: `tailscale serve` syntax has changed across versions. If the
     command above errors, run `tailscale serve --help` and adapt. Older
     versions used e.g. `tailscale serve https / http://127.0.0.1:4317`. -->

### If you really want direct `:port` access (not recommended)

`tailscale serve` is better in every way. But if you want to hit
`http://<mac>.<tailnet>.ts.net:4317` directly, the server has to bind more
than loopback:

```sh
npm run dev:lan        # DOCS_VIEWER_HOST=lan → binds 0.0.0.0 (all interfaces)
```

⚠️ This also exposes the viewer to your **local LAN** (any device on the
same Wi-Fi), unauthenticated. Only do it on a network you fully trust, and
set `DOCS_VIEWER_ALLOWED_HOSTS` to your exact MagicDNS name as a partial
guard. Prefer `tailscale serve`.

### ⚠️ Never use `tailscale funnel`

`tailscale serve` keeps the viewer **private to your tailnet**.
`tailscale funnel` would publish it to the **public internet** — don't:
the viewer has no auth and can read repo files. Likewise, never
port-forward it on your router.

---

## Auto-start the viewer after login (optional, macOS)

If you want the viewer always-on, see
[`examples/launchd/`](examples/launchd/) for a LaunchAgent plus
install/uninstall instructions. Manual start any time:

```sh
tools/docs-viewer/scripts/start.sh
DOCS_VIEWER_PORT=random tools/docs-viewer/scripts/start.sh
```

---

## Using this with different assistants

All three read the same rules:

- **Claude Code** reads `CLAUDE.md` → which points to `AGENTS.md`.
- **Codex** reads `AGENTS.md` directly.
- **Cursor** reads `.cursorrules` → which points to `AGENTS.md`.

Edit `AGENTS.md` only; the others are thin pointers. Start each session by
asking the assistant to read `AGENTS.md`, then hand it a backlog item with
a prompt from [`prompts/`](prompts/).

---

## FAQ

### How is this different from [GitHub's Spec Kit](https://github.com/github/spec-kit)?

They share a name and a belief — *specs before code* — but they're
different **kinds of thing**:

- **Spec Kit is a tool.** You install a CLI (`specify`), and it gives your
  assistant slash commands (`/specify`, `/plan`, `/tasks`, `/implement`, a
  project `constitution`, …) that scaffold formal, per-feature spec
  artifacts and drive the assistant to *generate the implementation from
  them*. It's an opinionated, batteries-included system, strongest for
  greenfield feature generation, backed by GitHub and a large community.

- **This is a convention, not a tool.** There's nothing to install — it's
  a handful of plain Markdown files you own and edit directly, plus one
  tiny read-only viewer. The goal isn't to generate features from
  executable specs; it's to give your assistant a **durable memory layer**
  (specs + ADRs + lessons + backlog) that it re-reads at the start of every
  session, so context and decisions survive across sessions and across
  tools.

|                       | This template                          | Spec Kit                                  |
| --------------------- | -------------------------------------- | ----------------------------------------- |
| Form                  | Markdown files you own                 | Installed CLI + generated artifacts       |
| Install / deps        | None                                   | `uv` / Python, the `specify` tool         |
| Emphasis              | Persistent memory for long-lived work  | Generating features from formal specs     |
| Best at               | Solo dev + AI, ongoing / brownfield    | Greenfield feature generation, teams      |
| Decision history      | First-class (ADRs)                     | —                                         |
| Debugging memory      | First-class (lessons)                  | —                                         |
| Review on the go      | Phone-friendly viewer (Tailscale)      | —                                         |
| Lock-in               | Zero — delete what you don't want      | Tied to the tool's structure              |

### When should I use Spec Kit instead?

Reach for **Spec Kit** if you want:

- a turnkey CLI that scaffolds and enforces the process for you, rather
  than Markdown conventions you maintain by hand;
- **greenfield generation** — turning a fresh, formal spec into a whole
  feature or app in one structured pass;
- a **team** that benefits from enforced, uniform per-feature structure
  (branches, artifacts, clarify/analyze steps);
- the larger ecosystem: 30+ supported agents, presets/extensions, and an
  active community.

Use **this template** if you want a no-install, no-lock-in, fully-owned set
of Markdown conventions for working with an assistant on a **long-lived**
project — where the payoff is durable memory (why decisions were made, what
bugs cost you) and low-friction review, not formal spec-to-code generation.

The two aren't mutually exclusive: you could use Spec Kit's commands to
generate a feature and still keep an ADR/lessons memory layer like this one
around it. Pick whichever matches how you actually work.

---

## License

**Two different things — don't conflate them:**

- **This template's own license:** the template tooling is offered under
  [MIT](LICENSE) — reuse it freely.
- **Your project's license:** when you start a project from this template,
  the inherited `LICENSE` is only an example. **Choose deliberately.** MIT
  makes your project open source; if it's proprietary, delete `LICENSE` (no
  license = "all rights reserved") or replace it with your own copyright
  notice. Don't ship MIT by accident.
