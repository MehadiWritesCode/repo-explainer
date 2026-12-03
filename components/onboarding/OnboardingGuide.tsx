"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

/* ------------------------------------------------------------------ */
/* TOC helpers                                                         */
/* ------------------------------------------------------------------ */

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .trim()
      // keep letters/numbers from any script (so Bangla headings work)
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "section"
  );
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node) {
    return textOf((node as { props: { children?: ReactNode } }).props.children);
  }
  return "";
}

function extractToc(markdown: string): TocItem[] {
  const items: TocItem[] = [];
  const seen = new Set<string>();
  let inFence = false;

  for (const line of markdown.split("\n")) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/[`*_]/g, "").trim();
    const id = slugify(text);
    if (seen.has(id)) continue; // duplicate headings share the first anchor
    seen.add(id);
    items.push({ id, text, level: m[1].length === 2 ? 2 : 3 });
  }
  return items;
}

function H2({ children }: { children?: ReactNode }) {
  return (
    <h2 id={slugify(textOf(children))} className="scroll-mt-24">
      {children}
    </h2>
  );
}

function H3({ children }: { children?: ReactNode }) {
  return (
    <h3 id={slugify(textOf(children))} className="scroll-mt-24">
      {children}
    </h3>
  );
}

/* ------------------------------------------------------------------ */
/* Types & constants                                                   */
/* ------------------------------------------------------------------ */

type Language = "en" | "bn";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  error?: boolean;
}

const SUGGESTED_QUESTIONS = [
  "এই প্রজেক্টের মূল উদ্দেশ্য কী?",
  "Entry point কোন ফাইলে আছে?",
  "কীভাবে locally এটা চালাবো?",
  "প্রধান dependencies কী কী?",
];

function Icon({
  children,
  className = "h-4 w-4",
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
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  download: (
    <>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
      <path d="M5 19h14" />
    </>
  ),
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />,
  file: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
    </>
  ),
  send: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
};

const MD_COMPONENTS = { h2: H2, h3: H3 };

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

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

  // --- TOC state ---
  const [activeId, setActiveId] = useState<string>("");
  const articleRef = useRef<HTMLDivElement>(null);

  // --- Chat state ---
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setGeneratedAt(new Date().toLocaleString());
  }, []);

  // Reset any cached translation and chat if the source content changes
  // (e.g. a new repo was analyzed).
  useEffect(() => {
    setTranslatedContent(null);
    setLanguage("en");
    setTranslationError(null);
    setMessages([]);
    setChatInput("");
    setChatOpen(false);
  }, [content]);

  useEffect(() => {
    if (chatOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isChatLoading, chatOpen]);

  // Close drawer with Escape, focus the input when it opens, lock body scroll
  useEffect(() => {
    if (!chatOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setChatOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => chatInputRef.current?.focus(), 300);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, [chatOpen]);

  const activeContent =
    language === "bn" && translatedContent ? translatedContent : content;

  const normalized = useMemo(
    () => normalizeHeadings(activeContent),
    [activeContent],
  );
  const toc = useMemo(() => extractToc(normalized), [normalized]);

  // Scroll-spy
  useEffect(() => {
    const root = articleRef.current;
    if (!root || toc.length === 0) return;

    const headings = toc
      .map((t) => root.querySelector<HTMLElement>(`[id="${CSS.escape(t.id)}"]`))
      .filter((el): el is HTMLElement => !!el);

    if (headings.length === 0) return;
    setActiveId(headings[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -70% 0px", threshold: 0 },
    );

    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [toc]);

  const handleDownload = () => {
    const markdown = `# ${owner}/${repo}\n\n${normalized}`;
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
      await navigator.clipboard.writeText(normalized);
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
      setTranslationError("Translation Failed, Try again.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleShowEnglish = () => setLanguage("en");

  // --- Chat handlers ---
  const sendQuestion = async (question: string) => {
    if (!question.trim() || isChatLoading) return;

    const userMessage: ChatMessage = { role: "user", content: question.trim() };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: userMessage.content,
          repoContent: content,
          owner,
          repo,
          history: nextMessages.slice(0, -1),
        }),
      });

      if (!res.ok) throw new Error("Chat request failed");

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer as string },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "উত্তর আনতে সমস্যা হয়েছে, আবার চেষ্টা করুন।",
          error: true,
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(chatInput);
  };

  const jumpTo = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveId(id);
  };

  const actionBtn =
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-semibold text-zinc-700 transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:text-indigo-600 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-indigo-500 dark:hover:text-indigo-300 dark:focus-visible:ring-offset-zinc-900";

  const langBtn = (active: boolean) =>
    `px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 ${
      active
        ? "bg-indigo-600 text-white"
        : "bg-white text-zinc-600 hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
    }`;

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
      {/* ===================== TOC sidebar (desktop) ===================== */}
      <aside className="hidden lg:block">
        <nav
          aria-label="On this page"
          className="sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto pr-2"
        >
          <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            On this page
          </p>
          {toc.length === 0 ? (
            <p className="text-xs text-zinc-500">No sections</p>
          ) : (
            <ul className="space-y-0.5 border-l border-zinc-200 dark:border-zinc-800">
              {toc.map((item) => {
                const active = item.id === activeId;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => jumpTo(item.id)}
                      aria-current={active ? "true" : undefined}
                      className={`-ml-px block w-full border-l-2 py-1.5 text-left text-sm transition-colors ${
                        item.level === 3 ? "pl-6 text-[13px]" : "pl-3"
                      } ${
                        active
                          ? "border-indigo-500 font-semibold text-indigo-600 dark:text-indigo-300"
                          : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                      }`}
                    >
                      {item.text}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>
      </aside>

      {/* ===================== Main guide card ===================== */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {/* Header */}
        <div className="relative overflow-hidden border-b border-zinc-200 px-4 py-6 dark:border-zinc-800 sm:px-8 sm:py-8">
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl"
          />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-mono text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
                {owner}/{repo}
              </h2>
              <p className="mt-1.5 flex items-center gap-2 text-sm text-zinc-500">
                <Icon className="h-4 w-4 text-indigo-500">{ICONS.file}</Icon>
                <span className="font-mono">
                  {fileCount.toLocaleString()} files analyzed
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Language"
                className="flex items-center overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700"
              >
                <button
                  onClick={handleShowEnglish}
                  aria-pressed={language === "en"}
                  className={langBtn(language === "en")}
                >
                  EN
                </button>
                <button
                  onClick={handleTranslate}
                  disabled={isTranslating}
                  aria-pressed={language === "bn"}
                  className={langBtn(language === "bn")}
                >
                  {isTranslating ? "অনুবাদ হচ্ছে…" : "বাংলা"}
                </button>
              </div>

              <button
                onClick={handleCopy}
                aria-label={
                  copied ? "Copied to clipboard" : "Copy analysis as markdown"
                }
                className={`${actionBtn} ${
                  copied
                    ? "border-emerald-400 text-emerald-600 dark:border-emerald-500 dark:text-emerald-300"
                    : ""
                }`}
              >
                <Icon>{copied ? ICONS.check : ICONS.copy}</Icon>
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                onClick={handleDownload}
                aria-label="Download analysis as markdown file"
                className={actionBtn}
              >
                <Icon>{ICONS.download}</Icon>
                <span>Download</span>
              </button>
            </div>
          </div>

          {translationError && (
            <p
              className="relative mt-3 text-sm font-medium text-rose-600 dark:text-rose-400"
              role="alert"
            >
              {translationError}
            </p>
          )}

          {/* Mobile TOC */}
          {toc.length > 0 && (
            <details className="group relative mt-5 rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/60 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                <Icon>{ICONS.list}</Icon>
                On this page
                <span className="ml-auto text-xs text-zinc-400 transition-transform group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <ul className="max-h-64 space-y-0.5 overflow-y-auto border-t border-zinc-200 p-2 dark:border-zinc-700">
                {toc.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={(e) => {
                        jumpTo(item.id);
                        (
                          e.currentTarget.closest(
                            "details",
                          ) as HTMLDetailsElement
                        ).open = false;
                      }}
                      className={`block w-full rounded-md px-2 py-1.5 text-left text-sm text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-300 dark:hover:bg-zinc-700 ${
                        item.level === 3 ? "pl-6 text-[13px]" : ""
                      }`}
                    >
                      {item.text}
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>

        {/* Content */}
        <div className="px-4 py-8 sm:px-8 sm:py-10 lg:py-12">
          <div
            ref={articleRef}
            lang={language === "bn" ? "bn" : "en"}
            className="prose prose-sm sm:prose-base dark:prose-invert max-w-none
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
            prose-td:border prose-td:border-zinc-200 dark:prose-td:border-zinc-700 prose-td:px-4 prose-td:py-2
          "
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={MD_COMPONENTS}
            >
              {normalized}
            </ReactMarkdown>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-zinc-200 bg-zinc-50 px-4 py-4 dark:border-zinc-800 dark:bg-zinc-900/60 sm:px-8 sm:py-5">
          <p className="font-mono text-xs text-zinc-500">
            Generated by Explain This Codebase
            {generatedAt ? ` • ${generatedAt}` : ""}
            {language === "bn" ? " • অনুবাদিত (Bengali)" : ""}
          </p>
        </div>
      </div>

      {/* ===================== Floating chat button ===================== */}
      <button
        onClick={() => setChatOpen(true)}
        aria-label="Open chat about this repository"
        className={`fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-500/30 transition-all hover:-translate-y-0.5 hover:shadow-2xl active:scale-95 ${
          chatOpen ? "pointer-events-none scale-90 opacity-0" : "opacity-100"
        }`}
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <Icon className="h-5 w-5">{ICONS.chat}</Icon>
        <span>Ask the repo</span>
        {messages.length > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white/25 px-1 text-xs">
            {messages.length}
          </span>
        )}
      </button>

      {/* ===================== Chat drawer ===================== */}
      <div
        className={`fixed inset-0 z-50 ${chatOpen ? "" : "pointer-events-none"}`}
        aria-hidden={!chatOpen}
      >
        {/* Backdrop */}
        <div
          onClick={() => setChatOpen(false)}
          className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
            chatOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Panel */}
        <aside
          role="dialog"
          aria-label="Chat about this repository"
          className={`absolute right-0 top-0 flex h-dvh w-full flex-col border-l border-zinc-200 bg-white shadow-2xl transition-[transform,visibility] duration-300 ease-out dark:border-zinc-800 dark:bg-zinc-900 sm:w-[440px] ${
            chatOpen ? "visible translate-x-0" : "invisible translate-x-full"
          }`}
        >
          {/* Header */}
          <div className="flex shrink-0 items-center gap-3 border-b border-zinc-200 px-4 py-4 dark:border-zinc-800 sm:px-5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              <Icon className="h-5 w-5">{ICONS.chat}</Icon>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {owner}/{repo} নিয়ে জিজ্ঞাসা করুন
              </h3>
              <p className="font-mono text-[11px] text-zinc-500">
                esc to close
              </p>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              aria-label="Close chat"
              className="grid h-9 w-9 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <Icon className="h-5 w-5">{ICONS.close}</Icon>
            </button>
          </div>

          {/* Messages */}
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-sm text-zinc-500">
                  এই কোডবেস সম্পর্কে যেকোনো প্রশ্ন করুন। উদাহরণস্বরূপ:
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendQuestion(q)}
                      className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-left text-xs font-medium text-zinc-700 transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-indigo-500 dark:hover:text-indigo-300 sm:text-sm"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] break-words rounded-2xl px-4 py-2.5 text-sm ${
                    m.role === "user"
                      ? "bg-linear-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20"
                      : m.error
                        ? "border border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
                        : "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  {m.role === "assistant" ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-pre:bg-zinc-950 prose-pre:text-zinc-100 prose-pre:rounded-lg prose-pre:p-3 prose-pre:overflow-x-auto prose-code:text-indigo-700 dark:prose-code:text-indigo-300 prose-code:bg-indigo-50 dark:prose-code:bg-indigo-500/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {m.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    m.content
                  )}
                </div>
              </div>
            ))}

            {isChatLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl bg-zinc-100 px-4 py-2.5 text-sm text-zinc-500 dark:bg-zinc-800">
                  <span className="flex gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-fuchsia-400" />
                  </span>
                  উত্তর তৈরি হচ্ছে…
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Input (safe-area aware for mobile keyboards / home indicator) */}
          <form
            onSubmit={handleChatSubmit}
            className="flex shrink-0 gap-2 border-t border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:px-5"
            style={{
              paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
            }}
          >
            <input
              ref={chatInputRef}
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="প্রশ্ন লিখুন..."
              disabled={isChatLoading}
              enterKeyHint="send"
              className="min-w-0 flex-1 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-base outline-none transition-all placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-600 sm:text-sm"
            />
            <button
              type="submit"
              disabled={isChatLoading || !chatInput.trim()}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              <span>পাঠান</span>
              <Icon className="h-4 w-4">{ICONS.send}</Icon>
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
