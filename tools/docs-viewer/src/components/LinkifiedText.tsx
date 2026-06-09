import { Fragment, type MouseEvent } from "react";
import { tokeniseMdRefs } from "../lib/mdLinks";

interface Props {
  text: string;
  /** Repo-root path of the doc this text is rendered from. */
  fromRepoPath: string;
  onOpenMd: (href: string, fromRepoPath: string) => void;
  className?: string;
}

/**
 * Render a string of leaf/task/section text with any .md references
 * (bare paths or [label](path.md) links) replaced by tappable buttons
 * that open the doc viewer modal.
 */
export function LinkifiedText({ text, fromRepoPath, onOpenMd, className }: Props) {
  const tokens = tokeniseMdRefs(text);

  // No links? Fall through to a plain text span so the row keeps its
  // existing ellipsis / wrap behaviour.
  if (tokens.every((t) => t.kind === "text")) {
    return <span className={className}>{text}</span>;
  }

  const handleClick =
    (href: string) =>
    (e: MouseEvent<HTMLButtonElement>) => {
      // Stop the click from also toggling the surrounding tree row.
      e.stopPropagation();
      e.preventDefault();
      onOpenMd(href, fromRepoPath);
    };

  return (
    <span className={className}>
      {tokens.map((token, i) =>
        token.kind === "text" ? (
          <Fragment key={i}>{token.text}</Fragment>
        ) : (
          <button
            key={i}
            type="button"
            className="md-link"
            onClick={handleClick(token.href)}
          >
            {token.label}
          </button>
        ),
      )}
    </span>
  );
}
