export default function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-200 dark:border-zinc-800 sm:mt-20">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-sm text-zinc-600 dark:text-zinc-400 sm:text-left">
            Built with <span className="text-rose-500">♥</span> using Next.js
            &amp; GitHub API
          </p>

          <div className="flex items-center justify-center gap-3 sm:justify-end">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-600 font-mono text-sm font-bold text-white">
              M
            </div>
            <div className="flex flex-col items-start">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Md. Mehadi Hasan
              </p>
              <p className="text-xs text-zinc-500">CSE Student</p>
              <a
                href="mailto:mehadi.hasan.engr@gmail.com"
                className="font-mono text-xs text-indigo-600 transition-colors hover:underline dark:text-indigo-400"
              >
                mehadi.hasan.engr@gmail.com
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-200 pt-6 text-center dark:border-zinc-800">
          <p className="font-mono text-xs text-zinc-400 dark:text-zinc-600">
            © {new Date().getFullYear()} Explain This Codebase
          </p>
        </div>
      </div>
    </footer>
  );
}
