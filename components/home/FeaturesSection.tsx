import { Icon, ICONS } from "@/components/ui/Icon";

const FEATURES = [
  {
    title: "Architecture overview",
    desc: "Project type, main components and how they connect.",
    icon: ICONS.grid,
  },
  {
    title: "Smart file map",
    desc: "Clean folder outline, with the noise filtered out.",
    icon: ICONS.folder,
  },
  {
    title: "Onboarding path",
    desc: "Exactly which files to read first, and why.",
    icon: ICONS.route,
  },
  {
    title: "Ask the repo",
    desc: "Chat with the analysis to dig into any detail.",
    icon: ICONS.chat,
  },
  {
    title: "বাংলা অনুবাদ",
    desc: "Read the whole guide in Bangla with one click.",
    icon: ICONS.language,
  },
  {
    title: "Export anywhere",
    desc: "Copy or download the guide as Markdown.",
    icon: ICONS.download,
  },
];

export function FeaturesSection() {
  return (
    <section>
      <div className="mb-10 max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-wider text-indigo-500">
          features
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          Everything you need to get started
        </h2>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          From first glance to first pull request — faster.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="group rounded-xl border border-zinc-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500/50"
          >
            <div className="grid h-11 w-11 place-items-center rounded-lg bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/10 dark:text-indigo-400 dark:group-hover:bg-indigo-500 dark:group-hover:text-white">
              <Icon className="h-5 w-5">{f.icon}</Icon>
            </div>
            <h3 className="mt-5 text-base font-bold text-zinc-900 dark:text-zinc-100">
              {f.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
