import type { GithubTreeItem } from "@/types/repo.types";

const IGNORED_DIRS = [
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  "vendor",
  "__pycache__",
  ".venv",
  "venv",
  "coverage",
];

const IGNORED_FILE_PATTERNS = [
  /\.lock$/,
  /package-lock\.json$/,
  /yarn\.lock$/,
  /pnpm-lock\.yaml$/,
  /\.(png|jpg|jpeg|gif|svg|ico|webp|woff|woff2|ttf|eot)$/i,
  /\.(mp4|mp3|wav|avi|mov)$/i,
  /\.min\.(js|css)$/,
];

const MAX_FILE_SIZE = 50_000; // ~50KB, skip huge generated/data files

export function isIgnoredPath(path: string): boolean {
  const segments = path.split("/");
  if (segments.some((seg) => IGNORED_DIRS.includes(seg))) return true;
  if (IGNORED_FILE_PATTERNS.some((pattern) => pattern.test(path))) return true;
  return false;
}

/** Filters the raw GitHub tree down to relevant blobs (files) only */
export function filterRepoTree(items: GithubTreeItem[]): GithubTreeItem[] {
  return items.filter((item) => {
    if (item.type !== "blob") return false;
    if (isIgnoredPath(item.path)) return false;
    if (item.size && item.size > MAX_FILE_SIZE) return false;
    return true;
  });
}

/** Picks high-priority files to actually fetch content for (README, configs, entry points) */
export function pickPriorityFiles(items: GithubTreeItem[]): string[] {
  const priorityPatterns = [
    /^readme\.md$/i,
    /^package\.json$/,
    /^requirements\.txt$/,
    /^pyproject\.toml$/,
    /^go\.mod$/,
    /^cargo\.toml$/,
    /^next\.config\.(js|ts|mjs)$/,
    /^tsconfig\.json$/,
    /^(src\/)?main\.(py|go|rs|ts|js)$/,
    /^(app|src)\/(page|index|app)\.(tsx?|jsx?)$/,
    /^index\.(ts|js)$/,
  ];

  return items
    .filter((item) =>
      priorityPatterns.some((pattern) => pattern.test(item.path)),
    )
    .map((item) => item.path);
}
