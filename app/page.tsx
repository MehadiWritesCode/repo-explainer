"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RepoInput } from "@/components/ui/RepoInput";
import { OnboardingGuide } from "@/components/onboarding/OnboardingGuide";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HeroTerminal } from "@/components/ui/HeroTerminal";
import Footer from "@/components/ui/Footer";

interface AnalysisResult {
  meta: {
    owner: string;
    repo: string;
    defaultBranch: string;
  };
  totalFiles: number;
  architecture: string;
  provider: string;
  model?: string;
  contextLevel?: "readme" | "files" | "structure";
  stale?: boolean;
  repoMap: {
    textOutline: string;
  };
}

/* ------------------------------------------------------------------ */
/* Small presentational helpers                                        */
/* ------------------------------------------------------------------ */

function Icon({
  children,
  className = "h-5 w-5",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const ICONS = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  folder: (
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  ),
  route: (
    <>
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" />
    </>
  ),
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />,
  language: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
      <path d="M5 19h14" />
    </>
  ),
  file: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
    </>
  ),
  branch: (
    <>
      <circle cx="6" cy="5" r="2" />
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="9" r="2" />
      <path d="M6 7v10M18 11c0 4-6 3-12 6" />
    </>
  ),
  spark: (
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />
  ),
  book: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
      <path d="M4 21a2 2 0 0 1 2-2h13" />
    </>
  ),
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  external: <path d="M7 17 17 7M8 7h9v9" />,
};

function Background() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-zinc-50 dark:bg-zinc-950"
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(113,113,122,0.10)_1px,transparent_1px),linear-gradient(to_bottom,rgba(113,113,122,0.10)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="absolute left-1/2 top-[-12rem] h-[28rem] w-[44rem] -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/20" />
    </div>
  );
}

const LOADING_STEPS = [
  "Fetching repository tree",
  "Reading key files",
  "Generating AI insights",
];

function LoadingPanel() {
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

type Tone = "slate" | "indigo" | "emerald" | "amber";

function Badge({
  children,
  tone = "slate",
}: {
  children: ReactNode;
  tone?: Tone;
}) {
  const tones: Record<Tone, string> = {
    slate:
      "bg-zinc-100 text-zinc-700 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700",
    indigo:
      "bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30",
    emerald:
      "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
    amber:
      "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs font-medium ring-1 ring-inset ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

function StatTile({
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

const FEATURES = [
  {
    title: "Architecture overview",
    desc: "Project type, main components and how they connect.",
    icon: ICONS.grid,
  },
  {
    title: "Smart file map",
    desc: "Clean folder outline, with the noise filtered out.",
    icon: ICONS.folder,
  },
  {
    title: "Onboarding path",
    desc: "Exactly which files to read first, and why.",
    icon: ICONS.route,
  },
  {
    title: "Ask the repo",
    desc: "Chat with the analysis to dig into any detail.",
    icon: ICONS.chat,
  },
  {
    title: "বাংলা অনুবাদ",
    desc: "Read the whole guide in Bangla with one click.",
    icon: ICONS.language,
  },
  {
    title: "Export anywhere",
    desc: "Copy or download the guide as Markdown.",
    icon: ICONS.download,
  },
];

const QUICK_REPOS = [
  { owner: "vercel", repo: "next.js", label: "next.js" },
  { owner: "facebook", repo: "react", label: "react" },
  { owner: "vuejs", repo: "core", label: "vue" },
  { owner: "fastapi", repo: "fastapi", label: "fastapi" },
];

const CONTEXT_LABEL: Record<string, string> = {
  readme: "README + code",
  files: "Code only (no README)",
  structure: "Structure only",
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleAnalyze = async (url: string) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        signal: controller.signal,
      });

      if (!response.ok) {
        // The error response might not be valid JSON (e.g. a proxy/CDN
        // error page, or the server crashing before it can respond with
        // JSON) — never let that throw an unrelated parse error.
        let message = `Analysis failed (${response.status})`;
        try {
          const errorData = await response.json();
          if (errorData?.error) message = errorData.error;
        } catch {
          // Keep the generic status-based message above.
        }
        throw new Error(message);
      }

      const data = await response.json();
      setResult(data);
      window.scrollTo({ top: 0 });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // Expected when a newer request superseded this one — not a
        // user-facing error.
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false);
      }
    }
  };

  const handleDismissError = () => setError("");

  const handleReset = () => {
    setResult(null);
    setError("");
  };

  return (
    <div className="relative flex min-h-screen flex-1 flex-col">
      <Background />

      {/* Header */}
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

          {result ? (
            <button
              onClick={handleReset}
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

      {/* Main */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Error banner */}
        {error && (
          <div
            role="alert"
            className="animate-slide-up mx-auto mb-8 flex max-w-3xl items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-4 text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200 sm:px-5"
          >
            <span
              className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rose-500 text-xs font-bold text-white"
              aria-hidden="true"
            >
              !
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Analysis failed</p>
              <p className="mt-0.5 break-words text-sm text-rose-700 dark:text-rose-300">
                {error}
              </p>
            </div>
            <button
              onClick={handleDismissError}
              aria-label="Dismiss error"
              className="shrink-0 rounded-lg p-1.5 text-rose-500 transition-colors hover:bg-rose-100 dark:hover:bg-rose-900/50"
            >
              ✕
            </button>
          </div>
        )}

        {!result ? (
          <div className="space-y-20 sm:space-y-28">
            {/* Hero */}
            <section className="animate-slide-up grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
              <div>
                <span className="inline-flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  <Icon className="h-3.5 w-3.5 text-indigo-500">
                    {ICONS.spark}
                  </Icon>
                  powered by groq &amp; gemini
                </span>

                <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
                  Understand any{" "}
                  <span className="bg-linear-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent">
                    GitHub repo
                  </span>{" "}
                  in seconds
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
                  Paste a repository link and get an architecture overview, a
                  clean file map and a step-by-step onboarding guide — written
                  for developers who are new to the code.
                </p>

                <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xl shadow-indigo-500/5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
                  <RepoInput onSubmit={handleAnalyze} loading={loading} />

                  {loading && <LoadingPanel />}

                  <div className="mt-5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                    <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      or try a popular repo
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_REPOS.map(({ owner, repo, label }) => (
                        <button
                          key={`${owner}/${repo}`}
                          onClick={() =>
                            handleAnalyze(`https://github.com/${owner}/${repo}`)
                          }
                          disabled={loading}
                          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-xs font-medium text-zinc-700 transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
                        >
                          <Icon className="h-3.5 w-3.5">{ICONS.branch}</Icon>
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="mt-3 font-mono text-xs text-zinc-500">
                  public repos only · results are cached for faster loads
                </p>
              </div>

              <HeroTerminal />
            </section>

            {/* Features */}
            <section>
              <div className="mb-10 max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-wider text-indigo-500">
                  features
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
                  Everything you need to get started
                </h2>
                <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                  From first glance to first pull request — faster.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {FEATURES.map((f) => (
                  <div
                    key={f.title}
                    className="group rounded-xl border border-zinc-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500/50"
                  >
                    <div className="grid h-11 w-11 place-items-center rounded-lg bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/10 dark:text-indigo-400 dark:group-hover:bg-indigo-500 dark:group-hover:text-white">
                      <Icon className="h-5 w-5">{f.icon}</Icon>
                    </div>
                    <h3 className="mt-5 text-base font-bold text-zinc-900 dark:text-zinc-100">
                      {f.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {f.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="animate-fade-in space-y-6 sm:space-y-8">
            <button
              onClick={handleReset}
              className="group inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <Icon className="h-4 w-4 transition-transform group-hover:-translate-x-1">
                {ICONS.back}
              </Icon>
              Analyze another repo
            </button>

            {/* Repo header */}
            <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
              <div
                aria-hidden="true"
                className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl"
              />

              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 font-mono text-2xl font-bold text-white shadow-lg shadow-indigo-500/30">
                    {result.meta.repo.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm text-zinc-500">
                      {result.meta.owner} /
                    </p>
                    <h2 className="truncate font-mono text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
                      {result.meta.repo}
                    </h2>
                  </div>
                </div>

                <a
                  href={`https://github.com/${result.meta.owner}/${result.meta.repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex w-fit items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-zinc-700 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                >
                  View on GitHub
                  <Icon className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    {ICONS.external}
                  </Icon>
                </a>
              </div>

              <div className="relative mt-5 flex flex-wrap gap-2">
                {result.contextLevel === "readme" && (
                  <Badge tone="emerald">✓ README + code analyzed</Badge>
                )}
                {result.contextLevel === "files" && (
                  <Badge tone="amber">No README — inferred from code</Badge>
                )}
                {result.contextLevel === "structure" && (
                  <Badge tone="amber">Inferred from file structure</Badge>
                )}
                {result.stale && (
                  <Badge tone="amber">Cached result (AI is busy)</Badge>
                )}
                {result.provider === "heuristic" && (
                  <Badge tone="slate">Basic summary — AI unavailable</Badge>
                )}
                {result.provider !== "heuristic" && (
                  <Badge tone="indigo">
                    <Icon className="h-3.5 w-3.5">{ICONS.spark}</Icon>
                    <span className="capitalize">{result.provider}</span>
                  </Badge>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              <StatTile
                label="Total files"
                value={result.totalFiles.toLocaleString()}
                icon={ICONS.file}
              />
              <StatTile
                label="Default branch"
                value={result.meta.defaultBranch}
                icon={ICONS.branch}
              />
              <StatTile
                label="AI model"
                value={
                  result.model && result.model !== "none"
                    ? result.model
                    : result.provider
                }
                icon={ICONS.spark}
              />
              <StatTile
                label="Based on"
                value={
                  CONTEXT_LABEL[result.contextLevel ?? "readme"] ?? "Analyzed"
                }
                icon={ICONS.book}
              />
            </div>

            {/* Analysis */}
            <OnboardingGuide
              content={result.architecture}
              owner={result.meta.owner}
              repo={result.meta.repo}
              fileCount={result.totalFiles}
            />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
