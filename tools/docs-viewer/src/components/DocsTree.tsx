import { useEffect, useMemo, useRef, useState } from "react";
import {
  Tree,
  type NodeRendererProps,
  type TreeApi,
} from "react-arborist";
import type { TreeNode } from "../types";
import { buildDocsTree } from "../lib/docsTree";
import { listMdPaths } from "../lib/mdRegistry";

interface Props {
  /** Free-text filter applied to file basenames + folder names. */
  search: string;
  /** Imperative handle so the parent can drive expand/collapse-all. */
  apiRef?: React.MutableRefObject<TreeApi<TreeNode> | null | undefined>;
  /** Open a markdown file in the modal viewer. */
  onOpenFile: (repoRelPath: string) => void;
}

const ROW_HEIGHT = 40;

export function DocsTree({ search, apiRef, onOpenFile }: Props) {
  const allPaths = useMemo(() => listMdPaths(), []);
  const filteredPaths = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allPaths;
    return allPaths.filter((p) => p.toLowerCase().includes(q));
  }, [allPaths, search]);

  const treeData = useMemo(() => buildDocsTree(filteredPaths), [filteredPaths]);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);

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

  // When the user is actively filtering, auto-open everything so the
  // matches are visible without manual drilling. When the filter is
  // cleared, collapse back to the top level so the view isn't a wall.
  const treeRef = useRef<TreeApi<TreeNode> | null>();
  useEffect(() => {
    if (!treeRef.current) return;
    if (search.trim()) treeRef.current.openAll();
    else treeRef.current.closeAll();
  }, [search]);

  if (filteredPaths.length === 0) {
    return (
      <div className="tree-host" ref={containerRef}>
        <div className="empty">No markdown files match the filter.</div>
      </div>
    );
  }

  return (
    <div className="tree-host" ref={containerRef}>
      {size.width > 0 && size.height > 0 && (
        <Tree<TreeNode>
          data={treeData}
          openByDefault={false}
          width={size.width}
          height={size.height}
          rowHeight={ROW_HEIGHT}
          indent={20}
          overscanCount={8}
          disableDrag
          disableDrop
          disableEdit
          disableMultiSelection
          idAccessor={(node) => node.id}
          ref={(t) => {
            treeRef.current = t;
            if (apiRef) apiRef.current = t;
          }}
        >
          {(props) => <DocsRow {...props} onOpenFile={onOpenFile} />}
        </Tree>
      )}
    </div>
  );
}

interface DocsRowProps extends NodeRendererProps<TreeNode> {
  onOpenFile: (repoRelPath: string) => void;
}

function DocsRow({ node, style, dragHandle, onOpenFile }: DocsRowProps) {
  const data = node.data;
  const isFolder = data.kind === "folder";

  const handleClick = () => {
    if (isFolder) {
      node.toggle();
      node.select();
      return;
    }
    if (data.filePath) onOpenFile(data.filePath);
  };

  const className = [
    "row",
    isFolder ? "row--folder" : "row--file",
    node.isSelected ? "row--selected" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={dragHandle} style={style} className={className} onClick={handleClick}>
      <span className="caret" aria-hidden>
        {isFolder ? (node.isOpen ? "▾" : "▸") : "·"}
      </span>
      <span className="docs-icon" aria-hidden>
        {isFolder ? (node.isOpen ? "📂" : "📁") : "📄"}
      </span>
      <span className={isFolder ? "docs-folder-name" : "docs-file-name"}>
        {data.name}
      </span>
    </div>
  );
}
