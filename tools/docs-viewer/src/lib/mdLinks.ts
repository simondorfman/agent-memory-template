// Detect markdown-file references inside an arbitrary chunk of leaf /
// task / section text and split it into a sequence of plain-text and
// link tokens the renderer can map to <span> / <button>.
//
// Two forms we handle:
//   1. Inline markdown link:  [label](path.md)
//   2. Bare path:             docs/specs/01-product-brief.md
//
// The bare form is matched only when the path starts with one of the
// known top-level content dirs — that way raw prose like "README.md"
// doesn't get linkified by accident, but "docs/specs/01-...md" and
// "prompts/implementation-prompt.md" do.
//
// CUSTOMISE: the dir list in BARE_PATH_RE should match the content
// directories you listed in mdRegistry.ts.

export type TextToken =
  | { kind: "text"; text: string }
  | { kind: "link"; label: string; href: string };

const MD_LINK_RE = /\[([^\]]+)\]\(([^)\s]+\.md(?:#[^)]*)?)\)/g;
// Bare-path matcher. The backtick-quoting capture lets `path/foo.md`
// style references work without leaking the backticks into the link.
const BARE_PATH_RE =
  /(`?)((?:docs|prompts|tools)\/[\w./-]+?\.md)\1/g;

export function tokeniseMdRefs(text: string): TextToken[] {
  const out: TextToken[] = [];

  // First pass: extract [label](href) links. Walk through the string
  // emitting plain-text chunks for everything outside a link match.
  let cursor = 0;
  for (const match of text.matchAll(MD_LINK_RE)) {
    const start = match.index ?? 0;
    if (start > cursor) {
      pushBareMatches(out, text.slice(cursor, start));
    }
    out.push({ kind: "link", label: match[1], href: match[2] });
    cursor = start + match[0].length;
  }
  if (cursor < text.length) {
    pushBareMatches(out, text.slice(cursor));
  }
  return out;
}

function pushBareMatches(out: TextToken[], slice: string): void {
  let cursor = 0;
  for (const match of slice.matchAll(BARE_PATH_RE)) {
    const start = match.index ?? 0;
    if (start > cursor) {
      out.push({ kind: "text", text: slice.slice(cursor, start) });
    }
    out.push({ kind: "link", label: match[2], href: match[2] });
    cursor = start + match[0].length;
  }
  if (cursor < slice.length) {
    out.push({ kind: "text", text: slice.slice(cursor) });
  }
}
