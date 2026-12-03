import type { RepoFile } from "@/types/repo.types";

const MAX_TOTAL_TOKENS = 3500; // budget for all file contents combined
const README_MAX_CHARS = 3500;
const FILE_MAX_CHARS = 2000;

const estimateTokens = (s: string) => Math.ceil(s.length / 4);
const isReadme = (path: string) => /^readme(\.(md|rst|txt))?$/i.test(path);

export type FormatFilesResult = {
  text: string;
  truncatedFiles: string[]; // cut short or dropped because of the token budget
  hasReadme: boolean;
};

/** `files` must already be in priority order (best first). */
export function formatPriorityFiles(files: RepoFile[]): FormatFilesResult {
  const hasReadme = files.some(
    (f) => isReadme(f.path) && f.content.trim().length >= 400,
  );

  if (files.length === 0) {
    return { text: "(No priority files found)", truncatedFiles: [], hasReadme };
  }

  const truncatedFiles: string[] = [];
  const blocks: string[] = [];
  let used = 0;

  for (const f of files) {
    const cap = isReadme(f.path) ? README_MAX_CHARS : FILE_MAX_CHARS;
    const wasTruncated = f.content.length > cap;
    const body = f.content.slice(0, cap);
    const block = `### ${f.path}\n\`\`\`\n${body}${
      wasTruncated ? "\n... (truncated)" : ""
    }\n\`\`\``;

    const tokens = estimateTokens(block);
    if (used + tokens > MAX_TOTAL_TOKENS) {
      truncatedFiles.push(f.path);
      continue;
    }

    used += tokens;
    blocks.push(block);
    if (wasTruncated) truncatedFiles.push(f.path);
  }

  return {
    text: blocks.length > 0 ? blocks.join("\n\n") : "(No priority files found)",
    truncatedFiles,
    hasReadme,
  };
}
