"use client";

import { Icon, ICONS } from "@/components/ui/Icon";
import { LanguageToggle } from "@/components/onboarding/LanguageToggle";
import { GuideActions } from "@/components/onboarding/GuideActions";
import { MobileToc } from "@/components/onboarding/MobileToc";
import type { Language, TocItem } from "@/types/guide";

interface GuideHeaderProps {
  owner: string;
  repo: string;
  fileCount: number;
  language: Language;
  isTranslating: boolean;
  translationError: string | null;
  onEnglish: () => void;
  onBangla: () => void;
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
  toc: TocItem[];
  onJump: (id: string) => void;
}

export function GuideHeader({
  owner,
  repo,
  fileCount,
  language,
  isTranslating,
  translationError,
  onEnglish,
  onBangla,
  copied,
  onCopy,
  onDownload,
  toc,
  onJump,
}: GuideHeaderProps) {
  return (
    <div className="relative overflow-hidden border-b border-zinc-200 px-4 py-6 dark:border-zinc-800 sm:px-8 sm:py-8">
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl"
      />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-mono text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
            {owner}/{repo}
          </h2>
          <p className="mt-1.5 flex items-center gap-2 text-sm text-zinc-500">
            <Icon className="h-4 w-4 text-indigo-500">{ICONS.file}</Icon>
            <span className="font-mono">
              {fileCount.toLocaleString()} files analyzed
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LanguageToggle
            language={language}
            isTranslating={isTranslating}
            onEnglish={onEnglish}
            onBangla={onBangla}
          />
          <GuideActions
            copied={copied}
            onCopy={onCopy}
            onDownload={onDownload}
          />
        </div>
      </div>

      {translationError && (
        <p
          className="relative mt-3 text-sm font-medium text-rose-600 dark:text-rose-400"
          role="alert"
        >
          {translationError}
        </p>
      )}

      <MobileToc toc={toc} onJump={onJump} />
    </div>
  );
}
