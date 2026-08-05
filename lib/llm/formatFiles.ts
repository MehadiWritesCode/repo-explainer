import type { RepoFile } from "@/types/repo.types";

const MAX_CONTENT_PER_FILE = 3000;

export function formatPriorityFiles(files: RepoFile[]): string {
  if (files.length === 0) {
    return "(No priority files found)";
  }

  return files
    .map((f) => {
      const truncated = f.content.slice(0, MAX_CONTENT_PER_FILE);
      const wasTruncated = f.content.length > MAX_CONTENT_PER_FILE;

      return `### ${f.path}\n\`\`\`\n${truncated}${
        wasTruncated ? "\n... (truncated)" : ""
      }\n\`\`\``;
    })
    .join("\n\n");
}
