"use client";

export function ErrorBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div
      role="alert"
      className="animate-slide-up mx-auto mb-8 flex max-w-3xl items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-4 text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200 sm:px-5"
    >
      <span
        className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rose-500 text-xs font-bold text-white"
        aria-hidden="true"
      >
        !
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">Analysis failed</p>
        <p className="mt-0.5 break-words text-sm text-rose-700 dark:text-rose-300">
          {message}
        </p>
      </div>
      <button
        onClick={onDismiss}
        aria-label="Dismiss error"
        className="shrink-0 rounded-lg p-1.5 text-rose-500 transition-colors hover:bg-rose-100 dark:hover:bg-rose-900/50"
      >
        ✕
      </button>
    </div>
  );
}
