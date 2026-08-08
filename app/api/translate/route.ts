// app/api/translate/route.ts
import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { content, targetLanguage } = await req.json();

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "content is required" },
        { status: 400 },
      );
    }

    if (targetLanguage !== "bn") {
      return NextResponse.json(
        { error: "unsupported target language" },
        { status: 400 },
      );
    }

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile", // check Groq console for latest available models
      max_tokens: 8000,
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content:
            "You translate technical documentation from English to Bengali (বাংলা). " +
            "Keep all Markdown formatting, headings, code blocks, inline code, links, and table structure exactly intact. " +
            "Do NOT translate: code inside code blocks/backticks, variable names, file paths, function names, package names, or URLs. " +
            "Translate prose, headings, and list text naturally into fluent, professional Bengali suited for developers. " +
            "Return ONLY the translated Markdown, no preamble, no explanation.",
        },
        { role: "user", content },
      ],
    });

    const translatedText = completion.choices[0]?.message?.content ?? "";

    if (!translatedText) {
      return NextResponse.json(
        { error: "Empty translation response" },
        { status: 502 },
      );
    }

    return NextResponse.json({ translatedText });
  } catch (err) {
    console.error("Translation error:", err);
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}
