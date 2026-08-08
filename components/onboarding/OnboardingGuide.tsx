"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface OnboardingGuideProps {
  content: string;
  owner: string;
  repo: string;
  fileCount: number;
}

function sanitizeForFilename(value: string) {
  return (
    value
      .trim()
      .replace(/[^a-zA-Z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "") || "repo"
  );
}

function normalizeHeadings(raw: string): string {
  const lines = raw.split("\n");
  const isLikelyHeading = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return false;
    if (/^#{1,6}\s/.test(trimmed)) return false; // already a heading
    if (/^[-*+]\s|^\d+\.\s/.test(trimmed)) return false; // list item
    if (/^\|/.test(trimmed)) return false; // table row
    if (/[.,:;!?]$/.test(trimmed)) return false; // ends like a sentence
    if (trimmed.length > 45) return false; // too long for a title
    const words = trimmed.split(/\s+/);
    if (words.length > 6) return false;
    // Most words should start with a capital letter (Title Case-ish)
    const capitalized = words.filter((w) => /^[A-Z0-9]/.test(w)).length;
    return capitalized / words.length >= 0.6;
  };

  return lines
    .map((line, i) => {
      if (!isLikelyHeading(line)) return line;
      const prev = lines[i - 1]?.trim() ?? "";
      const next = lines[i + 1]?.trim() ?? "";
      // Treat as a top-level section if the previous line is blank/empty
      // or another heading; otherwise as a sub-section.
      const isTopLevel = prev === "" || /^#{1,6}\s/.test(prev);
      if (next === "") return line; // isolated short line, not a real heading
      return isTopLevel ? `## ${line.trim()}` : `### ${line.trim()}`;
    })
    .join("\n");
}

type Language = "en" | "bn";

export function OnboardingGuide({
  content,
  owner,
  repo,
  fileCount,
}: OnboardingGuideProps) {
  // Avoids SSR/client hydration mismatch: render the timestamp only
  // after mount, since server render time and client render time differ.
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [translatedContent, setTranslatedContent] = useState<string | null>(
    null,
  );
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  useEffect(() => {
    setGeneratedAt(new Date().toLocaleString());
  }, []);

  // Reset any cached translation if the source content changes
  // (e.g. a new repo was analyzed).
  useEffect(() => {
    setTranslatedContent(null);
    setLanguage("en");
    setTranslationError(null);
  }, [content]);

  const activeContent =
    language === "bn" && translatedContent ? translatedContent : content;

  const handleDownload = () => {
    const markdown = `# ${owner}/${repo}\n\n${normalizeHeadings(
      activeContent,
    )}`;
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${sanitizeForFilename(owner)}-${sanitizeForFilename(
      repo,
    )}-analysis${language === "bn" ? "-bn" : ""}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(normalizeHeadings(activeContent));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API can fail (permissions, insecure context) — fail silently,
      // the user still has the Download button as a fallback.
    }
  };

  const handleTranslate = async () => {
    // Already have a cached translation — just switch back to it.
    if (translatedContent) {
      setLanguage("bn");
      return;
    }

    setIsTranslating(true);
    setTranslationError(null);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, targetLanguage: "bn" }),
      });

      if (!res.ok) {
        throw new Error(`Translation request failed (${res.status})`);
      }

      const data = await res.json();
      setTranslatedContent(data.translatedText as string);
      setLanguage("bn");
    } catch {
      setTranslationError("অনুবাদ করা যায়নি, আবার চেষ্টা করুন।");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleShowEnglish = () => setLanguage("en");

  return (
    <div className="bg-white sm:rounded-2xl shadow-lg border-0 sm:border sm:border-slate-200/60 overflow-hidden">
      {/* Header Section */}
      <div className="px-4 sm:px-8 lg:px-10 py-6 sm:py-8 border-b border-slate-200/60 bg-gradient-to-r from-slate-50 to-blue-50/30">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 truncate">
              {owner}/{repo}
            </h2>
            <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
              <span aria-hidden="true">📊</span>
              <span className="font-medium">{fileCount} files analyzed</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Language toggle */}
            <div className="flex items-center rounded-lg border border-slate-200/60 overflow-hidden">
              <button
                onClick={handleShowEnglish}
                aria-pressed={language === "en"}
                className={`px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                  language === "en"
                    ? "bg-blue-600 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                EN
              </button>
              <button
                onClick={handleTranslate}
                disabled={isTranslating}
                aria-pressed={language === "bn"}
                className={`px-3 py-2 text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                  language === "bn"
                    ? "bg-blue-600 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {isTranslating ? "অনুবাদ হচ্ছে…" : "বাংলা"}
              </button>
            </div>

            <button
              onClick={handleCopy}
              aria-label={
                copied ? "Copied to clipboard" : "Copy analysis as markdown"
              }
              className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-white hover:bg-slate-50 text-slate-900 font-medium rounded-lg border border-slate-200/60 hover:border-slate-300 transition-all duration-200 shadow-sm hover:shadow-md text-sm sm:text-base whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">{copied ? "✅" : "📋"}</span>
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <button
              onClick={handleDownload}
              aria-label="Download analysis as markdown file"
              className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-white hover:bg-slate-50 text-slate-900 font-medium rounded-lg border border-slate-200/60 hover:border-slate-300 transition-all duration-200 shadow-sm hover:shadow-md text-sm sm:text-base whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">📥</span>
              <span>Download</span>
            </button>
          </div>
        </div>

        {translationError && (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {translationError}
          </p>
        )}
      </div>

      {/* Content Section */}
      <div className="px-4 sm:px-8 lg:px-10 py-8 sm:py-10 lg:py-12">
        <div
          lang={language === "bn" ? "bn" : "en"}
          className="prose prose-sm sm:prose-base max-w-none
          prose-headings:font-bold prose-headings:text-slate-900
          prose-h1:text-3xl sm:prose-h1:text-4xl prose-h1:mt-8 prose-h1:mb-4
          prose-h2:text-2xl sm:prose-h2:text-3xl prose-h2:mt-8 prose-h2:mb-4
          prose-h3:text-xl sm:prose-h3:text-2xl prose-h3:mt-6 prose-h3:mb-3
          prose-h4:font-bold prose-h4:text-slate-900 prose-h4:mt-5 prose-h4:mb-2
          prose-p:text-slate-700 prose-p:leading-relaxed prose-p:my-4
          prose-li:text-slate-700 prose-li:my-1
          prose-ul:my-4 prose-ol:my-4
          prose-strong:text-slate-900 prose-strong:font-semibold
          prose-em:text-slate-600
          prose-code:text-blue-600 prose-code:bg-blue-50 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:font-mono prose-code:text-sm prose-code:before:content-none prose-code:after:content-none
          prose-pre:bg-slate-900 prose-pre:text-slate-50 prose-pre:rounded-lg prose-pre:p-4 prose-pre:overflow-x-auto prose-pre:my-4
          prose-pre:border prose-pre:border-slate-800
          prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-slate-600 prose-blockquote:my-4
          prose-a:text-blue-600 prose-a:font-medium prose-a:no-underline hover:prose-a:underline
          prose-hr:border-slate-200 prose-hr:my-6
          prose-table:w-full prose-table:border-collapse
          prose-th:bg-slate-100 prose-th:border prose-th:border-slate-200 prose-th:px-4 prose-th:py-2 prose-th:text-left prose-th:font-semibold
          prose-td:border prose-td:border-slate-200 prose-td:px-4 prose-td:py-2
        "
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {normalizeHeadings(activeContent)}
          </ReactMarkdown>
        </div>
      </div>

      {/* Footer Section */}
      <div className="px-4 sm:px-8 lg:px-10 py-4 sm:py-5 border-t border-slate-200/60 bg-slate-50/40">
        <p className="text-xs text-slate-500 font-medium">
          Generated by Explain This Codebase
          {generatedAt ? ` • ${generatedAt}` : ""}
          {language === "bn" ? " • অনুবাদিত (Bengali)" : ""}
        </p>
      </div>
    </div>
  );
}
