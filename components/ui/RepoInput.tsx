"use client";

import { useEffect, useState } from "react";
import { normalizeRepoInput } from "@/lib/parseRepoInput";

interface RepoInputProps {
  onSubmit: (url: string) => Promise<void>;
  loading: boolean;
}

const HINT = "username/repo-name";

export function RepoInput({ onSubmit, loading }: RepoInputProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  // Full text on first render (SSR-safe), animated after mount
  const [placeholder, setPlaceholder] = useState(HINT);

  // Animate only while the field is empty and idle
  const animate = url === "" && !loading;

  useEffect(() => {
    if (!animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaceholder(HINT);
      return;
    }

    let pos = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (!deleting) {
        pos++;
        setPlaceholder(HINT.slice(0, pos));
        if (pos === HINT.length) {
          deleting = true;
          timer = setTimeout(tick, 1600); // pause on the full text
          return;
        }
        timer = setTimeout(tick, 80);
      } else {
        pos--;
        setPlaceholder(HINT.slice(0, pos));
        if (pos === 0) {
          deleting = false;
          timer = setTimeout(tick, 400);
          return;
        }
        timer = setTimeout(tick, 35);
      }
    };

    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [animate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!url.trim()) {
      setError("Please enter a GitHub URL or username/repo-name");
      return;
    }

    const parsed = normalizeRepoInput(url);
    if (!parsed) {
      setError(
        "Invalid repository. Use a GitHub URL or the username/repo-name format.",
      );
      return;
    }

    try {
      await onSubmit(parsed.url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to analyze repository",
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <div className="space-y-1">
        <label
          htmlFor="repo-url"
          className="block font-mono text-xs font-medium uppercase tracking-wider text-zinc-500"
        >
          GitHub repository
        </label>
        <p className="font-mono text-[11px] text-zinc-500">
          paste a full GitHub URL or just username/repo-name
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-indigo-500"
          >
            $
          </span>
          <input
            id="repo-url"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={placeholder}
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError("");
            }}
            disabled={loading}
            aria-invalid={!!error}
            className="w-full rounded-xl border border-zinc-300 bg-white py-3 pl-9 pr-4 font-mono text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-600"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-xl hover:shadow-violet-500/30 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Analyzing…
            </>
          ) : (
            <>
              Analyze
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </>
          )}
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
        >
          {error}
        </p>
      )}
    </form>
  );
}
