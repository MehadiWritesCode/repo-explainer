"use client";

import { Icon, ICONS } from "@/components/ui/Icon";

const actionBtn =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-semibold text-zinc-700 transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:text-indigo-600 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-indigo-500 dark:hover:text-indigo-300 dark:focus-visible:ring-offset-zinc-900";

export function GuideActions({
  copied,
  onCopy,
  onDownload,
}: {
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
}) {
  return (
    <>
      <button
        onClick={onCopy}
        aria-label={copied ? "Copied to clipboard" : "Copy analysis as markdown"}
        className={`${actionBtn} ${
          copied
            ? "border-emerald-400 text-emerald-600 dark:border-emerald-500 dark:text-emerald-300"
            : ""
        }`}
      >
        <Icon className="h-4 w-4">{copied ? ICONS.check : ICONS.copy}</Icon>
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>
      <button
        onClick={onDownload}
        aria-label="Download analysis as markdown file"
        className={actionBtn}
      >
        <Icon className="h-4 w-4">{ICONS.download}</Icon>
        <span>Download</span>
      </button>
    </>
  );
}
