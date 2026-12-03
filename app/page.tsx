"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RepoInput } from "@/components/ui/RepoInput";
import { OnboardingGuide } from "@/components/onboarding/OnboardingGuide";
import { Logo } from "@/components/ui/Logo";
import Footer from "../components/ui/Footer";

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
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
};

function Background() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#f7f8ff]"
    >
      <div className="absolute -left-32 -top-40 h-[28rem] w-[28rem] animate-pulse rounded-full bg-indigo-400/30 blur-3xl" />
      <div className="absolute -right-32 -top-24 h-[26rem] w-[26rem] animate-pulse rounded-full bg-fuchsia-300/30 blur-3xl [animation-delay:1.5s]" />
      <div className="absolute left-1/3 top-[42%] h-[24rem] w-[24rem] animate-pulse rounded-full bg-cyan-300/25 blur-3xl [animation-delay:3s]" />
      <div className="absolute inset-0 bg-[radial-gradient(rgba(99,102,241,0.18)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_75%)]" />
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
      className="mt-6 overflow-hidden rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 sm:p-5"
    >
      <div className="flex items-center gap-3">
        <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
        <p className="text-sm font-semibold text-indigo-900">
          {LOADING_STEPS[step]}…
        </p>
        <span className="ml-auto text-xs font-medium text-indigo-500">
          up to ~30s
        </span>
      </div>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-indigo-100">
        <div
          className="h-full animate-pulse rounded-full bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-all duration-1000 ease-out"
          style={{ width: `${((step + 1) / LOADING_STEPS.length) * 100}%` }}
        />
      </div>

      <ol className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {LOADING_STEPS.map((label, i) => (
          <li
            key={label}
            className={
              i <= step ? "font-medium text-indigo-700" : "text-indigo-300"
            }
          >
            {i < step ? "✓" : "•"} {label}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Badge({
  children,
  tone = "slate",
}: {
  children: ReactNode;
  tone?: "slate" | "indigo" | "emerald" | "amber";
}) {
  const tones = {
    slate: "bg-slate-100 text-slate-700 ring-slate-200",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

function StatTile({
  label,
  value,
  icon,
  mono = false,
  gradient,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  mono?: boolean;
  gradient: string;
}) {
  return (
    <div className="group flex items-center gap-4 rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm shadow-indigo-500/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/10 sm:p-5">
      <div
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow-md ${gradient}`}
      >
        <Icon>{icon}</Icon>
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p
          title={value}
          className={`truncate text-lg font-bold text-slate-900 ${
            mono ? "font-mono text-base" : ""
          }`}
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
    gradient:
      "bg-linear-to-br from-indigo-500 to-violet-600 shadow-indigo-500/30",
  },
  {
    title: "Smart file map",
    desc: "Clean folder outline, with the noise filtered out.",
    icon: ICONS.folder,
    gradient: "bg-linear-to-br from-sky-500 to-cyan-500 shadow-sky-500/30",
  },
  {
    title: "Onboarding path",
    desc: "Exactly which files to read first, and why.",
    icon: ICONS.route,
    gradient:
      "bg-linear-to-br from-fuchsia-500 to-pink-500 shadow-fuchsia-500/30",
  },
  {
    title: "Ask the repo",
    desc: "Chat with the analysis to dig into any detail.",
    icon: ICONS.chat,
    gradient:
      "bg-linear-to-br from-emerald-500 to-teal-500 shadow-emerald-500/30",
  },
  {
    title: "বাংলা অনুবাদ",
    desc: "Read the whole guide in Bangla with one click.",
    icon: ICONS.language,
    gradient:
      "bg-linear-to-br from-amber-500 to-orange-500 shadow-amber-500/30",
  },
  {
    title: "Export anywhere",
    desc: "Copy or download the guide as Markdown.",
    icon: ICONS.download,
    gradient:
      "bg-linear-to-br from-violet-500 to-purple-600 shadow-violet-500/30",
  },
];

const QUICK_REPOS = [
  { owner: "vercel", repo: "next.js", label: "Next.js" },
  { owner: "facebook", repo: "react", label: "React" },
  { owner: "vuejs", repo: "core", label: "Vue" },
  { owner: "fastapi", repo: "fastapi", label: "FastAPI" },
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
      <header className="sticky top-0 z-50 border-b border-white/60 bg-white/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Logo />
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              Explain This Codebase
            </p>
            <p className="hidden text-xs font-medium text-slate-500 sm:block">
              AI-powered repository analysis &amp; onboarding
            </p>
          </div>

          {result ? (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-slate-800 hover:shadow-lg active:scale-95"
            >
              <Icon className="h-4 w-4">{ICONS.search}</Icon>
              <span className="hidden sm:inline">New analysis</span>
              <span className="sm:hidden">New</span>
            </button>
          ) : (
            <span className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Free · No sign-up
            </span>
          )}
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        {/* Error banner */}
        {error && (
          <div
            role="alert"
            className="animate-slide-up mx-auto mb-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-4 text-rose-900 shadow-sm backdrop-blur sm:px-5"
          >
            <span
              className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rose-500 text-xs font-bold text-white"
              aria-hidden="true"
            >
              !
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Analysis failed</p>
              <p className="mt-0.5 break-words text-sm text-rose-700">
                {error}
              </p>
            </div>
            <button
              onClick={handleDismissError}
              aria-label="Dismiss error"
              className="shrink-0 rounded-lg p-1.5 text-rose-500 transition-colors hover:bg-rose-100 hover:text-rose-700"
            >
              ✕
            </button>
          </div>
        )}

        {!result ? (
          <div className="space-y-16 sm:space-y-24">
            {/* Hero */}
            <section className="animate-slide-up mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-white/80 px-4 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur">
                <Icon className="h-4 w-4 text-fuchsia-500">{ICONS.spark}</Icon>
                Powered by Groq &amp; Gemini
              </span>

              <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Understand any{" "}
                <span className="bg-linear-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                  GitHub repo
                </span>{" "}
                in seconds
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Paste a repository link and get an architecture overview, a
                clean file map and a step-by-step onboarding guide — written for
                developers who are new to the code.
              </p>
            </section>

            {/* Input card */}
            <section className="animate-slide-up mx-auto -mt-8 max-w-3xl sm:-mt-12">
              <div className="rounded-[1.75rem] bg-linear-to-br from-indigo-500/70 via-violet-500/50 to-fuchsia-500/70 p-px shadow-2xl shadow-indigo-500/15">
                <div className="rounded-[calc(1.75rem-1px)] bg-white/90 p-5 backdrop-blur-xl sm:p-8">
                  <RepoInput onSubmit={handleAnalyze} loading={loading} />

                  {loading && <LoadingPanel />}

                  <div className="mt-7 border-t border-slate-200/70 pt-6">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Or try a popular repo
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {QUICK_REPOS.map(({ owner, repo, label }) => (
                        <button
                          key={`${owner}/${repo}`}
                          onClick={() =>
                            handleAnalyze(`https://github.com/${owner}/${repo}`)
                          }
                          disabled={loading}
                          className="group flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                        >
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
                            {label.charAt(0)}
                          </span>
                          <span className="truncate">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-center text-xs text-slate-500">
                Public repositories only · Results are cached for faster loads
              </p>
            </section>

            {/* Features */}
            <section>
              <div className="mx-auto mb-10 max-w-2xl text-center">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Everything you need to get started
                </h2>
                <p className="mt-2 text-slate-600">
                  From first glance to first pull request — faster.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {FEATURES.map((f) => (
                  <div
                    key={f.title}
                    className="group rounded-2xl border border-white/70 bg-white/70 p-6 shadow-sm shadow-indigo-500/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/10"
                  >
                    <div
                      className={`grid h-12 w-12 place-items-center rounded-xl text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${f.gradient}`}
                    >
                      <Icon className="h-6 w-6">{f.icon}</Icon>
                    </div>
                    <h3 className="mt-5 text-base font-bold text-slate-900">
                      {f.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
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
              className="group inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900"
            >
              <Icon className="h-4 w-4 transition-transform group-hover:-translate-x-1">
                {ICONS.back}
              </Icon>
              Analyze another repo
            </button>

            {/* Repo header */}
            <div className="relative overflow-hidden rounded-3xl border border-white/70 bg-white/70 p-6 shadow-xl shadow-indigo-500/5 backdrop-blur-xl sm:p-8">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-linear-to-br from-indigo-400/30 to-fuchsia-400/30 blur-2xl" />

              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-2xl font-bold text-white shadow-lg shadow-violet-500/30">
                    {result.meta.repo.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-500">
                      {result.meta.owner}
                    </p>
                    <h2 className="truncate text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                      {result.meta.repo}
                    </h2>
                  </div>
                </div>

                <a
                  href={`https://github.com/${result.meta.owner}/${result.meta.repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex w-fit items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-slate-800 hover:shadow-lg active:scale-95"
                >
                  View on GitHub
                  <Icon className="h-4 w-4 transition-transform group-hover:translate-x-1">
                    {ICONS.arrow}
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
              <StatTile
                label="Total files"
                value={result.totalFiles.toLocaleString()}
                icon={ICONS.file}
                gradient="bg-linear-to-br from-indigo-500 to-violet-600 shadow-indigo-500/30"
              />
              <StatTile
                label="Default branch"
                value={result.meta.defaultBranch}
                icon={ICONS.branch}
                mono
                gradient="bg-linear-to-br from-sky-500 to-cyan-500 shadow-sky-500/30"
              />
              <StatTile
                label="AI model"
                value={
                  result.model && result.model !== "none"
                    ? result.model
                    : result.provider
                }
                icon={ICONS.spark}
                gradient="bg-linear-to-br from-fuchsia-500 to-pink-500 shadow-fuchsia-500/30"
              />
              <StatTile
                label="Based on"
                value={
                  CONTEXT_LABEL[result.contextLevel ?? "readme"] ?? "Analyzed"
                }
                icon={ICONS.book}
                gradient="bg-linear-to-br from-emerald-500 to-teal-500 shadow-emerald-500/30"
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
