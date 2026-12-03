import { env, assertRequiredEnv } from "@/lib/env";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type LLMResult = {
  content: string;
  provider: "groq" | "gemini";
  model: string;
};

type Step = { provider: "groq" | "gemini"; model: string };

type RunParams = {
  system: string;
  messages: ChatMessage[];
  maxTokens: number;
  temperature?: number;
  /** Return false if the output is malformed → next model is tried. */
  validate?: (content: string) => boolean;
};

export class LLMUnavailableError extends Error {
  constructor(message = "All AI providers are busy or unavailable right now.") {
    super(message);
    this.name = "LLMUnavailableError";
  }
}

class ProviderError extends Error {
  status?: number;
  retryAfterSec?: number;
  constructor(message: string, status?: number, retryAfterSec?: number) {
    super(message);
    this.status = status;
    this.retryAfterSec = retryAfterSec;
  }
}

// Each Groq model has its OWN free-tier limits, so chaining multiplies capacity.
// Check console.groq.com/settings/limits — model names/limits change over time.
const GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
];
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash";

const MAX_WAIT_SEC = 5; // wait for retry-after only if it is short
const REQUEST_TIMEOUT_MS = 25_000;
const TOTAL_BUDGET_MS = 48_000;

/** model → timestamp until which we skip it (long rate-limit window). */
const cooldown = new Map<string, number>();

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function buildChain(): Step[] {
  const steps: Step[] = [];
  if (env.GROQ_API_KEY) {
    for (const model of GROQ_MODELS) steps.push({ provider: "groq", model });
  }
  if (env.GEMINI_API_KEY)
    steps.push({ provider: "gemini", model: GEMINI_MODEL });
  return steps;
}

function parseRetryAfter(res: Response): number | undefined {
  const v = res.headers.get("retry-after");
  const n = v ? Number(v) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

async function callGroq(
  model: string,
  p: RunParams,
  timeoutMs: number,
): Promise<LLMResult> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: p.system }, ...p.messages],
      temperature: p.temperature ?? 0.3,
      max_tokens: p.maxTokens,
      // reasoning tokens count against max_tokens/TPM — keep them small
      ...(model.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    throw new ProviderError(
      `Groq ${model} failed: ${res.status}`,
      res.status,
      parseRetryAfter(res),
    );
  }

  const json = await res.json();
  const content: string | undefined = json.choices?.[0]?.message?.content;
  if (!content)
    throw new ProviderError(`Groq ${model} returned empty response`);
  if (json.choices?.[0]?.finish_reason === "length") {
    console.warn(`${model} output truncated at max_tokens`);
  }
  return { content, provider: "groq", model };
}

async function callGemini(
  model: string,
  p: RunParams,
  timeoutMs: number,
): Promise<LLMResult> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.GEMINI_API_KEY as string,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: p.system }] },
        contents: p.messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          maxOutputTokens: p.maxTokens,
          temperature: p.temperature ?? 0.3,
        },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    },
  );

  if (!res.ok) {
    throw new ProviderError(
      `Gemini ${model} failed: ${res.status}`,
      res.status,
      parseRetryAfter(res),
    );
  }

  const json = await res.json();
  const parts: { text?: string }[] = json.candidates?.[0]?.content?.parts ?? [];
  const content = parts.map((x) => x.text ?? "").join("");
  if (!content)
    throw new ProviderError(`Gemini ${model} returned empty response`);
  return { content, provider: "gemini", model };
}

/** Tries each model in order; handles 429/retry-after, timeouts and bad output. */
export async function runLLM(p: RunParams): Promise<LLMResult> {
  assertRequiredEnv();

  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let bestEffort: LLMResult | null = null;

  for (const step of buildChain()) {
    const until = cooldown.get(step.model);
    if (until && until > Date.now()) continue;

    for (let attempt = 1; attempt <= 2; attempt++) {
      const remaining = deadline - Date.now();
      if (remaining < 3000) break;

      try {
        const timeout = Math.min(REQUEST_TIMEOUT_MS, remaining);
        const result =
          step.provider === "groq"
            ? await callGroq(step.model, p, timeout)
            : await callGemini(step.model, p, timeout);

        if (p.validate && !p.validate(result.content)) {
          console.warn(`${step.model} returned malformed output, trying next`);
          bestEffort ??= result;
          break;
        }
        return result;
      } catch (err) {
        const e = err as ProviderError;
        console.warn(`${step.model} attempt ${attempt} failed:`, e.message);

        if (e.status === 429 && e.retryAfterSec !== undefined) {
          if (e.retryAfterSec <= MAX_WAIT_SEC && attempt === 1) {
            await sleep(e.retryAfterSec * 1000 + 250);
            continue;
          }
          cooldown.set(
            step.model,
            Date.now() + Math.min(e.retryAfterSec, 3600) * 1000,
          );
          break;
        }

        if (e.status !== undefined && e.status >= 500 && attempt === 1) {
          await sleep(600);
          continue;
        }
        break; // 4xx, timeout, network → next model
      }
    }
  }

  if (bestEffort) return bestEffort;
  throw new LLMUnavailableError();
}
