import type { BacklogItem, BacklogTask, TreeNode } from "../types";

// ─────────────────────────────────────────────────────────────────────────────
// Outline backlog parser
//
// The backlog is a tab-indented outline of "- " bullets — the shape Bike
// Outliner produces, and the shape this template's docs/backlog.md uses.
// Each indent level is one TAB (not spaces). We parse the file into a
// generic outline tree, find the first top-level "# …" heading, and walk
// its children as backlog items.
//
// An item is any child whose text starts with an ID like `WS-001`
// (uppercase prefix + dash + three digits — see ITEM_ID_RE below). Edit
// that regex if your project uses a different ID convention.
//
// This is deliberately NOT a general markdown parser — it only supports
// the structure docs/backlog.md uses.
// ─────────────────────────────────────────────────────────────────────────────

interface OutlineNode {
  depth: number;
  text: string;
  children: OutlineNode[];
}

const ITEM_ID_RE = /^([A-Z]+)-(\d{3})\b/;

/** Parse the tab-indented outline. Returns a synthetic root of top-level rows. */
function parseOutline(source: string): OutlineNode {
  const root: OutlineNode = { depth: -1, text: "", children: [] };
  const stack: OutlineNode[] = [root];

  // Trim a leading Bike metadata header (--- … ---) if present. Bike
  // Outliner writes one; plain-text backlogs won't have it.
  let lines = source.split("\n");
  if (lines[0]?.trim() === "---") {
    const end = lines.findIndex((line, i) => i > 0 && line.trim() === "---");
    if (end > 0) lines = lines.slice(end + 1);
  }

  for (const raw of lines) {
    if (raw.trim() === "") continue;
    // Outline lines look like: \t* - text
    const match = raw.match(/^(\t*)- (.*)$/);
    if (!match) continue;
    const depth = match[1].length;
    const text = match[2];
    const node: OutlineNode = { depth, text, children: [] };
    // Pop the stack until parent's depth is depth - 1.
    while (stack.length > 0 && stack[stack.length - 1].depth >= depth) {
      stack.pop();
    }
    const parent = stack[stack.length - 1] ?? root;
    parent.children.push(node);
    stack.push(node);
  }
  return root;
}

/**
 * Find the backlog section: the first top-level row that looks like a
 * markdown heading (`# Something`). In this template that is
 * `# Project Backlog`; any leading "README"/notes rows above it are
 * skipped because they don't start with `#`.
 */
function findBacklogSection(root: OutlineNode): OutlineNode | undefined {
  return root.children.find((node) => /^#\s+/.test(node.text.trim()));
}

/** Strip "Foo: bar" → { key: "Foo", value: "bar" }, or undefined if no colon. */
function splitKeyValue(text: string): { key: string; value: string } | undefined {
  const idx = text.indexOf(":");
  if (idx < 0) return undefined;
  return {
    key: text.slice(0, idx).trim(),
    value: text.slice(idx + 1).trim(),
  };
}

/** "[x] foo" / "[ ] foo" → BacklogTask, or undefined. */
function parseTask(text: string): BacklogTask | undefined {
  const match = text.match(/^\[( |x|X)\]\s*(.*)$/);
  if (!match) return undefined;
  return { done: match[1].toLowerCase() === "x", text: match[2] };
}

/** Collect a field's value list (children of a section like Why / Refs / Tags). */
function collectChildLines(node: OutlineNode): string[] {
  return node.children.map((child) => child.text);
}

function collectTasks(node: OutlineNode): BacklogTask[] {
  const tasks: BacklogTask[] = [];
  for (const child of node.children) {
    const task = parseTask(child.text);
    if (task) tasks.push(task);
  }
  return tasks;
}

function parseItem(node: OutlineNode, sourceOrder: number): BacklogItem | undefined {
  const idMatch = node.text.match(ITEM_ID_RE);
  if (!idMatch) return undefined;

  const id = `${idMatch[1]}-${idMatch[2]}`;
  const prefix = idMatch[1];
  const title = node.text.slice(idMatch[0].length).trim();

  const item: BacklogItem = {
    id,
    prefix,
    title,
    tags: [],
    blockedBy: [],
    blocks: [],
    related: [],
    refs: [],
    why: [],
    tasks: [],
    notes: [],
    constraints: [],
    extraFields: [],
    sourceOrder,
  };

  for (const fieldNode of node.children) {
    const kv = splitKeyValue(fieldNode.text);
    if (!kv) continue;
    const valueOrChildren = kv.value.length > 0 ? [kv.value] : collectChildLines(fieldNode);
    switch (kv.key) {
      case "Status":
        item.status = (kv.value || valueOrChildren[0] || "").trim();
        break;
      case "Priority":
        item.priority = (kv.value || valueOrChildren[0] || "").trim();
        break;
      case "Tags":
        item.tags = valueOrChildren;
        break;
      case "Blocked by":
        item.blockedBy = valueOrChildren;
        break;
      case "Blocks":
        item.blocks = valueOrChildren;
        break;
      case "Related":
        item.related = valueOrChildren;
        break;
      case "Refs":
        item.refs = valueOrChildren;
        break;
      case "Why":
        item.why = valueOrChildren;
        break;
      case "Tasks":
        item.tasks = collectTasks(fieldNode);
        break;
      case "Notes":
        item.notes = valueOrChildren;
        break;
      case "Constraints":
        item.constraints = valueOrChildren;
        break;
      default:
        item.extraFields.push({ name: kv.key, lines: valueOrChildren });
        break;
    }
  }
  return item;
}

export function parseBacklog(source: string): BacklogItem[] {
  const root = parseOutline(source);
  const section = findBacklogSection(root);
  if (!section) return [];
  const items: BacklogItem[] = [];
  for (const child of section.children) {
    const item = parseItem(child, items.length);
    if (item) items.push(item);
  }
  return items;
}

// ─────────────────────────────────────────────────────────────────────────────
// Tree construction for react-arborist
// ─────────────────────────────────────────────────────────────────────────────

function nonEmpty<T>(value: T[] | undefined): value is T[] {
  return !!value && value.length > 0;
}

/** Build a TreeNode for one BacklogItem with sections as children. */
export function itemToTreeNode(item: BacklogItem): TreeNode {
  const sections: TreeNode[] = [];

  // Status + Priority are intentionally NOT duplicated as leaf
  // children — they already render as colored pills on the item row
  // itself. Adding them as leaves both wastes vertical space and
  // caused a row-overlap bug in the first mobile pass.

  const appendSection = (name: string, values: string[]) => {
    if (!nonEmpty(values)) return;
    sections.push({
      id: `${item.id}::${name.toLowerCase().replace(/\s+/g, "-")}`,
      name,
      kind: "section",
      item,
      children: values.map((value, i) => ({
        id: `${item.id}::${name}::${i}`,
        name: value,
        kind: "leaf",
        item,
      })),
    });
  };

  appendSection("Tags", item.tags);
  appendSection("Blocked by", item.blockedBy);
  appendSection("Blocks", item.blocks);
  appendSection("Related", item.related);
  appendSection("Why", item.why);

  if (nonEmpty(item.tasks)) {
    sections.push({
      id: `${item.id}::tasks`,
      name: `Tasks (${item.tasks.filter((t) => !t.done).length} open / ${item.tasks.length} total)`,
      kind: "section",
      item,
      children: item.tasks.map((task, i) => ({
        id: `${item.id}::task::${i}`,
        name: task.text,
        kind: "task",
        item,
        task,
      })),
    });
  }

  appendSection("Constraints", item.constraints);
  appendSection("Refs", item.refs);
  appendSection("Notes", item.notes);

  for (const extra of item.extraFields) {
    appendSection(extra.name, extra.lines);
  }

  return {
    id: item.id,
    name: `${item.id} ${item.title}`,
    kind: "item",
    item,
    children: sections.length > 0 ? sections : undefined,
  };
}

export function itemsToTree(items: BacklogItem[]): TreeNode[] {
  return items.map(itemToTreeNode);
}
