#!/bin/bash
#
# Start the docs viewer. Resolves its own location so it works no matter
# where the repo lives — safe to call manually or from a macOS LaunchAgent.
#
# Environment:
#   DOCS_VIEWER_PORT   port number, "random", or unset (default 4317).
#                      See tools/docs-viewer/vite.config.ts.
#   NPM_BIN            path to npm if it isn't on PATH (LaunchAgents have a
#                      minimal PATH — set this in the plist if needed).
#
# Examples:
#   ./scripts/start.sh
#   DOCS_VIEWER_PORT=random ./scripts/start.sh
#   DOCS_VIEWER_PORT=4317 ./scripts/start.sh

set -euo pipefail

# tools/docs-viewer/ — the npm project root.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VIEWER_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

NPM="${NPM_BIN:-npm}"

cd "$VIEWER_DIR"

# Install dependencies on first run (or after a dependency change).
if [ ! -d node_modules ]; then
  echo "[docs-viewer] Installing dependencies…"
  "$NPM" install
fi

echo "[docs-viewer] Starting in $VIEWER_DIR (DOCS_VIEWER_PORT=${DOCS_VIEWER_PORT:-4317})"
exec "$NPM" run dev
