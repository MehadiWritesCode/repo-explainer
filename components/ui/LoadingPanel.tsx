"use client";

import { useEffect, useState } from "react";
import { LOADING_STEPS } from "@/lib/constants";

export function LoadingPanel() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1)),
      4500,
    );
    return () => clearInterval(id);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs text-zinc-300 sm:text-sm"
    >
      {LOADING_STEPS.map((label, i) => (
        <div
          key={label}
          className={`flex items-center gap-2 py-0.5 ${
            i > step ? "text-zinc-700" : ""
          }`}
        >
          {i < step ? (
            <span className="text-emerald-400">✓</span>
          ) : i === step ? (
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-indigo-400/40 border-t-indigo-400" />
          ) : (
            <span>·</span>
          )}
          <span>{label}</span>
          {i === step && <span className="animate-pulse">…</span>}
        </div>
      ))}
      <p className="mt-3 text-[11px] text-zinc-600">up to ~30s</p>
    </div>
  );
}
