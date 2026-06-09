// Eagerly loads every markdown file under a curated set of repo
// directories as raw text at build time so the modal viewer can
// resolve any cross-link without a server round trip. Vite's
// server.fs.allow already whitelists the repo root.
//
// Keys are normalised to repo-root-relative paths (e.g.
// "docs/backlog.md", "prompts/README.md", "AGENTS.md"), so
// resolveMdPath() can hand back a canonical path that maps
// directly into this registry.
//
// ─────────────────────────────────────────────────────────────────────
// CUSTOMISE THIS LIST for your project.
//
// We deliberately do *not* glob `**/*.md` from the repo root: build
// output, dependencies, and vendored code can contain thousands of
// markdown files that would balloon the bundle and have nothing to do
// with your project's docs. List only the content directories you
// actually want browsable from a phone.
//
// Paths are relative to THIS file (tools/docs-viewer/src/lib/), so each
// repo-root entry needs four `../` to climb out:
//   lib → src → docs-viewer → tools → <repo root>
// ─────────────────────────────────────────────────────────────────────

const rawModules = import.meta.glob(
  [
    // Root-level markdown (README, AGENTS, CLAUDE, …).
    "../../../../*.md",
    // Curated content directories. Add your own here.
    "../../../../docs/**/*.md",
    "../../../../prompts/**/*.md",
    "../../../../tools/**/*.md",
    // Belt-and-braces exclusions — covered by the include list above
    // too, but harmless if a future include picks up junk.
    "!../../../../**/node_modules/**",
    "!../../../../**/dist/**",
    "!../../../../**/build/**",
  ],
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
) as Record<string, string>;

/** "../../../../docs/foo/bar.md" → "docs/foo/bar.md" */
function normaliseGlobKey(globKey: string): string {
  return globKey.replace(/^(?:\.\.\/)+/, "");
}

export const mdRegistry: Record<string, string> = Object.fromEntries(
  Object.entries(rawModules).map(([key, value]) => [normaliseGlobKey(key), value]),
);

export function hasMdFile(repoRelPath: string): boolean {
  return repoRelPath in mdRegistry;
}

export function readMdFile(repoRelPath: string): string | undefined {
  return mdRegistry[repoRelPath];
}

/** Sorted list of every md file the registry knows about. */
export function listMdPaths(): string[] {
  return Object.keys(mdRegistry).sort();
}

/**
 * Resolve a markdown reference encountered inside a doc whose own path
 * is `fromRepoPath` (e.g. "docs/backlog.md"). Returns the canonical
 * repo-root-relative path, or undefined if no matching file exists.
 *
 * Lookup order:
 *   1. Strip a leading "/" → treat as repo-root-relative.
 *   2. Resolve against fromRepoPath's directory (handles
 *      `adrs/0001-...md` inside docs/backlog.md → docs/adrs/0001-...).
 *   3. Fall back to repo-root-relative (handles `docs/specs/...md`
 *      referenced from anywhere).
 */
export function resolveMdPath(
  href: string,
  fromRepoPath: string,
): string | undefined {
  const trimmed = href.trim().replace(/^[`'"]|[`'"]$/g, "");
  if (!trimmed.endsWith(".md") && !trimmed.includes(".md#")) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return undefined;

  // Drop in-page anchors — we render the whole doc anyway.
  const noAnchor = trimmed.split("#")[0];

  // 1. Leading-slash form.
  if (noAnchor.startsWith("/")) {
    const stripped = noAnchor.slice(1);
    return hasMdFile(stripped) ? stripped : undefined;
  }

  // 2. Resolve relative to fromRepoPath's directory.
  const fromDir = fromRepoPath.includes("/")
    ? fromRepoPath.slice(0, fromRepoPath.lastIndexOf("/"))
    : "";
  if (fromDir) {
    const joined = normalisePath(`${fromDir}/${noAnchor}`);
    if (hasMdFile(joined)) return joined;
  }

  // 3. Repo-root fallback.
  const rootCandidate = normalisePath(noAnchor);
  return hasMdFile(rootCandidate) ? rootCandidate : undefined;
}

function normalisePath(path: string): string {
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return parts.join("/");
}
