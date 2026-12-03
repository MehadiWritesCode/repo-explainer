type EnvKey =
  | "GROQ_API_KEY"
  | "GEMINI_API_KEY"
  | "GITHUB_TOKEN"
  | "UPSTASH_REDIS_REST_URL"
  | "UPSTASH_REDIS_REST_TOKEN";

const REQUIRED: EnvKey[] = ["GROQ_API_KEY"];

function readEnv(): Record<EnvKey, string | undefined> {
  return {
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GITHUB_TOKEN: process.env.GITHUB_TOKEN,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
  };
}

let validated = false;

/** Throws a single, clear error listing every missing required var. */
export function assertRequiredEnv(): void {
  if (validated) return;

  const values = readEnv();
  const missing = REQUIRED.filter((key) => !values[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(", ")}. ` +
        `Set them in your .env.local / deployment environment before starting the app.`,
    );
  }

  if (!values.GITHUB_TOKEN) {
    console.warn(
      "GITHUB_TOKEN is not set — GitHub API limit is only 60 req/hour per IP.",
    );
  }
  if (!values.UPSTASH_REDIS_REST_URL || !values.UPSTASH_REDIS_REST_TOKEN) {
    console.warn(
      "Upstash Redis is not configured — using in-memory cache/rate-limit only (not shared on serverless).",
    );
  }
  if (!values.GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY is not set — Gemini fallback disabled.");
  }

  validated = true;
}

export const env = readEnv();
