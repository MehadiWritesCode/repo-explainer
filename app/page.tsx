"use client";

import Footer from "@/components/ui/Footer";
import { Background } from "@/components/ui/Background";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Header } from "@/components/layout/Header";
import { Hero } from "@/components/home/Hero";
import { FeaturesSection } from "@/components/home/FeaturesSection";
import { ResultView } from "@/components/analysis/ResultView";
import { useAnalyze } from "@/hooks/useAnalyze";

export default function Home() {
  const { result, loading, error, analyze, dismissError, reset } = useAnalyze();

  return (
    <div className="relative flex min-h-screen flex-1 flex-col">
      <Background />
      <Header hasResult={!!result} onReset={reset} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {error && <ErrorBanner message={error} onDismiss={dismissError} />}

        {result ? (
          <ResultView result={result} onReset={reset} />
        ) : (
          <div className="space-y-20 sm:space-y-28">
            <Hero loading={loading} onAnalyze={analyze} />
            <FeaturesSection />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
