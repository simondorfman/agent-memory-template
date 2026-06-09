import { useCallback, useMemo, useRef, useState } from "react";
import type { TreeApi } from "react-arborist";
import backlogRaw from "../../../docs/backlog.md?raw";
import { parseBacklog, itemsToTree } from "./parser/parseBacklog";
import { applyFilters } from "./lib/filter";
import { EMPTY_FILTERS, type Filters, type TreeNode } from "./types";
import { FilterBar } from "./components/FilterBar";
import { BacklogTree } from "./components/BacklogTree";
import { MarkdownModal } from "./components/MarkdownModal";
import { resolveMdPath, listMdPaths } from "./lib/mdRegistry";
import { ViewSwitcher, type View } from "./components/ViewSwitcher";
import { DocsTree } from "./components/DocsTree";
import { DocsToolbar } from "./components/DocsToolbar";

export function App() {
  const items = useMemo(() => parseBacklog(backlogRaw), []);
  const [filters, setFilters] = useState<Filters>({ ...EMPTY_FILTERS });

  const filteredItems = useMemo(
    () => applyFilters(items, filters),
    [items, filters],
  );

  const treeData: TreeNode[] = useMemo(
    () => itemsToTree(filteredItems),
    [filteredItems],
  );

  const treeApiRef = useRef<TreeApi<TreeNode> | null>();

  // Set of row IDs whose long text the user has chosen to wrap in place
  // (double-tap to toggle). Stored at App level so it survives the tree
  // rebuild that happens when filters change — if a row is filtered out
  // and later returns, it comes back already-expanded.
  const [expandedTextRowIds, setExpandedTextRowIds] = useState<Set<string>>(
    () => new Set(),
  );
  const toggleTextExpand = useCallback((id: string) => {
    setExpandedTextRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // Stack of currently-open markdown docs (repo-root paths). Top = the
  // doc rendered in the modal. Tapping a .md link inside the modal
  // pushes; the back chevron pops one; the X closes everything.
  const [mdStack, setMdStack] = useState<string[]>([]);

  const openMd = useCallback((href: string, fromRepoPath: string) => {
    const resolved = resolveMdPath(href, fromRepoPath);
    if (!resolved) return;
    setMdStack((prev) => [...prev, resolved]);
  }, []);

  const openMdFile = useCallback((repoRelPath: string) => {
    setMdStack((prev) => [...prev, repoRelPath]);
  }, []);

  const pushMd = useCallback((path: string) => {
    setMdStack((prev) => [...prev, path]);
  }, []);

  const popMd = useCallback(() => {
    setMdStack((prev) => prev.slice(0, -1));
  }, []);

  const closeMd = useCallback(() => setMdStack([]), []);

  // ── Docs view state ──────────────────────────────────────────────────
  const [view, setView] = useState<View>("backlog");
  const [docsSearch, setDocsSearch] = useState("");
  const docsApiRef = useRef<TreeApi<TreeNode> | null>();
  const totalDocsCount = useMemo(() => listMdPaths().length, []);
  const matchedDocsCount = useMemo(() => {
    const q = docsSearch.trim().toLowerCase();
    if (!q) return totalDocsCount;
    return listMdPaths().filter((p) => p.toLowerCase().includes(q)).length;
  }, [docsSearch, totalDocsCount]);

  return (
    <div className="app">
      <ViewSwitcher view={view} setView={setView} />

      {view === "backlog" ? (
        <>
          <FilterBar
            items={items}
            filters={filters}
            setFilters={setFilters}
            filteredCount={filteredItems.length}
            onExpandAll={() => treeApiRef.current?.openAll()}
            onCollapseAll={() => treeApiRef.current?.closeAll()}
          />
          {filteredItems.length === 0 ? (
            <div className="empty">
              {items.length === 0
                ? "Could not parse any backlog items from docs/backlog.md."
                : "No items match the current filters."}
            </div>
          ) : (
            <BacklogTree
              data={treeData}
              apiRef={treeApiRef}
              expandedTextRowIds={expandedTextRowIds}
              onToggleTextExpand={toggleTextExpand}
              onOpenMd={openMd}
            />
          )}
        </>
      ) : (
        <>
          <DocsToolbar
            search={docsSearch}
            setSearch={setDocsSearch}
            matchCount={matchedDocsCount}
            totalCount={totalDocsCount}
            onExpandAll={() => docsApiRef.current?.openAll()}
            onCollapseAll={() => docsApiRef.current?.closeAll()}
          />
          <DocsTree
            search={docsSearch}
            apiRef={docsApiRef}
            onOpenFile={openMdFile}
          />
        </>
      )}

      {mdStack.length > 0 && (
        <MarkdownModal
          stack={mdStack}
          onClose={closeMd}
          onBack={popMd}
          onPush={pushMd}
        />
      )}
    </div>
  );
}
