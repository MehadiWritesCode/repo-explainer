import { Badge } from "@/components/ui/Badge";
import { Icon, ICONS } from "@/components/ui/Icon";
import type { AnalysisResult } from "@/types/analysis";

export function RepoHeader({ result }: { result: AnalysisResult }) {
  const { meta } = result;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl"
      />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 font-mono text-2xl font-bold text-white shadow-lg shadow-indigo-500/30">
            {meta.repo.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-mono text-sm text-zinc-500">
              {meta.owner} /
            </p>
            <h2 className="truncate font-mono text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
              {meta.repo}
            </h2>
          </div>
        </div>

        <a
          href={`https://github.com/${meta.owner}/${meta.repo}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex w-fit items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-zinc-700 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          View on GitHub
          <Icon className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
            {ICONS.external}
          </Icon>
        </a>
      </div>

      <div className="relative mt-5 flex flex-wrap gap-2">
        {result.contextLevel === "readme" && (
          <Badge tone="emerald">✓ README + code analyzed</Badge>
        )}
        {result.contextLevel === "files" && (
          <Badge tone="amber">No README — inferred from code</Badge>
        )}
        {result.contextLevel === "structure" && (
          <Badge tone="amber">Inferred from file structure</Badge>
        )}
        {result.stale && <Badge tone="amber">Cached result (AI is busy)</Badge>}
        {result.provider === "heuristic" ? (
          <Badge tone="slate">Basic summary — AI unavailable</Badge>
        ) : (
          <Badge tone="indigo">
            <Icon className="h-3.5 w-3.5">{ICONS.spark}</Icon>
            <span className="capitalize">{result.provider}</span>
          </Badge>
        )}
      </div>
    </div>
  );
}
