"use client";

import { RepoInput } from "@/components/ui/RepoInput";
import { HeroTerminal } from "@/components/ui/HeroTerminal";
import { LoadingPanel } from "@/components/ui/LoadingPanel";
import { Icon, ICONS } from "@/components/ui/Icon";
import { QUICK_REPOS } from "@/lib/constants";

export function Hero({
  loading,
  onAnalyze,
}: {
  loading: boolean;
  onAnalyze: (url: string) => void;
}) {
  return (
    <section className="animate-slide-up grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
      <div>
        <span className="inline-flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          <Icon className="h-3.5 w-3.5 text-indigo-500">{ICONS.spark}</Icon>
          powered by groq &amp; gemini
        </span>

        <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          Understand any{" "}
          <span className="bg-linear-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent">
            GitHub repo
          </span>{" "}
          in seconds
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
          Paste a repository link and get an architecture overview, a clean
          file map and a step-by-step onboarding guide — written for
          developers who are new to the code.
        </p>

        <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xl shadow-indigo-500/5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
          <RepoInput onSubmit={onAnalyze} loading={loading} />

          {loading && <LoadingPanel />}

          <div className="mt-5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              or try a popular repo
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_REPOS.map(({ owner, repo, label }) => (
                <button
                  key={`${owner}/${repo}`}
                  onClick={() => onAnalyze(`https://github.com/${owner}/${repo}`)}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-xs font-medium text-zinc-700 transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
                >
                  <Icon className="h-3.5 w-3.5">{ICONS.branch}</Icon>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-3 font-mono text-xs text-zinc-500">
          public repos only · results are cached for faster loads
        </p>
      </div>

      <div className="min-w-0">
        <HeroTerminal />
      </div>
    </section>
  );
}
