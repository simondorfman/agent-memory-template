interface Props {
  search: string;
  setSearch: (s: string) => void;
  matchCount: number;
  totalCount: number;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export function DocsToolbar({
  search,
  setSearch,
  matchCount,
  totalCount,
  onExpandAll,
  onCollapseAll,
}: Props) {
  return (
    <div className="filter-bar">
      <div className="filter-row--top">
        <input
          className="search-input"
          type="search"
          inputMode="search"
          placeholder="Filter files (path or name)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="count">
          {matchCount}/{totalCount}
        </span>
      </div>
      <div className="action-row">
        <button type="button" className="text-btn" onClick={onExpandAll}>
          Expand all
        </button>
        <button type="button" className="text-btn" onClick={onCollapseAll}>
          Collapse all
        </button>
      </div>
    </div>
  );
}
