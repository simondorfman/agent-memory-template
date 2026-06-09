import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Tree,
  type NodeApi,
  type NodeRendererProps,
  type TreeApi,
} from "react-arborist";
import type { TreeNode } from "../types";
import { priorityTone, statusTone } from "./FilterBar";
import { LinkifiedText } from "./LinkifiedText";

/** Repo-root path the backlog is rendered from — used as the base dir
 * when resolving relative markdown references in leaf / task text. */
const BACKLOG_REPO_PATH = "docs/backlog.md";

interface Props {
  data: TreeNode[];
  /** Imperative handle so the parent can drive expand/collapse-all. */
  apiRef?: React.MutableRefObject<TreeApi<TreeNode> | null | undefined>;
  /** Row IDs whose long text the user has chosen to wrap (double-tap). */
  expandedTextRowIds: Set<string>;
  /** Toggle handler — double-tap a row to add / remove its ID. */
  onToggleTextExpand: (id: string) => void;
  /** Opens a markdown reference in the full-screen viewer modal. */
  onOpenMd: (href: string, fromRepoPath: string) => void;
}

const COLLAPSED_ROW_HEIGHT = 40;
/** Approx pixel-width of one character at the current row font sizes. */
const APPROX_CHAR_PX = 7.2;
/** Pixels reserved per row for caret + paddings (always present). */
const ROW_CHROME_PX = 32;
/** Pixels reserved on item rows for the ID badge + the pills row. */
const ITEM_ROW_EXTRA_PX = 28 + 20; // pills line + ID badge gap
/** Line-height for wrapped rows. */
const WRAPPED_LINE_HEIGHT = 22;
/** Vertical padding for wrapped rows (top + bottom). */
const WRAPPED_VERTICAL_PADDING = 16;
/** Minimum height for a wrapped row (still has to clear the chrome). */
const WRAPPED_MIN_HEIGHT = 52;

export const BacklogTree = forwardRef<HTMLDivElement, Props>(
  function BacklogTree(
    { data, apiRef, expandedTextRowIds, onToggleTextExpand, onOpenMd },
    ref,
  ) {
    const [size, setSize] = useState({ width: 0, height: 0 });
    const containerRef = useRef<HTMLDivElement | null>(null);

    // react-arborist needs explicit width/height — measure the container.
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          setSize({ width, height });
        }
      });
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    const idAccessor = useMemo(() => (node: TreeNode) => node.id, []);

    /**
     * Per-row height. Collapsed rows are uniform at 40 px (touch-friendly).
     * Rows the user has double-tapped to "read full text" grow to whatever
     * their wrapped content needs. The estimate errs generous — extra blank
     * space at the bottom is fine; overlap is not. Char-per-line is derived
     * from the live container width so it adapts when the user rotates the
     * phone.
     */
    const rowHeight = useCallback(
      (node: NodeApi<TreeNode>) => {
        if (!expandedTextRowIds.has(node.id)) return COLLAPSED_ROW_HEIGHT;
        const text = displayTextFor(node.data);
        const usable = Math.max(160, size.width - ROW_CHROME_PX - (node.level ?? 0) * 20);
        const charsPerLine = Math.max(12, Math.floor(usable / APPROX_CHAR_PX));
        const lines = Math.max(1, Math.ceil(text.length / charsPerLine));
        const extra = node.data.kind === "item" ? ITEM_ROW_EXTRA_PX : 0;
        const estimated =
          lines * WRAPPED_LINE_HEIGHT + WRAPPED_VERTICAL_PADDING + extra;
        return Math.max(WRAPPED_MIN_HEIGHT, estimated);
      },
      [expandedTextRowIds, size.width],
    );

    return (
      <div
        className="tree-host"
        ref={(node) => {
          containerRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
      >
        {size.width > 0 && size.height > 0 && (
          <Tree<TreeNode>
            data={data}
            openByDefault={false}
            width={size.width}
            height={size.height}
            rowHeight={rowHeight}
            indent={20}
            overscanCount={6}
            disableDrag
            disableDrop
            disableEdit
            disableMultiSelection
            idAccessor={idAccessor}
            ref={(treeRef) => {
              if (apiRef) apiRef.current = treeRef;
            }}
          >
            {(props) => (
              <Row
                {...props}
                isTextExpanded={expandedTextRowIds.has(props.node.data.id)}
                onToggleTextExpand={onToggleTextExpand}
                onOpenMd={onOpenMd}
              />
            )}
          </Tree>
        )}
      </div>
    );
  },
);

/** Reasonable rendering target for the height estimate. */
function displayTextFor(node: TreeNode): string {
  switch (node.kind) {
    case "item":
      return `${node.item?.id ?? ""} ${node.item?.title ?? ""}`;
    case "task":
      return node.task?.text ?? node.name;
    case "folder":
    case "file":
    case "section":
    case "leaf":
      return node.name;
  }
}

interface RowProps extends NodeRendererProps<TreeNode> {
  isTextExpanded: boolean;
  onToggleTextExpand: (id: string) => void;
  onOpenMd: (href: string, fromRepoPath: string) => void;
}

function Row({
  node,
  style,
  dragHandle,
  isTextExpanded,
  onToggleTextExpand,
  onOpenMd,
}: RowProps) {
  const data = node.data;
  const hasChildren = !!data.children?.length;
  const item = data.item;
  const lastTapAtRef = useRef<number>(0);
  const doubleTapThresholdMs = 350;

  // Override react-arborist's inline `height` so expanded rows are free to
  // grow. The rowHeight() accessor still controls layout positioning; the
  // CSS just lets the row itself paint at `auto` height inside that slot.
  const rowStyle: React.CSSProperties = isTextExpanded
    ? { ...style, height: "auto", minHeight: WRAPPED_MIN_HEIGHT }
    : style;

  const handleClick = () => {
    const now = Date.now();
    const since = now - lastTapAtRef.current;
    lastTapAtRef.current = now;
    if (since > 0 && since < doubleTapThresholdMs) {
      // Double-tap: toggle text wrapping for this row. Reset so a third tap
      // counts as a new single tap.
      lastTapAtRef.current = 0;
      onToggleTextExpand(data.id);
      return;
    }
    // Single tap: existing behavior (toggle children, select).
    if (hasChildren) node.toggle();
    node.select();
  };

  const className = [
    "row",
    `row--${data.kind}`,
    node.isSelected ? "row--selected" : "",
    isTextExpanded ? "row--text-expanded" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={dragHandle}
      style={rowStyle}
      className={className}
      onClick={handleClick}
    >
      <span className="caret" aria-hidden>
        {hasChildren ? (node.isOpen ? "▾" : "▸") : "·"}
      </span>

      {data.kind === "item" && item && <ItemRowContent item={item} />}

      {data.kind === "section" && (
        <span className="section-name">{data.name}</span>
      )}

      {data.kind === "task" && data.task && (
        <span className="task-row">
          <span
            className={`checkbox${data.task.done ? " checkbox--done" : ""}`}
            aria-hidden
          >
            {data.task.done ? "☒" : "☐"}
          </span>
          <LinkifiedText
            className={data.task.done ? "task-text task-text--done" : "task-text"}
            text={data.task.text}
            fromRepoPath={BACKLOG_REPO_PATH}
            onOpenMd={onOpenMd}
          />
        </span>
      )}

      {data.kind === "leaf" && (
        <LinkifiedText
          className="leaf"
          text={data.name}
          fromRepoPath={BACKLOG_REPO_PATH}
          onOpenMd={onOpenMd}
        />
      )}

      {isTextExpanded && (
        <span className="wrap-hint" aria-label="double-tap again to collapse">
          ▴
        </span>
      )}
    </div>
  );
}

function ItemRowContent({ item }: { item: NonNullable<TreeNode["item"]> }) {
  return (
    <span className="item-row">
      <span className="item-id">{item.id}</span>
      <span className="item-title">{item.title}</span>
      {item.priority && (
        <span className={`pill pill--${priorityTone(item.priority)}`}>{item.priority}</span>
      )}
      {item.status && (
        <span className={`pill pill--${statusTone(item.status)}`}>{item.status}</span>
      )}
      {item.blockedBy.length > 0 && (
        <span className="pill pill--warn" title={`Blocked by: ${item.blockedBy.join(", ")}`}>
          blocked
        </span>
      )}
    </span>
  );
}
