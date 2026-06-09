import { useEffect, useMemo, useRef, type MouseEvent } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { readMdFile, resolveMdPath } from "../lib/mdRegistry";

export interface MarkdownModalProps {
  /** Stack of open docs (repo-root paths). Top = currently shown. */
  stack: string[];
  onClose: () => void;
  onBack: () => void;
  onPush: (path: string) => void;
}

marked.setOptions({
  gfm: true,
  breaks: false,
});

export function MarkdownModal({ stack, onClose, onBack, onPush }: MarkdownModalProps) {
  const currentPath = stack[stack.length - 1];
  const contentRef = useRef<HTMLDivElement | null>(null);

  const html = useMemo(() => {
    if (!currentPath) return "";
    const raw = readMdFile(currentPath);
    if (raw === undefined) {
      return `<p class="md-missing">No file found at <code>${escapeHtml(
        currentPath,
      )}</code>.</p>`;
    }
    // marked.parse is synchronous when no async extensions are used.
    // Sanitize the rendered HTML before it reaches dangerouslySetInnerHTML:
    // marked does NOT strip embedded HTML, so a doc containing <script> or
    // an onerror handler (e.g. pasted/scraped/model-generated content)
    // could otherwise run JS in this origin. DOMPurify removes that.
    const dirty = marked.parse(raw) as string;
    return DOMPurify.sanitize(dirty);
  }, [currentPath]);

  // Reset scroll whenever we switch docs so the new doc starts at the top.
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [currentPath]);

  // Close on Escape — handy on desktop; on iOS this is a no-op.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Lock background scroll while modal is open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Intercept link clicks inside the rendered markdown. Internal .md
  // links push onto the stack; external links open in a new tab.
  const onContentClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = (e.target as HTMLElement).closest("a") as HTMLAnchorElement | null;
    if (!target) return;
    const href = target.getAttribute("href") ?? "";
    if (!href) return;
    if (/^https?:\/\//i.test(href)) {
      // External — let the browser open it (target=_blank for safety).
      target.setAttribute("target", "_blank");
      target.setAttribute("rel", "noopener noreferrer");
      return;
    }
    const resolved = resolveMdPath(href, currentPath);
    if (resolved) {
      e.preventDefault();
      onPush(resolved);
    }
  };

  if (!currentPath) return null;

  const canGoBack = stack.length > 1;
  const title = currentPath.split("/").pop() ?? currentPath;

  return (
    <div className="md-modal" role="dialog" aria-modal="true" aria-label={title}>
      <header className="md-modal__header">
        <button
          type="button"
          className="md-modal__back"
          onClick={onBack}
          aria-label="Back to previous doc"
          disabled={!canGoBack}
        >
          ‹
        </button>
        <div className="md-modal__title" title={currentPath}>
          {title}
          <span className="md-modal__path">{currentPath}</span>
        </div>
        <button
          type="button"
          className="md-modal__close"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
      </header>
      <div
        ref={contentRef}
        className="md-modal__content"
        onClick={onContentClick}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
