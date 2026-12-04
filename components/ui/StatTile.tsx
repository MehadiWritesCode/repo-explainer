import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

export function StatTile({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500/50">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
        <Icon className="h-5 w-5">{icon}</Icon>
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
          {label}
        </p>
        <p
          title={value}
          className="truncate font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100"
        >
          {value}
        </p>
      </div>
    </div>
  );
}
