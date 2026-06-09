export type View = "backlog" | "docs";

interface Props {
  view: View;
  setView: (v: View) => void;
}

export function ViewSwitcher({ view, setView }: Props) {
  return (
    <div className="view-switcher" role="tablist" aria-label="View">
      <button
        type="button"
        role="tab"
        aria-selected={view === "backlog"}
        className={`view-tab${view === "backlog" ? " view-tab--active" : ""}`}
        onClick={() => setView("backlog")}
      >
        Backlog
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={view === "docs"}
        className={`view-tab${view === "docs" ? " view-tab--active" : ""}`}
        onClick={() => setView("docs")}
      >
        Docs
      </button>
    </div>
  );
}
