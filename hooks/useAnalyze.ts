"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { analyzeRepo, isAbortError } from "@/lib/api";
import type { AnalysisResult } from "@/types/analysis";

export function useAnalyze() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const analyze = useCallback(async (url: string) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await analyzeRepo(url, controller.signal);
      setResult(data);
      window.scrollTo({ top: 0 });
    } catch (err) {
      // Expected when a newer request superseded this one.
      if (isAbortError(err)) return;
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
  }, []);

  const dismissError = useCallback(() => setError(""), []);

  const reset = useCallback(() => {
    setResult(null);
    setError("");
  }, []);

  return { result, loading, error, analyze, dismissError, reset };
}
