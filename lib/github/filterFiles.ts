import type { GithubTreeItem } from "@/types/repo.types";

const IGNORED_DIRS = [
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  "out",
  "target",
  "vendor",
  "__pycache__",
  ".venv",
  "venv",
  "coverage",
  ".gradle",
  ".idea",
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

const MAX_FILE_SIZE = 50_000;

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

const TEXT_FILE =
  /\.(ts|tsx|js|jsx|mjs|cjs|py|go|rs|java|kt|rb|php|cs|c|cc|cpp|h|hpp|swift|md|rst|json|toml|ya?ml|gradle|xml|sh)$/i;
const SPECIAL_NAMES = /(^|\/)(Dockerfile|Makefile)$/;

const SCORE_RULES: Array<[RegExp, number]> = [
  [/^readme(\.(md|rst|txt))?$/i, 100], // root README only
  [
    /(^|\/)(package\.json|pyproject\.toml|go\.mod|Cargo\.toml|pom\.xml|build\.gradle(\.kts)?|composer\.json|Gemfile|requirements\.txt)$/,
    90,
  ],
  [/(^|\/)(architecture|contributing|design)\.md$/i, 50],
  [
    /(^|\/)(main|index|app|server|cli|manage|wsgi|asgi)\.(ts|tsx|js|jsx|mjs|py|go|rs|java|kt|rb|php|cs)$/,
    70,
  ],
  [/^(src\/)?app\/(page|layout)\.(tsx|jsx)$/, 55],
  [/(^|\/)(Dockerfile|docker-compose\.ya?ml|Makefile)$/, 60],
  [/(^|\/)(next|vite|webpack|nuxt|svelte|astro)\.config\.(js|ts|mjs|cjs)$/, 40],
  [/(^|\/)(routes?|api|controllers?|handlers?)\//, 30],
  [/(^|\/)(models?|schema|entities)\//, 25],
  [/(^|\/)(tests?|spec|__tests__|fixtures|examples?|docs?|\.github)\//i, -40],
  [/\.(test|spec)\.[a-z]+$/i, -40],
];

/** Higher = more useful for understanding the repo. Score <= 0 → skipped. */
export function scoreFile(path: string, size = 0): number {
  if (!TEXT_FILE.test(path) && !SPECIAL_NAMES.test(path)) return -1000;

  let score = 0;
  for (const [re, weight] of SCORE_RULES) {
    if (re.test(path)) score += weight;
  }

  const depth = path.split("/").length - 1;
  score -= depth * 5; // deeper files matter less
  if (size > 0 && size < 100) score -= 30; // nearly empty

  return score;
}

/** Best-first list of file paths worth fetching (monorepo-friendly). */
export function pickPriorityFiles(
  items: GithubTreeItem[],
  limit = 14,
): string[] {
  return items
    .map((item) => ({
      path: item.path,
      score: scoreFile(item.path, item.size),
    }))
    .filter((f) => f.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((f) => f.path);
}
