import type { ChatMessage } from "@/types/guide";

export async function translateContent(
  content: string,
  targetLanguage: "bn",
): Promise<string> {
  const res = await fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, targetLanguage }),
  });

  if (!res.ok) {
    throw new Error(`Translation request failed (${res.status})`);
  }

  const data = await res.json();
  return data.translatedText as string;
}

export async function askRepo(params: {
  question: string;
  repoContent: string;
  owner: string;
  repo: string;
  history: ChatMessage[];
}): Promise<string> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!res.ok) throw new Error("Chat request failed");

  const data = await res.json();
  return data.answer as string;
}
