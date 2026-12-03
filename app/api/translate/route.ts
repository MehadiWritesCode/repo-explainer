import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { runLLM, LLMUnavailableError } from "@/lib/llm/chain";
import { cacheGet, cacheSet, CACHE_TTL } from "@/lib/cache";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";

const MAX_CONTENT_CHARS = 20_000;
const CHUNK_CHARS = 2500;
const TRANSLATE_LIMIT_PER_HOUR = 6;

const SYSTEM_PROMPT =
  "You translate technical documentation from English to Bengali (বাংলা). " +
  "Keep all Markdown formatting, headings, code blocks, inline code, links, and table structure exactly intact. " +
  "Do NOT translate: code inside code blocks/backticks, variable names, file paths, function names, package names, or URLs. " +
  "Translate prose, headings, and list text naturally into fluent, professional Bengali suited for developers. " +
  "Return ONLY the translated Markdown, no preamble, no explanation.";

/** Splits at ##/### headings (then paragraphs) so each call stays small for Groq's TPM limit. */
function splitMarkdown(md: string): string[] {
  const parts = md
    .split(/\n(?=#{2,3}\s)/)
    .flatMap((p) => (p.length > CHUNK_CHARS ? p.split(/\n\n+/) : [p]));

  const chunks: string[] = [];
  let cur = "";
  for (const part of parts) {
    if (cur && cur.length + part.length + 2 > CHUNK_CHARS) {
      chunks.push(cur);
      cur = part;
    } else {
      cur = cur ? `${cur}\n\n${part}` : part;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

export async function POST(req: NextRequest) {
  try {
    const { content, targetLanguage } = await req.json();

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "content is required" },
        { status: 400 },
      );
    }
    if (content.length > MAX_CONTENT_CHARS) {
      return NextResponse.json(
        { error: "content is too long" },
        { status: 400 },
      );
    }
    if (targetLanguage !== "bn") {
      return NextResponse.json(
        { error: "unsupported target language" },
        { status: 400 },
      );
    }

    // Same text → same translation: serve from cache, costs no tokens and no rate limit.
    const cacheKey = `translation:bn:v1:${createHash("sha256").update(content).digest("hex")}`;
    const cached = await cacheGet<string>(cacheKey, true);
    if (cached) return NextResponse.json({ translatedText: cached });

    const limit = await checkRateLimit(
      `translate:${getClientIp(req)}`,
      TRANSLATE_LIMIT_PER_HOUR,
      3600,
    );
    if (!limit.ok) {
      return NextResponse.json(
        { error: "Too many translations. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSec) },
        },
      );
    }

    const translated: string[] = [];
    for (const chunk of splitMarkdown(content)) {
      const result = await runLLM({
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: chunk }],
        maxTokens: 4000,
        temperature: 0.3,
      });
      translated.push(result.content.trim());
    }

    const translatedText = translated.join("\n\n");
    await cacheSet(cacheKey, translatedText, CACHE_TTL.TRANSLATION_MS, true);
    return NextResponse.json({ translatedText });
  } catch (err) {
    if (err instanceof LLMUnavailableError) {
      return NextResponse.json(
        {
          error: "Translation is busy right now. Please try again in a minute.",
        },
        { status: 503 },
      );
    }
    console.error("Translation error:", err);
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}
