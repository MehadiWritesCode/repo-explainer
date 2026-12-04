"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { askRepo } from "@/lib/onboarding/guideApi";
import type { ChatMessage } from "@/types/guide";

interface Options {
  content: string;
  owner: string;
  repo: string;
}

export function useRepoChat({ content, owner, repo }: Options) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset chat if the source content changes (a new repo was analyzed).
  useEffect(() => {
    setMessages([]);
    setInput("");
    setOpen(false);
  }, [content]);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, open]);

  // Close drawer with Escape, focus the input when it opens, lock body scroll
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => inputRef.current?.focus(), 300);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const send = useCallback(
    async (question: string) => {
      const q = question.trim();
      if (!q || isLoading) return;

      const history = messages;
      setMessages((prev) => [...prev, { role: "user", content: q }]);
      setInput("");
      setIsLoading(true);

      try {
        const answer = await askRepo({
          question: q,
          repoContent: content,
          owner,
          repo,
          history,
        });
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: answer },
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
        setIsLoading(false);
      }
    },
    [messages, isLoading, content, owner, repo],
  );

  return {
    open,
    setOpen,
    messages,
    input,
    setInput,
    isLoading,
    send,
    bottomRef,
    inputRef,
  };
}

export type RepoChat = ReturnType<typeof useRepoChat>;
