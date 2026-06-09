import type { TreeNode } from "../types";

// Build a folder/file tree from a flat list of repo-root markdown paths.
// Folders are emitted first within each level, files second; everything
// is sorted alphabetically. Because the tree is derived purely from the
// list of `.md` paths, every folder it contains has, by construction,
// at least one markdown descendant — so the "only folders that have
// markdown files in them" rule is satisfied for free.

interface BuildNode {
  name: string;
  path: string; // repo-root path so far ("" for the synthetic root)
  folders: Map<string, BuildNode>;
  files: string[]; // basenames of md files directly in this folder
}

function emptyBuildNode(name: string, path: string): BuildNode {
  return { name, path, folders: new Map(), files: [] };
}

export function buildDocsTree(repoRelPaths: string[]): TreeNode[] {
  const root = emptyBuildNode("", "");

  for (const path of repoRelPaths) {
    const parts = path.split("/");
    let cursor = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const segment = parts[i];
      let next = cursor.folders.get(segment);
      if (!next) {
        const childPath = cursor.path ? `${cursor.path}/${segment}` : segment;
        next = emptyBuildNode(segment, childPath);
        cursor.folders.set(segment, next);
      }
      cursor = next;
    }
    cursor.files.push(parts[parts.length - 1]);
  }

  return toTreeNodes(root);
}

function toTreeNodes(node: BuildNode): TreeNode[] {
  const folderNodes: TreeNode[] = Array.from(node.folders.values())
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((folder) => ({
      id: `dir:${folder.path}`,
      name: folder.name,
      kind: "folder",
      children: toTreeNodes(folder),
    }));

  const fileNodes: TreeNode[] = node.files
    .slice()
    .sort((a, b) => a.localeCompare(b))
    .map((basename) => {
      const filePath = node.path ? `${node.path}/${basename}` : basename;
      return {
        id: `file:${filePath}`,
        name: basename,
        kind: "file",
        filePath,
      };
    });

  return [...folderNodes, ...fileNodes];
}
