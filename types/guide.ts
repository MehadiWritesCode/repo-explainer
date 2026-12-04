export type Language = "en" | "bn";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  error?: boolean;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}
