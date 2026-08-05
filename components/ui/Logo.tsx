"use client";

export function Logo() {
  return (
    <div className="relative w-10 h-10 sm:w-11 sm:h-11 flex-shrink-0">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow-md"></div>

      {/* Code brackets symbol */}
      <svg
        viewBox="0 0 40 40"
        className="w-full h-full relative z-10"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left bracket */}
        <path
          d="M 12 10 L 8 14 L 8 26 L 12 30"
          stroke="white"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Right bracket */}
        <path
          d="M 28 10 L 32 14 L 32 26 L 28 30"
          stroke="white"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Center dot representing insight */}
        <circle cx="20" cy="20" r="2.5" fill="white" opacity="0.8" />
      </svg>

      {/* Subtle accent line */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 h-0.5 bg-gradient-to-r from-transparent via-white to-transparent opacity-60 rounded-full"></div>
    </div>
  );
}
