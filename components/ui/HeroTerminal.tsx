"use client";

import { useEffect, useMemo, useState } from "react";

/*
 * Each line has:
 *  - text:  always shown (fits 320px wide screens)
 *  - extra: appended only on >= 640px (annotations that get cut off on mobile)
 */
const LINES: { text: string; extra?: string; cls: string }[] = [
  { text: "$ explain github.com/vercel/next.js", cls: "text-zinc-100" },
  {
    text: "✓ Fetching repository tree",
    extra: "        (4,812 files)",
    cls: "text-emerald-400",
  },
  {
    text: "✓ Reading key files",
    extra: "               (README, package.json)",
    cls: "text-emerald-400",
  },
  { text: "✓ Generating AI insights", cls: "text-emerald-400" },
  { text: "", cls: "" },
  { text: "next.js/", cls: "text-indigo-300" },
  { text: "├── packages/", cls: "text-zinc-400" },
  {
    text: "│   ├── next/",
    extra: "          ← core framework",
    cls: "text-zinc-400",
  },
  { text: "│   └── create-next-app/", cls: "text-zinc-400" },
  { text: "├── examples/", cls: "text-zinc-400" },
  { text: "└── docs/", cls: "text-zinc-400" },
  { text: "", cls: "" },
  {
    text: "→ Start with: packages/next/",
    extra: "src/server/",
    cls: "text-amber-300",
  },
];

export function HeroTerminal() {
  const [count, setCount] = useState(0);
  const [wide, setWide] = useState(false);

  // Track screen width so we can pick the short or full text.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Lines + where each starts in the "global character stream".
  const { lines, starts, total } = useMemo(() => {
    const lines = LINES.map((l) => ({
      cls: l.cls,
      text: wide ? l.text + (l.extra ?? "") : l.text,
    }));
    const starts: number[] = [];
    let total = 0;
    for (const l of lines) {
      starts.push(total);
      total += l.text.length + 1;
    }
    return { lines, starts, total };
  }, [wide]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(total);
      return;
    }
    const id = setInterval(() => {
      setCount((c) => {
        if (c >= total) {
          clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, 22);
    return () => clearInterval(id);
  }, [total]);

  const done = count >= total;

  let activeLine = 0;
  for (let i = 0; i < starts.length; i++) {
    if (starts[i] <= count) activeLine = i;
  }

  return (
    <div
      aria-hidden="true"
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl shadow-indigo-500/10"
    >
      <div className="flex items-center gap-2 border-b border-zinc-800 bg-zinc-900 px-4 py-2.5">
        <span className="h-3 w-3 shrink-0 rounded-full bg-rose-500/80" />
        <span className="h-3 w-3 shrink-0 rounded-full bg-amber-400/80" />
        <span className="h-3 w-3 shrink-0 rounded-full bg-emerald-500/80" />
        <span className="ml-3 min-w-0 truncate font-mono text-xs text-zinc-500">
          explain-this-codebase
        </span>
      </div>

      <pre className="min-h-84 overflow-x-auto p-4 font-mono text-[11px] leading-6 sm:p-5 sm:text-[13px]">
        {lines.map((l, i) => {
          const shown = l.text.slice(0, Math.max(0, count - starts[i]));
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

export default HeroTerminal;
