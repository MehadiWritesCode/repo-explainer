import type { RepoFile } from "@/types/repo.types";

const MAX_CONTENT_PER_FILE = 3000;

export type FormatFilesResult = {
  text: string;
  truncatedFiles: string[]; // paths that got cut off, surfaced to the client
};

export function formatPriorityFiles(files: RepoFile[]): FormatFilesResult {
  if (files.length === 0) {
    return { text: "(No priority files found)", truncatedFiles: [] };
  }

  const truncatedFiles: string[] = [];

  const text = files
    .map((f) => {
      const truncated = f.content.slice(0, MAX_CONTENT_PER_FILE);
      const wasTruncated = f.content.length > MAX_CONTENT_PER_FILE;

      if (wasTruncated) truncatedFiles.push(f.path);

      return `### ${f.path}\n\`\`\`\n${truncated}${
        wasTruncated ? "\n... (truncated)" : ""
      }\n\`\`\``;
    })
    .join("\n\n");

  return { text, truncatedFiles };
}
