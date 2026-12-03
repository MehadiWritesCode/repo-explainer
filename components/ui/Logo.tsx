"use client";

export function Logo() {
  return (
    <div className="relative h-9 w-9 shrink-0">
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-lg bg-linear-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/30"
      />
      <svg
        viewBox="0 0 40 40"
        className="relative z-10 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Explain This Codebase logo"
      >
        <path
          d="M 12 10 L 8 14 L 8 26 L 12 30"
          stroke="white"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 28 10 L 32 14 L 32 26 L 28 30"
          stroke="white"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="20" r="2.5" fill="white" opacity="0.9" />
      </svg>
    </div>
  );
}
