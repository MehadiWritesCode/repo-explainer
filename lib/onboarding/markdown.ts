import type { ReactNode } from "react";
import type { TocItem } from "@/types/guide";

export function sanitizeForFilename(value: string) {
  return (
    value
      .trim()
      .replace(/[^a-zA-Z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "") || "repo"
  );
}

export function normalizeHeadings(raw: string): string {
  const lines = raw.split("\n");
  const isLikelyHeading = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return false;
    if (/^#{1,6}\s/.test(trimmed)) return false; // already a heading
    if (/^[-*+]\s|^\d+\.\s/.test(trimmed)) return false; // list item
    if (/^\|/.test(trimmed)) return false; // table row
    if (/[.,:;!?]$/.test(trimmed)) return false; // ends like a sentence
    if (trimmed.length > 45) return false; // too long for a title
    const words = trimmed.split(/\s+/);
    if (words.length > 6) return false;
    // Most words should start with a capital letter (Title Case-ish)
    const capitalized = words.filter((w) => /^[A-Z0-9]/.test(w)).length;
    return capitalized / words.length >= 0.6;
  };

  return lines
    .map((line, i) => {
      if (!isLikelyHeading(line)) return line;
      const prev = lines[i - 1]?.trim() ?? "";
      const next = lines[i + 1]?.trim() ?? "";
      // Treat as a top-level section if the previous line is blank/empty
      // or another heading; otherwise as a sub-section.
      const isTopLevel = prev === "" || /^#{1,6}\s/.test(prev);
      if (next === "") return line; // isolated short line, not a real heading
      return isTopLevel ? `## ${line.trim()}` : `### ${line.trim()}`;
    })
    .join("\n");
}

export function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .trim()
      // keep letters/numbers from any script (so Bangla headings work)
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "section"
  );
}

export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node) {
    return textOf((node as { props: { children?: ReactNode } }).props.children);
  }
  return "";
}

export function extractToc(markdown: string): TocItem[] {
  const items: TocItem[] = [];
  const seen = new Set<string>();
  let inFence = false;

  for (const line of markdown.split("\n")) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/[`*_]/g, "").trim();
    const id = slugify(text);
    if (seen.has(id)) continue; // duplicate headings share the first anchor
    seen.add(id);
    items.push({ id, text, level: m[1].length === 2 ? 2 : 3 });
  }
  return items;
}
