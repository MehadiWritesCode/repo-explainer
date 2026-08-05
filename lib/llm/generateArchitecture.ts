type LLMResult = {
  content: string;
  provider: "groq" | "gemini";
};

const SYSTEM_PROMPT = `You are a senior software engineer helping a new developer understand an unfamiliar codebase. Given a repository's folder structure and key file contents, produce:

1. **Architecture Overview** — what kind of project this is, its main components, and how they relate.
2. **Onboarding Guide** — a step-by-step list of which files/folders a new developer should look at first, and why.

Keep it clear, practical, and concise. Use markdown formatting.`;

function buildUserPrompt(textOutline: string, priorityFilesContent: string) {
  return `## Repository Structure

\`\`\`
${textOutline}
\`\`\`

## Key File Contents

${priorityFilesContent}

---
Based on the above, generate the architecture overview and onboarding guide.`;
}

/** Attempt 1: Groq (fast, generous free tier) */
async function tryGroq(
  textOutline: string,
  priorityFilesContent: string,
): Promise<LLMResult> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: buildUserPrompt(textOutline, priorityFilesContent),
        },
      ],
      temperature: 0.3,
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq failed: ${res.status}`);
  }

  const json = await res.json();
  const content = json.choices?.[0]?.message?.content;

  if (!content) throw new Error("Groq returned empty response");

  return { content, provider: "groq" };
}

/** Attempt 2: Gemini (fallback) */
async function tryGemini(
  textOutline: string,
  priorityFilesContent: string,
): Promise<LLMResult> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${SYSTEM_PROMPT}\n\n${buildUserPrompt(
                  textOutline,
                  priorityFilesContent,
                )}`,
              },
            ],
          },
        ],
      }),
    },
  );

  if (!res.ok) {
    throw new Error(`Gemini failed: ${res.status}`);
  }

  const json = await res.json();
  const content = json.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!content) throw new Error("Gemini returned empty response");

  return { content, provider: "gemini" };
}

/**
 * Main entry point — tries Groq first, falls back to Gemini if it fails.
 */
export async function generateArchitecture(
  textOutline: string,
  priorityFilesContent: string,
): Promise<LLMResult> {
  try {
    return await tryGroq(textOutline, priorityFilesContent);
  } catch (groqError) {
    console.warn("Groq failed, falling back to Gemini:", groqError);

    try {
      return await tryGemini(textOutline, priorityFilesContent);
    } catch (geminiError) {
      console.error("Gemini also failed:", geminiError);
      throw new Error(
        "Both LLM providers failed. Please try again in a moment.",
      );
    }
  }
}
