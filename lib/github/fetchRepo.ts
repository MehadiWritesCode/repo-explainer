import type {
  GithubTreeResponse,
  RepoMeta,
  RepoFile,
} from "@/types/repo.types";
import { env } from "@/lib/env";

const GITHUB_API = "https://api.github.com";

export class GithubRateLimitError extends Error {
  resetAt: Date | null;

  constructor(resetAt: Date | null) {
    const when = resetAt ? ` Resets at ${resetAt.toISOString()}.` : "";
    super(`GitHub API rate limit exceeded.${when}`);
    this.name = "GithubRateLimitError";
    this.resetAt = resetAt;
  }
}

function githubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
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

  const isRateLimited =
    (res.status === 403 || res.status === 429) && remaining === "0";

  if (isRateLimited) {
    const resetAt = resetHeader ? new Date(Number(resetHeader) * 1000) : null;
    throw new GithubRateLimitError(resetAt);
  }

  throw new Error(`${context} (${res.status})`);
}

/** Step 1: get the repo's default branch */
export async function getRepoMeta(
  owner: string,
  repo: string,
): Promise<RepoMeta> {
  const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
    headers: githubHeaders(),
  });

  if (!res.ok) {
    await throwForGithubError(res, "Repo not found or inaccessible");
  }

  const json = await res.json();

  return {
    owner,
    repo,
    defaultBranch: json.default_branch,
  };
}

/** Step 2: get the full file tree (recursive) */
export async function getRepoTree(meta: RepoMeta): Promise<GithubTreeResponse> {
  const res = await fetch(
    `${GITHUB_API}/repos/${meta.owner}/${meta.repo}/git/trees/${meta.defaultBranch}?recursive=1`,
    { headers: githubHeaders() },
  );

  if (!res.ok) {
    await throwForGithubError(res, "Failed to fetch repo tree");
  }

  const json: GithubTreeResponse = await res.json();
  return json;
}

/** Step 3: fetch raw content of a single file */
export async function getFileContent(
  meta: RepoMeta,
  path: string,
): Promise<string | null> {
  const res = await fetch(
    `${GITHUB_API}/repos/${meta.owner}/${meta.repo}/contents/${path}?ref=${meta.defaultBranch}`,
    { headers: githubHeaders() },
  );

  if (!res.ok) {
    if (
      res.status === 403 &&
      res.headers.get("x-ratelimit-remaining") === "0"
    ) {
      const resetHeader = res.headers.get("x-ratelimit-reset");
      throw new GithubRateLimitError(
        resetHeader ? new Date(Number(resetHeader) * 1000) : null,
      );
    }
    return null;
  }

  const json = await res.json();

  // GitHub returns base64-encoded content for files
  if (json.encoding === "base64" && json.content) {
    return Buffer.from(json.content, "base64").toString("utf-8");
  }

  return null;
}

export async function getMultipleFileContents(
  meta: RepoMeta,
  paths: string[],
  concurrency = 5,
): Promise<RepoFile[]> {
  const results: RepoFile[] = [];
  const queue = [...paths];
  let rateLimited = false;

  async function worker() {
    while (queue.length > 0 && !rateLimited) {
      const path = queue.shift();
      if (!path) continue;

      try {
        const content = await getFileContent(meta, path);
        if (content !== null) {
          results.push({ path, content, size: content.length });
        }
      } catch (err) {
        if (err instanceof GithubRateLimitError) {
          rateLimited = true;
          console.warn(
            "GitHub rate limit hit mid-fetch, returning partial results",
          );
        } else {
          console.warn(`Failed to fetch ${path}:`, err);
        }
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  return results;
}
