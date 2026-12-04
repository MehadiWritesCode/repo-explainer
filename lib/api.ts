import type { AnalysisResult } from "@/types/analysis";

export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

export async function analyzeRepo(
  url: string,
  signal?: AbortSignal,
): Promise<AnalysisResult> {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
    signal,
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

  return response.json();
}
