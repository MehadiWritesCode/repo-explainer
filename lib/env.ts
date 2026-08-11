type EnvKey = "GROQ_API_KEY" | "GEMINI_API_KEY" | "GITHUB_TOKEN";

const REQUIRED: EnvKey[] = ["GROQ_API_KEY", "GEMINI_API_KEY"];
const OPTIONAL: EnvKey[] = ["GITHUB_TOKEN"];

function readEnv(): Record<EnvKey, string | undefined> {
  return {
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GITHUB_TOKEN: process.env.GITHUB_TOKEN,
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
      "GITHUB_TOKEN is not set — GitHub API calls will use the unauthenticated " +
        "rate limit (60 req/hour per IP instead of 5000 req/hour).",
    );
  }

  validated = true;
}

export const env = readEnv();
