import type { BacklogItem, Filters } from "../types";

/** Case-insensitive substring match across the most useful fields. */
function matchesSearch(item: BacklogItem, search: string): boolean {
  if (!search) return true;
  const needle = search.toLowerCase().trim();
  if (!needle) return true;
  if (item.id.toLowerCase().includes(needle)) return true;
  if (item.title.toLowerCase().includes(needle)) return true;
  if ((item.status ?? "").toLowerCase().includes(needle)) return true;
  if (item.tags.some((t) => t.toLowerCase().includes(needle))) return true;
  if (item.why.some((line) => line.toLowerCase().includes(needle))) return true;
  if (item.tasks.some((t) => t.text.toLowerCase().includes(needle))) return true;
  if (item.notes.some((line) => line.toLowerCase().includes(needle))) return true;
  return false;
}

export function applyFilters(items: BacklogItem[], filters: Filters): BacklogItem[] {
  return items.filter((item) => {
    if (!matchesSearch(item, filters.search)) return false;
    if (filters.statuses.size > 0 && !filters.statuses.has(item.status ?? "")) return false;
    if (filters.priorities.size > 0 && !filters.priorities.has(item.priority ?? "")) {
      return false;
    }
    if (filters.prefixes.size > 0 && !filters.prefixes.has(item.prefix)) return false;
    if (filters.tags.size > 0) {
      const itemTagSet = new Set(item.tags);
      let intersects = false;
      for (const tag of filters.tags) {
        if (itemTagSet.has(tag)) {
          intersects = true;
          break;
        }
      }
      if (!intersects) return false;
    }
    if (filters.blockedState === "blocked" && item.blockedBy.length === 0) {
      return false;
    }
    if (filters.blockedState === "unblocked" && item.blockedBy.length > 0) {
      return false;
    }
    return true;
  });
}

/** Sorted unique value list for chip filters. */
export function uniqueSorted<T extends string>(values: T[]): T[] {
  return Array.from(new Set(values))
    .filter((v) => v && v.length > 0)
    .sort((a, b) => a.localeCompare(b));
}
