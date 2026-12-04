import { StatTile } from "@/components/ui/StatTile";
import { ICONS } from "@/components/ui/Icon";
import { CONTEXT_LABEL } from "@/lib/constants";
import type { AnalysisResult } from "@/types/analysis";

export function StatsGrid({ result }: { result: AnalysisResult }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      <StatTile
        label="Total files"
        value={result.totalFiles.toLocaleString()}
        icon={ICONS.file}
      />
      <StatTile
        label="Default branch"
        value={result.meta.defaultBranch}
        icon={ICONS.branch}
      />
      <StatTile
        label="AI model"
        value={
          result.model && result.model !== "none"
            ? result.model
            : result.provider
        }
        icon={ICONS.spark}
      />
      <StatTile
        label="Based on"
        value={CONTEXT_LABEL[result.contextLevel ?? "readme"] ?? "Analyzed"}
        icon={ICONS.book}
      />
    </div>
  );
}
