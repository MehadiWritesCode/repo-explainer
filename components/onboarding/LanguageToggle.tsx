"use client";

import type { Language } from "@/types/guide";

const langBtn = (active: boolean) =>
  `px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 ${
    active
      ? "bg-indigo-600 text-white"
      : "bg-white text-zinc-600 hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
  }`;

export function LanguageToggle({
  language,
  isTranslating,
  onEnglish,
  onBangla,
}: {
  language: Language;
  isTranslating: boolean;
  onEnglish: () => void;
  onBangla: () => void;
}) {
  return (
    <div
      role="group"
      aria-label="Language"
      className="flex items-center overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700"
    >
      <button
        onClick={onEnglish}
        aria-pressed={language === "en"}
        className={langBtn(language === "en")}
      >
        EN
      </button>
      <button
        onClick={onBangla}
        disabled={isTranslating}
        aria-pressed={language === "bn"}
        className={langBtn(language === "bn")}
      >
        {isTranslating ? "অনুবাদ হচ্ছে…" : "বাংলা"}
      </button>
    </div>
  );
}
