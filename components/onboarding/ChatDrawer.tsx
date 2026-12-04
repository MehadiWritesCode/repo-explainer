"use client";

import type { FormEvent } from "react";
import { Icon, ICONS } from "@/components/ui/Icon";
import { ChatMessageBubble } from "@/components/onboarding/ChatMessageBubble";
import { SUGGESTED_QUESTIONS } from "@/lib/onboarding/guideConstants";
import type { RepoChat } from "@/hooks/onboarding/useRepoChat";

export function ChatDrawer({
  chat,
  owner,
  repo,
}: {
  chat: RepoChat;
  owner: string;
  repo: string;
}) {
  const {
    open,
    setOpen,
    messages,
    input,
    setInput,
    isLoading,
    send,
    bottomRef,
    inputRef,
  } = chat;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-label="Chat about this repository"
        className={`absolute right-0 top-0 flex h-dvh w-full flex-col border-l border-zinc-200 bg-white shadow-2xl transition-[transform,visibility] duration-300 ease-out dark:border-zinc-800 dark:bg-zinc-900 sm:w-[440px] ${
          open ? "visible translate-x-0" : "invisible translate-x-full"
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
            <p className="font-mono text-[11px] text-zinc-500">esc to close</p>
          </div>
          <button
            onClick={() => setOpen(false)}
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
                    onClick={() => send(q)}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-left text-xs font-medium text-zinc-700 transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-indigo-500 dark:hover:text-indigo-300 sm:text-sm"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <ChatMessageBubble key={i} message={m} />
          ))}

          {isLoading && (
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
          <div ref={bottomRef} />
        </div>

        {/* Input (safe-area aware for mobile keyboards / home indicator) */}
        <form
          onSubmit={handleSubmit}
          className="flex shrink-0 gap-2 border-t border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:px-5"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="প্রশ্ন লিখুন..."
            disabled={isLoading}
            enterKeyHint="send"
            className="min-w-0 flex-1 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-base outline-none transition-all placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-600 sm:text-sm"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            <span>পাঠান</span>
            <Icon className="h-4 w-4">{ICONS.send}</Icon>
          </button>
        </form>
      </aside>
    </div>
  );
}
