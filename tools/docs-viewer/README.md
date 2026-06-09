# Docs viewer

A small, local-first, **read-only**, mobile-friendly viewer for this
project's outline backlog (`docs/backlog.md`) and all of its markdown
docs. Built to browse the backlog and specs from a phone over a
[Tailscale](https://tailscale.com) tailnet while away from the Mac.

> **Read-only by design.** The viewer never writes to your files. The
> markdown files stay the single source of truth; your editor changes
> them. `docs/backlog.md` is a tab-indented Markdown outline designed to
> work with [Bike 2](https://www.hogbaysoftware.com/bike/releases2/) (Hog
> Bay Software's outliner, currently in beta) — though any editor that
> preserves real tabs works. See "The backlog format (and Bike)" in the
> [top-level README](../../README.md).

## What it does

- **Backlog view** — renders the tab-indented outline in
  `docs/backlog.md` as a collapsible tree with per-item priority/status
  pills, open-task counts, and `blocked` flags. Filter by priority,
  status, area prefix, or "blocked only"; free-text search across IDs,
  titles, tags, Why, Tasks, and Notes.
- **Docs view** — a file tree of every markdown file in the curated
  content directories (`docs/`, `prompts/`, `tools/`, root `*.md`). Tap
  a file to read it; tap a `*.md` cross-link inside a doc to follow it
  without leaving the viewer.

## Run it locally

From this directory:

```sh
npm install
npm run dev
```

By default Vite binds to **loopback only** (`127.0.0.1`) and prints the
`localhost` URL plus a clear `▶ Docs viewer ready at: …` line. Loopback is
the secure default; the phone still reaches it over Tailscale (see below).

Other scripts:

```sh
npm run dev:random   # start on a random free port
npm run dev:lan      # bind 0.0.0.0 (all interfaces) — see security notes
npm run build        # production build into dist/
npm run preview      # serve the dist/ build
npm run typecheck    # tsc -b, no emit
```

## Choosing the port

The port is controlled by the `DOCS_VIEWER_PORT` environment variable
(see [`vite.config.ts`](vite.config.ts)):

| Value             | Behavior                                            |
| ----------------- | --------------------------------------------------- |
| _unset_           | default port **4317**                               |
| `random` or `0`   | a random free port, chosen at startup               |
| a number, e.g. `8080` | that exact port (fails loudly if already taken) |

```sh
DOCS_VIEWER_PORT=8080 npm run dev     # fixed port
npm run dev:random                    # random free port
```

`strictPort` is on, so a fixed port that's already in use errors out
instead of silently moving — that way the URL printed on screen is
always the real one. Use the random option if you don't care which port
you get.

## View it from your phone (Tailscale)

The recommended path keeps the server on loopback and lets
`tailscale serve` bridge your tailnet to it:

1. Install Tailscale on the Mac and the phone; sign both into the same
   tailnet.
2. Start the viewer (`npm run dev` — loopback, default port 4317).
3. Proxy the tailnet to it: `tailscale serve --bg 4317`.
4. On the phone, open `https://<your-mac-name>.<your-tailnet>.ts.net`
   (the exact MagicDNS name is printed by `tailscale status`).

Pin that exact MagicDNS name into `allowedHosts` in `vite.config.ts` — it's
what `tailscale serve` forwards as the `Host` header. `localhost` and
`127.0.0.1` are always allowed regardless. If you get
`Blocked request. This host is not allowed.`, the Host you reached it by
isn't in `allowedHosts`.

See the **Remote access from a phone** section in the repository's
top-level [`README.md`](../../README.md) for the full rationale, the
direct-`:port` opt-in (`npm run dev:lan`), and why you must **never** use
`tailscale funnel` (public internet) for this tool.

## Auto-start after login (optional)

See [`examples/launchd/`](../../examples/launchd/) for a macOS
LaunchAgent that starts this viewer automatically after login, with
install/uninstall instructions. It calls
[`scripts/start.sh`](scripts/start.sh), which also works on its own:

```sh
./scripts/start.sh
DOCS_VIEWER_PORT=random ./scripts/start.sh
```

## Customising for your project

Three places carry project-specific assumptions — all commented in-file:

1. **`src/lib/mdRegistry.ts`** — the list of content directories to make
   browsable. Add/remove globs to match your repo.
2. **`src/lib/mdLinks.ts`** — the dir list in `BARE_PATH_RE` that decides
   which bare paths become tappable links. Keep it in sync with #1.
3. **`src/parser/parseBacklog.ts`** — `ITEM_ID_RE` (the `WS-001` ID
   shape) and the backlog-heading lookup. Edit if your backlog uses a
   different convention.

Also set the project name in [`index.html`](index.html).

## Architecture

```
docs/backlog.md  (canonical, tab-indented outline; Bike-editable)
        │
        ▼  Vite ?raw import (hot-reloads on file change)
src/parser/parseBacklog.ts   → BacklogItem[] (typed)
        │
        ▼
itemsToTree                  → TreeNode[] (react-arborist shape)
        │
        ▼
components/BacklogTree       → virtualised collapsible tree
components/FilterBar         → sticky search + chip filters
components/DocsTree          → file tree of all curated markdown
components/MarkdownModal     → full-screen reader with cross-link nav
```

- React 18 + TypeScript + Vite + `react-arborist`. No backend, no DB,
  no auth, no cloud, no telemetry.
- The backlog parser only handles the tab-indented outline shape this
  repo uses (tab-indented `- ` bullets, top-level items matching the ID
  regex). It is deliberately narrow — not a general markdown parser.
- The docs modal renders markdown with `marked`, then sanitizes the HTML
  with **DOMPurify** before inserting it. See the security notes below.

## Security notes

This tool has **no authentication** and, through Vite's dev file serving
(`server.fs.allow`), can read files across the repo — not just `docs/`. So
the only real protection is *who can reach the port*. The defaults are set
up so that, out of the box, the answer is "only you".

- **Loopback by default.** It binds `127.0.0.1`, so the local LAN cannot
  reach it. `tailscale serve` still works because it proxies the tailnet
  to `127.0.0.1` on this machine — that's the recommended way to reach it
  from a phone. Set `DOCS_VIEWER_HOST=lan` (or `npm run dev:lan`) only if
  you deliberately want to bind all interfaces, and only on a trusted
  network. See `resolveHost()` in [`vite.config.ts`](vite.config.ts).
- **Never `tailscale funnel` it** and never port-forward it on your
  router — that puts an unauthenticated, repo-reading server on the public
  internet.
- **Pin `allowedHosts`** to your exact MagicDNS name (defense-in-depth /
  anti-DNS-rebinding). Avoid the broad `.ts.net` / `.local` wildcards.
- **`fs.allow` includes the repo root** so the Docs tab can browse
  markdown anywhere in the project. That breadth is only safe because the
  bind is loopback — narrow it to your content dirs if you expose the
  server on a network.
- **It is read-only.** No write path to disk, no upload.
- **Markdown is sanitized** with DOMPurify before it hits
  `dangerouslySetInnerHTML`, so a doc containing `<script>` or an
  `onerror` handler (pasted/scraped/model-generated content) can't run JS
  in the viewer's origin.
