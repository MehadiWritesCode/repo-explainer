"use client";

import { Icon, ICONS } from "@/components/ui/Icon";
import type { TocItem } from "@/types/guide";

export function MobileToc({
  toc,
  onJump,
}: {
  toc: TocItem[];
  onJump: (id: string) => void;
}) {
  if (toc.length === 0) return null;

  return (
    <details className="group relative mt-5 rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/60 lg:hidden">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
        <Icon className="h-4 w-4">{ICONS.list}</Icon>
        On this page
        <span className="ml-auto text-xs text-zinc-400 transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <ul className="max-h-64 space-y-0.5 overflow-y-auto border-t border-zinc-200 p-2 dark:border-zinc-700">
        {toc.map((item) => (
          <li key={item.id}>
            <button
              onClick={(e) => {
                onJump(item.id);
                (e.currentTarget.closest("details") as HTMLDetailsElement).open =
                  false;
              }}
              className={`block w-full rounded-md px-2 py-1.5 text-left text-sm text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-300 dark:hover:bg-zinc-700 ${
                item.level === 3 ? "pl-6 text-[13px]" : ""
              }`}
            >
              {item.text}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
