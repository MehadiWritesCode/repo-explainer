export const LOADING_STEPS = [
  "Fetching repository tree",
  "Reading key files",
  "Generating AI insights",
];

export const QUICK_REPOS = [
  { owner: "vercel", repo: "next.js", label: "next.js" },
  { owner: "facebook", repo: "react", label: "react" },
  { owner: "vuejs", repo: "core", label: "vue" },
  { owner: "fastapi", repo: "fastapi", label: "fastapi" },
];

export const CONTEXT_LABEL: Record<string, string> = {
  readme: "README + code",
  files: "Code only (no README)",
  structure: "Structure only",
};
