const LANG_BY_EXT: Record<string, string> = {
  ts: "TypeScript",
  tsx: "TypeScript (React)",
  js: "JavaScript",
  jsx: "JavaScript (React)",
  mjs: "JavaScript",
  py: "Python",
  go: "Go",
  rs: "Rust",
  java: "Java",
  kt: "Kotlin",
  rb: "Ruby",
  php: "PHP",
  cs: "C#",
  c: "C",
  cpp: "C++",
  swift: "Swift",
  html: "HTML",
  css: "CSS",
};

const MARKERS: Record<string, string> = {
  "package.json": "Node.js / JavaScript project (`package.json`)",
  "pyproject.toml": "Python project (`pyproject.toml`)",
  "requirements.txt": "Python project (`requirements.txt`)",
  "go.mod": "Go module (`go.mod`)",
  "Cargo.toml": "Rust crate (`Cargo.toml`)",
  "pom.xml": "Java / Maven project (`pom.xml`)",
  Dockerfile: "Containerized (`Dockerfile`)",
  "docker-compose.yml": "Multi-container setup (`docker-compose.yml`)",
};

/** No-LLM fallback: used when every AI provider is rate-limited/unavailable. */
export function buildHeuristicSummary(filePaths: string[]): string {
  const langs = new Map<string, number>();
  const folders = new Map<string, number>();
  const markers = new Set<string>();

  for (const p of filePaths) {
    const name = p.split("/").pop() ?? "";
    const ext = name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
    const lang = LANG_BY_EXT[ext];
    if (lang) langs.set(lang, (langs.get(lang) ?? 0) + 1);
    if (p.includes("/")) {
      const top = p.split("/")[0];
      folders.set(top, (folders.get(top) ?? 0) + 1);
    }
    if (MARKERS[name]) markers.add(MARKERS[name]);
  }

  const langTotal = [...langs.values()].reduce((a, b) => a + b, 0) || 1;
  const topLangs = [...langs.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(
      ([l, c]) =>
        `- **${l}**: ${Math.round((c / langTotal) * 100)}% of source files`,
    );

  const topFolders = [...folders.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([f, c]) => `- **\`${f}/\`**: ${c} files`);

  return `> ⚠️ AI analysis is temporarily unavailable (provider rate limits). This is an automatic structural summary only — please try again later for the full AI-generated guide.

## Architecture Overview

### Project Type

${markers.size > 0 ? [...markers].map((m) => `- ${m}`).join("\n") : "- No standard manifest file detected."}

### Languages

${topLangs.join("\n") || "- No recognizable source files."}

### Main Folders

${topFolders.join("\n") || "- Flat structure (no sub-folders)."}

## Onboarding Guide

### Where to Start

- Read the \`README\` if one exists, then the manifest file listed above.
- Look inside the largest folders listed above, starting with entry files like \`main\`, \`index\` or \`app\`.
`;
}
