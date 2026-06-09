// Typed model the parser produces and the UI consumes.
// Mirrors the Bike-format backlog fields established in docs/backlog.md.

export type Priority = "P0" | "P1" | "P2" | "P3" | "someday/maybe" | string;
export type Status =
  | "planned"
  | "in progress"
  | "blocked"
  | "dropped"
  | "completed"
  | string;

export interface BacklogTask {
  done: boolean;
  text: string;
}

export interface BacklogItem {
  id: string; // e.g. "WS-001"
  prefix: string; // e.g. "WS"
  title: string;
  status?: Status;
  priority?: Priority;
  tags: string[];
  blockedBy: string[];
  blocks: string[];
  related: string[];
  refs: string[];
  why: string[];
  tasks: BacklogTask[];
  notes: string[];
  constraints: string[];
  /** Other top-level field blocks we didn't model explicitly. */
  extraFields: { name: string; lines: string[] }[];
  /** Order the parser encountered the item — useful as a stable secondary sort. */
  sourceOrder: number;
}

/** react-arborist tree node. Each row is one of these. */
export type NodeKind =
  | "item"
  | "section" // e.g. "Why", "Tasks", "Tags"
  | "task"
  | "leaf" // a plain bullet under a section
  | "folder" // docs-tree view: a directory
  | "file"; // docs-tree view: a markdown file

export interface TreeNode {
  id: string;
  name: string;
  kind: NodeKind;
  /** Backreference to the parent BacklogItem so renderers can color-code etc. */
  item?: BacklogItem;
  task?: BacklogTask;
  /** For `kind: "file"` — repo-root path to the markdown file. */
  filePath?: string;
  children?: TreeNode[];
}

/**
 * Tri-state filter for dependency-blocking. Lets the user say "show
 * only items I'm currently waiting on" *or* "show only items I could
 * pick up right now" — the two are mutually exclusive in the UI so
 * we model them as a single state rather than two booleans.
 */
export type BlockedFilter = "all" | "blocked" | "unblocked";

export interface Filters {
  search: string;
  statuses: Set<string>;
  priorities: Set<string>;
  tags: Set<string>;
  prefixes: Set<string>;
  blockedState: BlockedFilter;
}

export const EMPTY_FILTERS: Filters = {
  search: "",
  statuses: new Set(),
  priorities: new Set(),
  tags: new Set(),
  prefixes: new Set(),
  blockedState: "all",
};
