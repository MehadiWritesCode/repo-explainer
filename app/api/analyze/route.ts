import { NextResponse } from "next/server";
import { parseGithubUrl } from "@/utils/parseGithubUrl";
import {
  getRepoMeta,
  getRepoTree,
  getMultipleFileContents,
  GithubRateLimitError,
} from "@/lib/github/fetchRepo";
import { filterRepoTree, pickPriorityFiles } from "@/lib/github/filterFiles";
import { buildRepoMap } from "@/lib/analysis/buildRepoMap";
import { generateArchitecture } from "@/lib/llm/generateArchitecture";
import { formatPriorityFiles } from "@/lib/llm/formatFiles";
import { cacheGetOrSet, CACHE_TTL } from "@/lib/cache";

const OVERALL_TIMEOUT_MS = 55_000;

function withOverallTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(
        () => reject(new Error(`Request exceeded ${ms}ms overall time budget`)),
        ms,
      ),
    ),
  ]);
}

async function handleAnalyze(url: string) {
  const parsed = parseGithubUrl(url);
  if (!parsed) {
    throw Object.assign(new Error("Invalid GitHub URL"), { status: 400 });
  }

  const repoKey = `${parsed.owner}/${parsed.repo}`;

  // Cache the (meta + tree + priority files) bundle — this is what changes
  // if the repo's content changes, and is cheap to keep around for a
  // few minutes without going stale in a way that matters.
  const { meta, filtered, priorityFiles } = await cacheGetOrSet(
    `repo-tree:${repoKey}`,
    CACHE_TTL.REPO_TREE_MS,
    async () => {
      const meta = await getRepoMeta(parsed.owner, parsed.repo);
      const treeResponse = await getRepoTree(meta);
      const filtered = filterRepoTree(treeResponse.tree);
      const priorityPaths = pickPriorityFiles(filtered);
      const priorityFiles = await getMultipleFileContents(meta, priorityPaths);
      return { meta, filtered, priorityFiles };
    },
  );

  const filePaths = filtered.map((f) => f.path);
  const { tree, textOutline } = buildRepoMap(filePaths);
  const { text: priorityFilesContent, truncatedFiles } =
    formatPriorityFiles(priorityFiles);

  // Cache the expensive LLM call separately, keyed by exactly what's fed
  // to the model — if the repo tree cache above is still warm and the
  // outline/content is identical, we skip Groq/Gemini entirely.
  const llmCacheKey = `architecture:${repoKey}:${textOutline.length}:${priorityFilesContent.length}`;
  const llmResult = await cacheGetOrSet(
    llmCacheKey,
    CACHE_TTL.ARCHITECTURE_MS,
    () => generateArchitecture(textOutline, priorityFilesContent),
  );

  return {
    meta,
    totalFiles: filtered.length,
    repoMap: { tree, textOutline },
    architecture: llmResult.content,
    provider: llmResult.provider,
    truncatedFiles, // let the client show "some files were shortened" if it wants to
  };
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const url = (body as { url?: unknown })?.url;
  if (typeof url !== "string" || url.trim().length === 0) {
    return NextResponse.json(
      { error: "`url` is required and must be a non-empty string" },
      { status: 400 },
    );
  }

  try {
    const result = await withOverallTimeout(
      handleAnalyze(url),
      OVERALL_TIMEOUT_MS,
    );
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof GithubRateLimitError) {
      return NextResponse.json(
        {
          error: "GitHub API rate limit exceeded. Please try again later.",
          resetAt: err.resetAt?.toISOString() ?? null,
        },
        { status: 429 },
      );
    }

    const status =
      typeof err === "object" && err !== null && "status" in err
        ? Number((err as { status: unknown }).status) || 500
        : 500;

    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status },
    );
  }
}
