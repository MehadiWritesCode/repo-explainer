"use client";

import { useState } from "react";

interface RepoInputProps {
  onSubmit: (url: string) => Promise<void>;
  loading: boolean;
}

export function RepoInput({ onSubmit, loading }: RepoInputProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!url.trim()) {
      setError("Please enter a GitHub URL");
      return;
    }

    try {
      await onSubmit(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to analyze repository",
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
      {/* Label */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-slate-900">
          GitHub Repository URL
        </label>
        <p className="text-xs text-slate-500">
          Works with public repositories. No authentication required.
        </p>
      </div>

      {/* Input Field */}
      <div className="relative">
        <input
          type="text"
          placeholder="https://github.com/owner/repo"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={loading}
          className="w-full px-4 sm:px-5 py-3 sm:py-3.5 text-sm sm:text-base bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:border-transparent transition-all duration-200 disabled:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-500 placeholder:text-slate-400"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 sm:p-4 bg-red-50 border border-red-200/60 rounded-lg">
          <p className="text-sm text-red-700 font-medium">{error}</p>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 text-white font-semibold py-3 sm:py-3.5 rounded-xl transition-all duration-200 disabled:cursor-not-allowed shadow-lg shadow-blue-200/50 hover:shadow-xl hover:shadow-blue-300/50 active:scale-95"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin">⏳</span>
            <span>Analyzing repository...</span>
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <span>🔍</span>
            <span>Analyze Codebase</span>
          </span>
        )}
      </button>
    </form>
  );
}
