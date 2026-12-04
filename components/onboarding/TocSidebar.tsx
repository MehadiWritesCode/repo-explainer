"use client";

import type { TocItem } from "@/types/guide";

export function TocSidebar({
  toc,
  activeId,
  onJump,
}: {
  toc: TocItem[];
  activeId: string;
  onJump: (id: string) => void;
}) {
  return (
    <aside className="hidden lg:block">
      <nav
        aria-label="On this page"
        className="sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto pr-2"
      >
        <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          On this page
        </p>
        {toc.length === 0 ? (
          <p className="text-xs text-zinc-500">No sections</p>
        ) : (
          <ul className="space-y-0.5 border-l border-zinc-200 dark:border-zinc-800">
            {toc.map((item) => {
              const active = item.id === activeId;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => onJump(item.id)}
                    aria-current={active ? "true" : undefined}
                    className={`-ml-px block w-full border-l-2 py-1.5 text-left text-sm transition-colors ${
                      item.level === 3 ? "pl-6 text-[13px]" : "pl-3"
                    } ${
                      active
                        ? "border-indigo-500 font-semibold text-indigo-600 dark:text-indigo-300"
                        : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                    }`}
                  >
                    {item.text}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    </aside>
  );
}
