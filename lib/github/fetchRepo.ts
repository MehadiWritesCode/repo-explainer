import type {
  GithubTreeResponse,
  RepoMeta,
  RepoFile,
} from "@/types/repo.types";
import { env } from "@/lib/env";

const GITHUB_API = "https://api.github.com";
const RAW_BASE = "https://raw.githubusercontent.com";
const FETCH_TIMEOUT_MS = 10_000;
const MAX_FILE_CHARS = 20_000;

export class GithubRateLimitError extends Error {
  resetAt: Date | null;

  constructor(resetAt: Date | null) {
    const when = resetAt ? ` Resets at ${resetAt.toISOString()}.` : "";
    super(`GitHub API rate limit exceeded.${when}`);
    this.name = "GithubRateLimitError";
    this.resetAt = resetAt;
  }
}

function httpError(message: string, status: number): Error {
  return Object.assign(new Error(message), { status });
}

function githubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "repo-explainer-app",
  };
  if (env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function throwForGithubError(
  res: Response,
  context: string,
): Promise<never> {
  const remaining = res.headers.get("x-ratelimit-remaining");
  const resetHeader = res.headers.get("x-ratelimit-reset");

  if ((res.status === 403 || res.status === 429) && remaining === "0") {
    throw new GithubRateLimitError(
      resetHeader ? new Date(Number(resetHeader) * 1000) : null,
    );
  }
  if (res.status === 404) {
    throw httpError("Repository not found. Is it public?", 404);
  }
  throw httpError(`${context} (${res.status})`, 502);
}

/** Step 1: get the repo's default branch */
export async function getRepoMeta(
  owner: string,
  repo: string,
): Promise<RepoMeta> {
  const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
    headers: githubHeaders(),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) await throwForGithubError(res, "Repo lookup failed");

  const json = await res.json();
  return { owner, repo, defaultBranch: json.default_branch };
}

/** Step 2: get the full file tree (recursive). `sha` changes when content changes. */
export async function getRepoTree(meta: RepoMeta): Promise<GithubTreeResponse> {
  const res = await fetch(
    `${GITHUB_API}/repos/${meta.owner}/${meta.repo}/git/trees/${meta.defaultBranch}?recursive=1`,
    { headers: githubHeaders(), signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
  );
  if (!res.ok) await throwForGithubError(res, "Failed to fetch repo tree");

  return (await res.json()) as GithubTreeResponse;
}

/** Step 3: raw file content — raw.githubusercontent.com does NOT use the REST API quota. */
export async function getFileContent(
  meta: RepoMeta,
  path: string,
): Promise<string | null> {
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  const url = `${RAW_BASE}/${meta.owner}/${meta.repo}/refs/heads/${meta.defaultBranch}/${encoded}`;

  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return (await res.text()).slice(0, MAX_FILE_CHARS);
  } catch (err) {
    console.warn(`Failed to fetch ${path}:`, err);
    return null;
  }
}

/** Fetches in parallel but returns files in the SAME order as `paths` (priority order). */
export async function getMultipleFileContents(
  meta: RepoMeta,
  paths: string[],
  concurrency = 5,
): Promise<RepoFile[]> {
  const results: (RepoFile | null)[] = new Array(paths.length).fill(null);
  let next = 0;

  async function worker() {
    while (true) {
      const i = next++;
      if (i >= paths.length) return;
      const content = await getFileContent(meta, paths[i]);
      if (content !== null) {
        results[i] = { path: paths[i], content, size: content.length };
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, paths.length) }, () => worker()),
  );

  return results.filter((r): r is RepoFile => r !== null);
}
