// app/api/chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// Rough token guard: if the analyzed content is huge, trim it so the
// context + question + history still fits in the model's window.
function truncateContext(content: string, maxChars = 24000): string {
  if (content.length <= maxChars) return content;
  return (
    content.slice(0, maxChars) +
    "\n\n[...content truncated for length, ask about a specific file or section for more detail...]"
  );
}

export async function POST(req: NextRequest) {
  try {
    const { question, repoContent, owner, repo, history } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { error: "question is required" },
        { status: 400 },
      );
    }
    if (!repoContent || typeof repoContent !== "string") {
      return NextResponse.json(
        { error: "repoContent is required" },
        { status: 400 },
      );
    }

    const context = truncateContext(repoContent);

    const conversationHistory: ChatMessage[] = Array.isArray(history)
      ? history.slice(-6) // keep last 6 turns to control token usage
      : [];

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 1500,
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content:
            `You are a helpful codebase assistant answering questions about the GitHub repository ${owner}/${repo}. ` +
            "Answer ONLY using the provided repository analysis below. " +
            "If the answer isn't in the provided content, say you don't have enough information from the analysis rather than guessing. " +
            "Be concise and technical. Use Markdown formatting (code blocks, lists) where helpful. " +
            "When relevant, mention which file or section your answer is based on.\n\n" +
            `--- REPOSITORY ANALYSIS ---\n${context}\n--- END ANALYSIS ---`,
        },
        ...conversationHistory.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        { role: "user", content: question },
      ],
    });

    const answer = completion.choices[0]?.message?.content ?? "";

    if (!answer) {
      return NextResponse.json(
        { error: "Empty response from model" },
        { status: 502 },
      );
    }

    return NextResponse.json({ answer });
  } catch (err) {
    console.error("Chat error:", err);
    return NextResponse.json(
      { error: "Failed to get an answer" },
      { status: 500 },
    );
  }
}
