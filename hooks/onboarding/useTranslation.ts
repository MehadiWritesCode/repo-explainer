"use client";

import { useCallback, useEffect, useState } from "react";
import { translateContent } from "@/lib/onboarding/guideApi";
import type { Language } from "@/types/guide";

export function useTranslation(content: string) {
  const [language, setLanguage] = useState<Language>("en");
  const [translatedContent, setTranslatedContent] = useState<string | null>(
    null,
  );
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset any cached translation if the source content changes
  // (e.g. a new repo was analyzed).
  useEffect(() => {
    setTranslatedContent(null);
    setLanguage("en");
    setError(null);
  }, [content]);

  const translate = useCallback(async () => {
    // Already have a cached translation — just switch back to it.
    if (translatedContent) {
      setLanguage("bn");
      return;
    }

    setIsTranslating(true);
    setError(null);

    try {
      const text = await translateContent(content, "bn");
      setTranslatedContent(text);
      setLanguage("bn");
    } catch {
      setError("Translation Failed, Try again.");
    } finally {
      setIsTranslating(false);
    }
  }, [content, translatedContent]);

  const showEnglish = useCallback(() => setLanguage("en"), []);

  const activeContent =
    language === "bn" && translatedContent ? translatedContent : content;

  return {
    language,
    activeContent,
    isTranslating,
    error,
    translate,
    showEnglish,
  };
}
