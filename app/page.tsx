"use client";

import { useEffect, useRef, useState } from "react";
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
  repoMap: {
    textOutline: string;
  };
}

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Tracks the in-flight request so a new submit (or unmount) can cancel
  // the previous one — prevents a slow, stale response from overwriting
  // newer state (a real race condition with the previous fetch code).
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b border-slate-200/50 bg-white/60 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <Logo />
            <div className="flex-1">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                Explain This Codebase
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                AI-powered repository analysis & onboarding
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="mx-4 sm:mx-0 mb-6 sm:mb-8 flex items-start gap-3 rounded-lg sm:rounded-xl border border-red-200 bg-red-50 px-4 sm:px-5 py-4 text-red-800"
          >
            <span className="text-lg leading-none mt-0.5" aria-hidden="true">
              ⚠️
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">Analysis failed</p>
              <p className="text-sm text-red-700 mt-0.5 break-words">{error}</p>
            </div>
            <button
              onClick={handleDismissError}
              aria-label="Dismiss error"
              className="shrink-0 rounded-md p-1 text-red-500 hover:bg-red-100 hover:text-red-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            >
              ✕
            </button>
          </div>
        )}

        {!result ? (
          <div className="space-y-12 sm:space-y-16">
            {/* Input Section */}
            <div className="bg-white sm:rounded-2xl shadow-lg border-0 sm:border sm:border-slate-200/60 border-t border-b border-slate-200/60 p-6 sm:p-8 lg:p-10">
              <RepoInput onSubmit={handleAnalyze} loading={loading} />

              {/* Loading Progress */}
              {loading && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-6 flex items-center gap-3 rounded-lg border border-blue-200/60 bg-blue-50/60 px-4 py-3"
                >
                  <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-blue-300 border-t-blue-600" />
                  <p className="text-sm font-medium text-blue-800">
                    Analyzing repository — this can take up to 30 seconds for
                    larger codebases…
                  </p>
                </div>
              )}

              {/* Quick Try Section */}
              <div className="mt-8 sm:mt-10 pt-8 sm:pt-10 border-t border-slate-200/60">
                <p className="text-sm font-medium text-slate-600 mb-4">
                  Try these popular repositories:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { owner: "vercel", repo: "next.js", label: "Next.js" },
                    { owner: "facebook", repo: "react", label: "React" },
                    { owner: "torvalds", repo: "linux", label: "Linux" },
                    {
                      owner: "kubernetes",
                      repo: "kubernetes",
                      label: "Kubernetes",
                    },
                  ].map(({ owner, repo, label }) => (
                    <button
                      key={`${owner}/${repo}`}
                      onClick={() =>
                        handleAnalyze(`https://github.com/${owner}/${repo}`)
                      }
                      disabled={loading}
                      className="px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/60 hover:border-blue-300 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Hero Section */}
            <div className="max-w-3xl mx-auto text-center space-y-6 sm:space-y-8 px-4 sm:px-0">
              <div className="space-y-3 sm:space-y-4">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight">
                  Understand any GitHub repository in seconds
                </h2>
                <p className="text-base sm:text-lg text-slate-600">
                  Paste a GitHub URL and get an architecture overview,
                  dependency map, and developer onboarding guide generated by
                  AI.
                </p>
              </div>

              {/* Feature Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 sm:pt-6">
                <div className="p-5 sm:p-6 bg-white rounded-xl border border-slate-200/60 shadow-sm hover:shadow-md hover:border-slate-300/60 transition-all duration-200">
                  <div className="text-3xl mb-3">🏗️</div>
                  <p className="text-sm font-semibold text-slate-900">
                    Architecture
                  </p>
                  <p className="text-xs text-slate-500 mt-1">System overview</p>
                </div>
                <div className="p-5 sm:p-6 bg-white rounded-xl border border-slate-200/60 shadow-sm hover:shadow-md hover:border-slate-300/60 transition-all duration-200">
                  <div className="text-3xl mb-3">🗺️</div>
                  <p className="text-sm font-semibold text-slate-900">
                    File Map
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Folder structure
                  </p>
                </div>
                <div className="p-5 sm:p-6 bg-white rounded-xl border border-slate-200/60 shadow-sm hover:shadow-md hover:border-slate-300/60 transition-all duration-200">
                  <div className="text-3xl mb-3">👨‍💻</div>
                  <p className="text-sm font-semibold text-slate-900">
                    Onboarding
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Where to start</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            {/* Back Button */}
            <div className="px-4 sm:px-0">
              <button
                onClick={() => {
                  setResult(null);
                  setError("");
                }}
                className="group inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                <span className="group-hover:-translate-x-1 transition-transform">
                  ←
                </span>
                Analyze another repo
              </button>
            </div>

            {/* Analysis Results */}
            <OnboardingGuide
              content={result.architecture}
              owner={result.meta.owner}
              repo={result.meta.repo}
              fileCount={result.totalFiles}
            />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 sm:gap-4">
              <div className="bg-white sm:rounded-xl border-0 sm:border border-t border-b border-slate-200/60 p-5 sm:p-6 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 sm:px-0">
                  Total Files
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2 px-4 sm:px-0">
                  {result.totalFiles}
                </p>
              </div>
              <div className="bg-white sm:rounded-xl border-0 sm:border border-b border-slate-200/60 p-5 sm:p-6 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 sm:px-0">
                  Default Branch
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2 font-mono px-4 sm:px-0">
                  {result.meta.defaultBranch}
                </p>
              </div>
              <div className="bg-white sm:rounded-xl border-0 sm:border border-b border-slate-200/60 p-5 sm:p-6 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 sm:px-0">
                  LLM Provider
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2 capitalize px-4 sm:px-0">
                  {result.provider}
                </p>
              </div>
              <div className="bg-white sm:rounded-xl border-0 sm:border border-b border-slate-200/60 p-5 sm:p-6 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 sm:px-0">
                  Repository
                </p>
                <a
                  href={`https://github.com/${result.meta.owner}/${result.meta.repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mt-2 group px-4 sm:px-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded"
                >
                  Open
                  <span className="group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </a>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
