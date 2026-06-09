# Optional: auto-start the docs viewer with launchd

A macOS **LaunchAgent** that starts [`tools/docs-viewer`](../../tools/docs-viewer/)
automatically after you log in, so the backlog/specs are always reachable
from your phone over Tailscale without touching the Mac.

This is entirely optional. If you only want it occasionally, just run
`npm run dev` (or `tools/docs-viewer/scripts/start.sh`) by hand.

> The viewer binds to **loopback** (`127.0.0.1`) by default, so an
> always-on instance is not exposed to your LAN. Reach it from your phone
> with `tailscale serve` (which proxies the tailnet to loopback — see the
> top-level README). The example plist does **not** set `DOCS_VIEWER_HOST`,
> so it keeps the secure loopback default; don't add `DOCS_VIEWER_HOST=lan`
> unless you understand it exposes the server to your local network.

## 1. Fill in the template

Copy the example plist and replace every `__PLACEHOLDER__`:

```sh
cp examples/launchd/com.example.project-docs-viewer.plist \
   ~/Library/LaunchAgents/com.example.project-docs-viewer.plist
```

Edit `~/Library/LaunchAgents/com.example.project-docs-viewer.plist` and set:

- `__LABEL__` → e.g. `com.yourname.project-docs-viewer`
  **(must match the filename)**
- `__REPO_PATH__` → absolute path to this repo
- `__NODE_BIN_DIR__` → run `dirname "$(which npm)"` and paste the result
  (commonly `/opt/homebrew/bin` on Apple Silicon, `/usr/local/bin` on Intel)
- `__PORT__` → a fixed port like `4317` (recommended so the URL is
  stable), or `random`

> Rename the installed file to match your `__LABEL__`. The filename
> (without `.plist`) and the `Label` value must be identical.

## 2. Load it (start now + at every login)

Modern `launchctl` (macOS 11+):

```sh
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.yourname.project-docs-viewer.plist
launchctl enable  gui/$(id -u)/com.yourname.project-docs-viewer
launchctl kickstart -k gui/$(id -u)/com.yourname.project-docs-viewer
```

Check it's running and read logs:

```sh
launchctl print gui/$(id -u)/com.yourname.project-docs-viewer | grep -i state
tail -f tools/docs-viewer/docs-viewer.err.log
```

The first run does an `npm install`, so give it a minute; the log prints
the URL when it's ready.

## 3. Uninstall

```sh
launchctl bootout gui/$(id -u)/com.yourname.project-docs-viewer
rm ~/Library/LaunchAgents/com.yourname.project-docs-viewer.plist
```

## After editing the plist

Reload it for changes to take effect:

```sh
launchctl bootout   gui/$(id -u)/com.yourname.project-docs-viewer 2>/dev/null || true
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.yourname.project-docs-viewer.plist
```

## Troubleshooting

- **Won't start / exits immediately:** read `docs-viewer.err.log`. Most
  often `npm` isn't on the agent's `PATH` — fix `__NODE_BIN_DIR__`.
- **Port already in use:** `strictPort` is on, so a taken fixed port makes
  it exit. Use a different port or set `__PORT__` to `random` (then read
  the log for the chosen URL).
- **Can't reach it from the phone:** confirm both devices are on the same
  Tailscale tailnet and you're using the Mac's MagicDNS name
  (`tailscale status`).
