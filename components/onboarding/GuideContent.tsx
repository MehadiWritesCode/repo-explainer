"use client";

import type { RefObject } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MD_COMPONENTS } from "@/components/onboarding/MarkdownHeadings";
import type { Language } from "@/types/guide";

const PROSE_CLASSES = `prose prose-sm sm:prose-base dark:prose-invert max-w-none
            prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-zinc-900 dark:prose-headings:text-zinc-50
            prose-h1:text-3xl sm:prose-h1:text-4xl prose-h1:mt-8 prose-h1:mb-4
            prose-h2:text-2xl sm:prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:border-b prose-h2:border-zinc-200 dark:prose-h2:border-zinc-800 prose-h2:pb-2
            prose-h3:text-xl sm:prose-h3:text-2xl prose-h3:mt-6 prose-h3:mb-3
            prose-h4:font-bold prose-h4:mt-5 prose-h4:mb-2
            prose-p:text-zinc-700 dark:prose-p:text-zinc-300 prose-p:leading-relaxed prose-p:my-4
            prose-li:text-zinc-700 dark:prose-li:text-zinc-300 prose-li:my-1 prose-li:marker:text-indigo-400
            prose-ul:my-4 prose-ol:my-4
            prose-strong:text-zinc-900 dark:prose-strong:text-zinc-100 prose-strong:font-semibold
            prose-code:text-indigo-700 dark:prose-code:text-indigo-300 prose-code:bg-indigo-50 dark:prose-code:bg-indigo-500/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-mono prose-code:text-[0.85em] prose-code:before:content-none prose-code:after:content-none
            prose-pre:bg-zinc-950 prose-pre:text-zinc-100 prose-pre:rounded-xl prose-pre:p-4 prose-pre:overflow-x-auto prose-pre:my-4
            prose-pre:border prose-pre:border-zinc-800
            prose-blockquote:border-l-4 prose-blockquote:border-indigo-400 prose-blockquote:bg-indigo-50/50 dark:prose-blockquote:bg-indigo-500/5 prose-blockquote:py-1 prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:my-4
            prose-a:text-indigo-600 dark:prose-a:text-indigo-300 prose-a:font-medium prose-a:no-underline hover:prose-a:underline
            prose-hr:border-zinc-200 dark:prose-hr:border-zinc-800 prose-hr:my-6
            prose-table:w-full prose-table:border-collapse
            prose-th:bg-zinc-100 dark:prose-th:bg-zinc-800 prose-th:border prose-th:border-zinc-200 dark:prose-th:border-zinc-700 prose-th:px-4 prose-th:py-2 prose-th:text-left prose-th:font-semibold
            prose-td:border prose-td:border-zinc-200 dark:prose-td:border-zinc-700 prose-td:px-4 prose-td:py-2`;

export function GuideContent({
  markdown,
  language,
  articleRef,
}: {
  markdown: string;
  language: Language;
  articleRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10 lg:py-12">
      <div
        ref={articleRef}
        lang={language === "bn" ? "bn" : "en"}
        className={PROSE_CLASSES}
      >
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={MD_COMPONENTS}>
          {markdown}
        </ReactMarkdown>
      </div>
    </div>
  );
}
