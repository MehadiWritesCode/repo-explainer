"use client";

import { OnboardingGuide } from "@/components/onboarding/OnboardingGuide";
import { Icon, ICONS } from "@/components/ui/Icon";
import { RepoHeader } from "@/components/analysis/RepoHeader";
import { StatsGrid } from "@/components/analysis/StatsGrid";
import type { AnalysisResult } from "@/types/analysis";

export function ResultView({
  result,
  onReset,
}: {
  result: AnalysisResult;
  onReset: () => void;
}) {
  return (
    <div className="animate-fade-in space-y-6 sm:space-y-8">
      <button
        onClick={onReset}
        className="group inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      >
        <Icon className="h-4 w-4 transition-transform group-hover:-translate-x-1">
          {ICONS.back}
        </Icon>
        Analyze another repo
      </button>

      <RepoHeader result={result} />
      <StatsGrid result={result} />

      <OnboardingGuide
        content={result.architecture}
        owner={result.meta.owner}
        repo={result.meta.repo}
        fileCount={result.totalFiles}
      />
    </div>
  );
}
