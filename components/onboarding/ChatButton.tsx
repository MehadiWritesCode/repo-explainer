"use client";

import { Icon, ICONS } from "@/components/ui/Icon";

export function ChatButton({
  hidden,
  messageCount,
  onClick,
}: {
  hidden: boolean;
  messageCount: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label="Open chat about this repository"
      className={`fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-500/30 transition-all hover:-translate-y-0.5 hover:shadow-2xl active:scale-95 ${
        hidden ? "pointer-events-none scale-90 opacity-0" : "opacity-100"
      }`}
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <Icon className="h-5 w-5">{ICONS.chat}</Icon>
      <span>Ask the repo</span>
      {messageCount > 0 && (
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white/25 px-1 text-xs">
          {messageCount}
        </span>
      )}
    </button>
  );
}
