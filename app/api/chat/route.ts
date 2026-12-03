import { NextRequest, NextResponse } from "next/server";
import { runLLM, LLMUnavailableError, type ChatMessage } from "@/lib/llm/chain";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";

const MAX_QUESTION_CHARS = 1000;
const MAX_CONTEXT_CHARS = 14_000; // ~3.5K tokens, fits Groq free TPM
const MAX_HISTORY_MESSAGES = 4;
const MAX_HISTORY_CHARS = 800;
const CHAT_LIMIT_PER_HOUR = 20;

function truncateContext(content: string): string {
  if (content.length <= MAX_CONTEXT_CHARS) return content;
  return (
    content.slice(0, MAX_CONTEXT_CHARS) +
    "\n\n[...content truncated for length, ask about a specific file or section for more detail...]"
  );
}

function cleanHistory(history: unknown): ChatMessage[] {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (m): m is ChatMessage =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string",
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({
      role: m.role,
      content: m.content.slice(0, MAX_HISTORY_CHARS),
    }));
}

export async function POST(req: NextRequest) {
  const limit = await checkRateLimit(
    `chat:${getClientIp(req)}`,
    CHAT_LIMIT_PER_HOUR,
    3600,
  );
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many questions. Please try again a little later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  try {
    const { question, repoContent, owner, repo, history } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { error: "question is required" },
        { status: 400 },
      );
    }
    if (question.length > MAX_QUESTION_CHARS) {
      return NextResponse.json(
        { error: "question is too long" },
        { status: 400 },
      );
    }
    if (!repoContent || typeof repoContent !== "string") {
      return NextResponse.json(
        { error: "repoContent is required" },
        { status: 400 },
      );
    }

    const safeOwner = String(owner ?? "").slice(0, 100);
    const safeRepo = String(repo ?? "").slice(0, 100);

    const result = await runLLM({
      system:
        `You are a helpful codebase assistant answering questions about the GitHub repository ${safeOwner}/${safeRepo}. ` +
        "Answer ONLY using the provided repository analysis below. " +
        "If the answer isn't in the provided content, say you don't have enough information from the analysis rather than guessing. " +
        "Be concise and technical. Use Markdown formatting (code blocks, lists) where helpful. " +
        "When relevant, mention which file or section your answer is based on.\n\n" +
        `--- REPOSITORY ANALYSIS ---\n${truncateContext(repoContent)}\n--- END ANALYSIS ---`,
      messages: [...cleanHistory(history), { role: "user", content: question }],
      maxTokens: 1000,
      temperature: 0.3,
    });

    return NextResponse.json({ answer: result.content });
  } catch (err) {
    if (err instanceof LLMUnavailableError) {
      return NextResponse.json(
        {
          error:
            "The AI is busy right now (free-tier limits). Please try again in a minute.",
        },
        { status: 503 },
      );
    }
    console.error("Chat error:", err);
    return NextResponse.json(
      { error: "Failed to get an answer" },
      { status: 500 },
    );
  }
}
