import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createServer } from "node:net";

// __dirname equivalent for ESM.
const here = dirname(fileURLToPath(import.meta.url));
// docs/ lives two levels up from this tool: tools/docs-viewer → repo root.
const repoRoot = resolve(here, "../..");
const docsDir = resolve(repoRoot, "docs");

// Default port when DOCS_VIEWER_PORT is not set. Pick something unlikely
// to collide with other local dev servers.
const DEFAULT_PORT = 4317;

/**
 * Ask the OS for a free ephemeral port by binding to port 0, reading the
 * assigned port, then releasing it. There is a tiny race between release
 * and Vite re-binding, but in practice it is fine for a local dev tool.
 */
async function findFreePort(): Promise<number> {
  return new Promise((res, rej) => {
    const srv = createServer();
    srv.on("error", rej);
    srv.listen(0, () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : DEFAULT_PORT;
      srv.close(() => res(port));
    });
  });
}

/**
 * Port selection, controlled by the DOCS_VIEWER_PORT env var:
 *   (unset)          → DEFAULT_PORT
 *   "random" | "0"   → a random free port chosen at startup
 *   "<number>"       → that exact port (fails loudly if taken)
 */
async function resolvePort(): Promise<number> {
  const raw = process.env.DOCS_VIEWER_PORT?.trim().toLowerCase();
  if (!raw) return DEFAULT_PORT;
  if (raw === "random" || raw === "0") return findFreePort();
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_PORT;
}

/**
 * Bind interface, controlled by the DOCS_VIEWER_HOST env var.
 *
 * SECURE DEFAULT: loopback only (127.0.0.1). This still works for phone
 * access over a Tailscale tailnet, because `tailscale serve` proxies the
 * tailnet to 127.0.0.1 on this machine — see the README. Loopback means
 * the local LAN canNOT reach the server directly, which matters because
 * this viewer has no auth and (via Vite's dev file serving) can read
 * files across the repo.
 *
 *   (unset)              → "127.0.0.1"  (recommended)
 *   "lan" | "0.0.0.0"    → "0.0.0.0"    (ALL interfaces — see warning)
 *   "<address>"          → that address
 *
 * Only widen this on a network you fully trust (and never with
 * `tailscale funnel` / router port-forwarding — that's the public
 * internet).
 */
function resolveHost(): string {
  const raw = process.env.DOCS_VIEWER_HOST?.trim().toLowerCase();
  if (!raw) return "127.0.0.1";
  if (raw === "lan" || raw === "0.0.0.0" || raw === "true") {
    console.warn(
      "\n  ⚠️  DOCS_VIEWER_HOST binds the docs viewer to ALL interfaces.\n" +
        "     It has no auth and can read repo files. Only do this on a\n" +
        "     network you trust; never expose it to the public internet.\n",
    );
    return "0.0.0.0";
  }
  return raw;
}

/**
 * Hostnames Vite accepts in the Host header, beyond localhost/127.0.0.1
 * (which are always allowed). Set via the DOCS_VIEWER_ALLOWED_HOSTS env var
 * (comma-separated) — typically your Tailscale MagicDNS name.
 *
 * Keep the value OUT of git: put it in a gitignored `.env.local`, e.g.
 *   DOCS_VIEWER_ALLOWED_HOSTS=my-mac.tailXXXX.ts.net
 * so your machine's URL is never committed. Loaded from .env files and the
 * process environment.
 */
function resolveAllowedHosts(mode: string): string[] {
  const env = loadEnv(mode, here, "");
  const raw = (env.DOCS_VIEWER_ALLOWED_HOSTS ?? "").trim();
  return raw ? raw.split(",").map((h) => h.trim()).filter(Boolean) : [];
}

/** Print the chosen URL(s) clearly once the dev server is listening. */
function announceUrls(): Plugin {
  return {
    name: "announce-docs-viewer-url",
    configureServer(server) {
      const original = server.printUrls.bind(server);
      server.printUrls = () => {
        original(); // Vite's own Local + Network list
        const urls = server.resolvedUrls;
        const shown = urls?.network?.[0] ?? urls?.local?.[0];
        if (shown) {
          server.config.logger.info(`\n  ▶ Docs viewer ready at: ${shown}\n`);
        }
      };
    },
  };
}

export default defineConfig(async ({ mode }) => {
  const port = await resolvePort();
  const allowedHosts = resolveAllowedHosts(mode);
  return {
    plugins: [react(), announceUrls()],
    server: {
      // Loopback by default (works with Tailscale serve). See resolveHost().
      host: resolveHost(),
      port,
      // Fail loudly if the port is taken rather than silently picking the
      // next one — so the printed URL is always correct. Use a random
      // port (DOCS_VIEWER_PORT=random) if you don't care which one.
      strictPort: true,
      // Vite's Host-header allowlist. localhost / 127.0.0.1 are always
      // allowed; add your Tailscale MagicDNS name via the
      // DOCS_VIEWER_ALLOWED_HOSTS env var (see resolveAllowedHosts) so the
      // hostname lives in a gitignored .env.local, never in committed code.
      allowedHosts,
      fs: {
        // Files the dev server may serve. This includes the repo root so
        // the Docs tab can browse markdown across docs/, prompts/, tools/,
        // and root README/AGENTS files. That breadth is acceptable ONLY
        // because the default bind is loopback (single user). If you set
        // DOCS_VIEWER_HOST to expose this on a network, understand that
        // anyone who can reach the server can then read repo files — keep
        // it on a trusted tailnet, and narrow this list if you can.
        allow: [here, repoRoot, docsDir],
      },
      watch: {
        // Pick up edits to docs/backlog.md from an editor / git checkout.
        ignored: ["!**/docs/backlog.md"],
      },
    },
  };
});
