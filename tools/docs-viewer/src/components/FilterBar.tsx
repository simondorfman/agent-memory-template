import type { Dispatch, SetStateAction } from "react";
import type { BacklogItem, BlockedFilter, Filters } from "../types";
import { uniqueSorted } from "../lib/filter";

interface Props {
  items: BacklogItem[];
  filters: Filters;
  setFilters: Dispatch<SetStateAction<Filters>>;
  filteredCount: number;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

function toggle<T>(set: Set<T>, value: T): Set<T> {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

export function FilterBar({
  items,
  filters,
  setFilters,
  filteredCount,
  onExpandAll,
  onCollapseAll,
}: Props) {
  const priorities = uniqueSorted(items.map((i) => i.priority ?? ""));
  const statuses = uniqueSorted(items.map((i) => i.status ?? ""));
  const prefixes = uniqueSorted(items.map((i) => i.prefix));

  return (
    <header className="filter-bar">
      <div className="filter-row filter-row--top">
        <input
          className="search-input"
          type="search"
          inputMode="search"
          placeholder={`Search ${items.length} items…`}
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
        />
        <span className="count" aria-label="visible items">
          {filteredCount}/{items.length}
        </span>
      </div>

      <div className="chip-group" role="group" aria-label="Priority">
        {priorities.map((p) => (
          <Chip
            key={p}
            label={p}
            tone={priorityTone(p)}
            active={filters.priorities.has(p)}
            onClick={() =>
              setFilters((f) => ({ ...f, priorities: toggle(f.priorities, p) }))
            }
          />
        ))}
      </div>

      <div className="chip-group" role="group" aria-label="Status">
        {statuses.map((s) => (
          <Chip
            key={s}
            label={s}
            tone={statusTone(s)}
            active={filters.statuses.has(s)}
            onClick={() =>
              setFilters((f) => ({ ...f, statuses: toggle(f.statuses, s) }))
            }
          />
        ))}
      </div>

      <details className="chip-disclosure">
        <summary>Area &amp; flags</summary>
        <div className="chip-group" role="group" aria-label="Area prefix">
          {prefixes.map((p) => (
            <Chip
              key={p}
              label={p}
              tone="neutral"
              active={filters.prefixes.has(p)}
              onClick={() =>
                setFilters((f) => ({ ...f, prefixes: toggle(f.prefixes, p) }))
              }
            />
          ))}
        </div>
        <div className="chip-group">
          {/* Mutually exclusive: clicking the inactive one switches mode;
              clicking the active one returns to "all". */}
          <Chip
            label="Blocked only"
            tone="warn"
            active={filters.blockedState === "blocked"}
            onClick={() =>
              setFilters((f) => ({
                ...f,
                blockedState: toggleBlocked(f.blockedState, "blocked"),
              }))
            }
          />
          <Chip
            label="Not blocked"
            tone="status-progress"
            active={filters.blockedState === "unblocked"}
            onClick={() =>
              setFilters((f) => ({
                ...f,
                blockedState: toggleBlocked(f.blockedState, "unblocked"),
              }))
            }
          />
          <button
            className="text-btn"
            type="button"
            onClick={() =>
              setFilters({
                search: "",
                statuses: new Set(),
                priorities: new Set(),
                tags: new Set(),
                prefixes: new Set(),
                blockedState: "all",
              })
            }
          >
            Clear filters
          </button>
        </div>
      </details>

      <div className="action-row">
        <button className="text-btn" type="button" onClick={onExpandAll}>
          Expand all
        </button>
        <button className="text-btn" type="button" onClick={onCollapseAll}>
          Collapse all
        </button>
      </div>
    </header>
  );
}

function toggleBlocked(current: BlockedFilter, target: BlockedFilter): BlockedFilter {
  return current === target ? "all" : target;
}

type ChipTone = "neutral" | "p0" | "p1" | "p2" | "p3" | "someday" | "status-progress" | "status-planned" | "status-blocked" | "status-completed" | "status-dropped" | "warn";

function Chip({
  label,
  tone,
  active,
  onClick,
}: {
  label: string;
  tone: ChipTone;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`chip chip--${tone}${active ? " chip--active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      {label}
    </button>
  );
}

export function priorityTone(p: string): ChipTone {
  switch (p) {
    case "P0":
      return "p0";
    case "P1":
      return "p1";
    case "P2":
      return "p2";
    case "P3":
      return "p3";
    case "someday/maybe":
      return "someday";
    default:
      return "neutral";
  }
}

export function statusTone(s: string): ChipTone {
  switch (s) {
    case "in progress":
      return "status-progress";
    case "planned":
      return "status-planned";
    case "blocked":
      return "status-blocked";
    case "completed":
      return "status-completed";
    case "dropped":
      return "status-dropped";
    default:
      return "neutral";
  }
}
