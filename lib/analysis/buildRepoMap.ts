export type RepoMapNode = {
  name: string;
  path: string;
  type: "file" | "folder";
  children?: RepoMapNode[];
  fileCount?: number; // only for folders — total files nested inside
};

/**
 * Converts a flat list of file paths into a nested folder/file tree.
 * e.g. ["src/app/page.tsx", "src/utils/foo.ts"] becomes:
 * src/
 *   app/
 *     page.tsx
 *   utils/
 *     foo.ts
 */
export function buildRepoTree(filePaths: string[]): RepoMapNode[] {
  const root: RepoMapNode[] = [];

  for (const filePath of filePaths) {
    const segments = filePath.split("/");
    let currentLevel = root;
    let currentPath = "";

    segments.forEach((segment, index) => {
      currentPath = currentPath ? `${currentPath}/${segment}` : segment;
      const isFile = index === segments.length - 1;

      let existing = currentLevel.find((node) => node.name === segment);

      if (!existing) {
        existing = {
          name: segment,
          path: currentPath,
          type: isFile ? "file" : "folder",
          ...(isFile ? {} : { children: [] }),
        };
        currentLevel.push(existing);
      }

      if (!isFile && existing.children) {
        currentLevel = existing.children;
      }
    });
  }

  return root;
}

/** Recursively counts total files nested under each folder node */
export function annotateFileCounts(nodes: RepoMapNode[]): number {
  let total = 0;

  for (const node of nodes) {
    if (node.type === "file") {
      total += 1;
    } else if (node.children) {
      const count = annotateFileCounts(node.children);
      node.fileCount = count;
      total += count;
    }
  }

  return total;
}

/**
 * Renders the tree as an indented text outline — this is the format
 * we'll actually feed to the LLM (much more token-efficient than JSON).
 *
 * Example output:
 * src/ (12 files)
 *   app/ (4 files)
 *     page.tsx
 *     layout.tsx
 *   utils/ (3 files)
 *     helpers.ts
 */
export function renderTreeAsText(
  nodes: RepoMapNode[],
  depth = 0,
  maxDepth = 4,
): string {
  if (depth > maxDepth) return "";

  const indent = "  ".repeat(depth);
  let output = "";

  // folders first, then files — easier to scan
  const sorted = [...nodes].sort((a, b) => {
    if (a.type === b.type) return a.name.localeCompare(b.name);
    return a.type === "folder" ? -1 : 1;
  });

  for (const node of sorted) {
    if (node.type === "folder") {
      output += `${indent}${node.name}/ (${node.fileCount ?? 0} files)\n`;
      if (node.children) {
        output += renderTreeAsText(node.children, depth + 1, maxDepth);
      }
    } else {
      output += `${indent}${node.name}\n`;
    }
  }

  return output;
}

/**
 * Main entry point: takes raw file paths, returns both the tree
 * and a text summary ready for LLM input.
 */
export function buildRepoMap(filePaths: string[]) {
  const tree = buildRepoTree(filePaths);
  annotateFileCounts(tree);
  const textOutline = renderTreeAsText(tree);

  return { tree, textOutline };
}
