import type {
  GithubTreeResponse,
  RepoMeta,
  RepoFile,
} from "@/types/repo.types";

const GITHUB_API = "https://api.github.com";

function githubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "repo-explainer-app",
  };

  // Optional: raises rate limit from 60/hr to 5000/hr.
  // Only needed if you expect heavy usage/demo traffic.
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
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
    throw new Error(`Repo not found or inaccessible (${res.status})`);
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
    throw new Error(`Failed to fetch repo tree (${res.status})`);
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

  if (!res.ok) return null;

  const json = await res.json();

  // GitHub returns base64-encoded content for files
  if (json.encoding === "base64" && json.content) {
    return Buffer.from(json.content, "base64").toString("utf-8");
  }

  return null;
}

/** Fetch content for multiple files in parallel, with a concurrency cap */
export async function getMultipleFileContents(
  meta: RepoMeta,
  paths: string[],
  concurrency = 5,
): Promise<RepoFile[]> {
  const results: RepoFile[] = [];
  const queue = [...paths];

  async function worker() {
    while (queue.length > 0) {
      const path = queue.shift();
      if (!path) continue;

      const content = await getFileContent(meta, path);
      if (content !== null) {
        results.push({ path, content, size: content.length });
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  return results;
}
