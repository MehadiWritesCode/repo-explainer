"use client";

import { useEffect, useState } from "react";

const LINES: { text: string; cls: string }[] = [
  { text: "$ explain github.com/vercel/next.js", cls: "text-zinc-100" },
  {
    text: "✓ Fetching repository tree        (4,812 files)",
    cls: "text-emerald-400",
  },
  {
    text: "✓ Reading key files               (README, package.json)",
    cls: "text-emerald-400",
  },
  { text: "✓ Generating AI insights", cls: "text-emerald-400" },
  { text: "", cls: "" },
  { text: "next.js/", cls: "text-indigo-300" },
  { text: "├── packages/", cls: "text-zinc-400" },
  { text: "│   ├── next/          ← core framework", cls: "text-zinc-400" },
  { text: "│   └── create-next-app/", cls: "text-zinc-400" },
  { text: "├── examples/", cls: "text-zinc-400" },
  { text: "└── docs/", cls: "text-zinc-400" },
  { text: "", cls: "" },
  { text: "→ Start with: packages/next/src/server/", cls: "text-amber-300" },
];

// Precompute, once at module level, where each line starts in the
// "global character stream" (each line counts its length + 1 newline).
const STARTS: number[] = [];
let TOTAL = 0;
for (const l of LINES) {
  STARTS.push(TOTAL);
  TOTAL += l.text.length + 1;
}

export function HeroTerminal() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(TOTAL);
      return;
    }
    const id = setInterval(() => {
      setCount((c) => {
        if (c >= TOTAL) {
          clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, 22);
    return () => clearInterval(id);
  }, []);

  const done = count >= TOTAL;

  // The line currently being typed: the last line whose start <= count.
  let activeLine = 0;
  for (let i = 0; i < STARTS.length; i++) {
    if (STARTS[i] <= count) activeLine = i;
  }

  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl shadow-indigo-500/10"
    >
      <div className="flex items-center gap-2 border-b border-zinc-800 bg-zinc-900 px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-rose-500/80" />
        <span className="h-3 w-3 rounded-full bg-amber-400/80" />
        <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
        <span className="ml-3 font-mono text-xs text-zinc-500">
          explain-this-codebase
        </span>
      </div>

      <pre className="min-h-84 overflow-x-auto p-4 font-mono text-[12px] leading-6 sm:p-5 sm:text-[13px]">
        {LINES.map((l, i) => {
          // Pure computation: no mutation of outer variables.
          const visibleChars = Math.max(0, count - STARTS[i]);
          const shown = l.text.slice(0, visibleChars);
          const showCursor = !done && i === activeLine;

          return (
            <div key={i} className={`${l.cls} min-h-6 whitespace-pre`}>
              {shown}
              {showCursor && (
                <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-indigo-400" />
              )}
            </div>
          );
        })}
      </pre>
    </div>
  );
}
