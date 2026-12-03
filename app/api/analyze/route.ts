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
import { buildHeuristicSummary } from "@/lib/analysis/heuristicSummary";
import {
  generateArchitecture,
  LLMUnavailableError,
} from "@/lib/llm/generateArchitecture";
import { formatPriorityFiles } from "@/lib/llm/formatFiles";
import { cacheGet, cacheSet, cacheGetOrSet, CACHE_TTL } from "@/lib/cache";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";
import type { GithubTreeItem, RepoMeta } from "@/types/repo.types";

const OVERALL_TIMEOUT_MS = 55_000;
const ANALYZE_LIMIT_PER_HOUR = 10;

type AnalysisResponse = {
  meta: RepoMeta;
  totalFiles: number;
  repoMap: { textOutline: string };
  architecture: string;
  provider: string;
  model: string;
  contextLevel: "readme" | "files" | "structure";
  truncatedFiles: string[];
  stale?: boolean;
};

function withOverallTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () =>
        reject(
          Object.assign(new Error(`Request exceeded ${ms}ms time budget`), {
            status: 504,
          }),
        ),
      ms,
    );
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function buildAnalysis(
  meta: RepoMeta,
  filtered: GithubTreeItem[],
): Promise<AnalysisResponse> {
  const { textOutline } = buildRepoMap(filtered.map((f) => f.path));

  const priorityPaths = pickPriorityFiles(filtered);
  const files = await getMultipleFileContents(meta, priorityPaths);
  const { text, truncatedFiles, hasReadme } = formatPriorityFiles(files);

  const llm = await generateArchitecture(textOutline, text, {
    noReadme: !hasReadme,
  });

  return {
    meta,
    totalFiles: filtered.length,
    repoMap: { textOutline },
    architecture: llm.content,
    provider: llm.provider,
    model: llm.model,
    contextLevel: hasReadme
      ? "readme"
      : files.length > 0
        ? "files"
        : "structure",
    truncatedFiles,
  };
}

async function handleAnalyze(url: string): Promise<AnalysisResponse> {
  const parsed = parseGithubUrl(url);
  if (!parsed) {
    throw Object.assign(new Error("Invalid GitHub URL"), { status: 400 });
  }

  const repoKey = `${parsed.owner}/${parsed.repo}`.toLowerCase();

  // Meta + tree: short-lived, in-memory only (can be large).
  const { meta, treeSha, filtered } = await cacheGetOrSet(
    `repo-tree:${repoKey}`,
    CACHE_TTL.REPO_TREE_MS,
    async () => {
      const meta = await getRepoMeta(parsed.owner, parsed.repo);
      const tree = await getRepoTree(meta);
      return { meta, treeSha: tree.sha, filtered: filterRepoTree(tree.tree) };
    },
  );

  // Final result: persisted (Redis), keyed by the tree SHA → auto-invalidates
  // when the repo changes, and costs ZERO LLM tokens when nothing changed.
  const analysisKey = `analysis:v1:${repoKey}:${treeSha}`;
  const lastGoodKey = `analysis-last:${repoKey}`;

  try {
    return await cacheGetOrSet<AnalysisResponse>(
      analysisKey,
      CACHE_TTL.ANALYSIS_MS,
      async () => {
        const result = await buildAnalysis(meta, filtered);
        await cacheSet(lastGoodKey, result, CACHE_TTL.LAST_GOOD_MS, true);
        return result;
      },
      true,
    );
  } catch (err) {
    if (!(err instanceof LLMUnavailableError)) throw err;

    // All AI providers exhausted → serve the previous good analysis if any…
    const last = await cacheGet<AnalysisResponse>(lastGoodKey, true);
    if (last) return { ...last, stale: true };

    // …otherwise a structural summary that needs no LLM at all.
    const paths = filtered.map((f) => f.path);
    const { textOutline } = buildRepoMap(paths);
    return {
      meta,
      totalFiles: filtered.length,
      repoMap: { textOutline },
      architecture: buildHeuristicSummary(paths),
      provider: "heuristic",
      model: "none",
      contextLevel: "structure",
      truncatedFiles: [],
    };
  }
}

export async function POST(req: Request) {
  const limit = await checkRateLimit(
    `analyze:${getClientIp(req)}`,
    ANALYZE_LIMIT_PER_HOUR,
    3600,
  );
  if (!limit.ok) {
    return NextResponse.json(
      {
        error: `Too many analyses. Please try again in ${Math.ceil(limit.retryAfterSec / 60)} minute(s).`,
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const url = (body as { url?: unknown })?.url;
  if (typeof url !== "string" || url.trim().length === 0 || url.length > 300) {
    return NextResponse.json(
      { error: "`url` is required and must be a valid GitHub URL" },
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

    console.error("Analyze failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status },
    );
  }
}
