export default function Footer() {
  return (
    <footer className="border-t border-slate-200/50 bg-white/40 backdrop-blur-sm mt-16 sm:mt-20 lg:mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 sm:gap-4">
          {/* Left: Built with */}
          <p className="text-sm text-slate-600 text-center sm:text-left">
            Built with <span className="text-red-500">❤️</span> using Next.js,
            &amp; GitHub API
          </p>

          {/* Right: Developer credit */}
          <div className="flex flex-col items-center sm:items-end gap-1">
            <p className="text-sm font-semibold text-slate-900">
              Md. Mehadi Hasan
            </p>
            <p className="text-xs text-slate-500">CSE Student</p>
            <a
              href="mailto:mehadi.hasan.engr@gmail.com"
              className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              mehadi.hasan.engr@gmail.com
            </a>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200/60 text-center">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} Explain This Codebase. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
