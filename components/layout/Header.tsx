"use client";

import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Icon, ICONS } from "@/components/ui/Icon";

export function Header({
  hasResult,
  onReset,
}: {
  hasResult: boolean;
  onReset: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/70 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/70">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Logo />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Explain This Codebase
          </p>
          <p className="hidden font-mono text-xs text-zinc-500 sm:block">
            ai-powered repo analysis &amp; onboarding
          </p>
        </div>

        {hasResult ? (
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-white transition-all hover:bg-zinc-700 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            <Icon className="h-4 w-4">{ICONS.search}</Icon>
            <span className="hidden sm:inline">New analysis</span>
            <span className="sm:hidden">New</span>
          </button>
        ) : (
          <span className="hidden items-center gap-2 rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 font-mono text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 sm:inline-flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            free · no sign-up
          </span>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
