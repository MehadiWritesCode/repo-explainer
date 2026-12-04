"use client";

import { useEffect, useState } from "react";

/**
 * Returns a timestamp string only after mount, to avoid an SSR/client
 * hydration mismatch (server and client render times differ).
 */
export function useGeneratedAt() {
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);

  useEffect(() => {
    setGeneratedAt(new Date().toLocaleString());
  }, []);

  return generatedAt;
}
