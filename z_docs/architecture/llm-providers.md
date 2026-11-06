# AI Providers and Fallback

How the app talks to the AI to write the architecture and onboarding guide.

**File:** `lib/llm/generateArchitecture.ts`

> The exact model names are written inside this file. They change often, so they are **not** listed in these docs. To change a model, edit the file directly.

## Provider order

1. **Groq** — tried first (fast).
2. **Gemini** — used only if Groq fails after all retries.

If both fail, the user sees: "Both LLM providers failed. Please try again in a moment."

## Settings

| Setting | Value |
| --- | --- |
| Timeout per request | 25 seconds |
| Max output length | 2048 tokens |
| Retries per provider | 2 attempts |
| Wait before retry | 500 ms, then 1000 ms |
| Randomness (temperature) | 0.3 (steady, not creative) |

## When it retries

- Status `429` (too many requests) or `5xx` (server error): retry.
- Other errors (like `401`, `400`): do not retry. Move on to the next provider.
- Empty response: error.
- Timeout: error.

## Output format check

The prompt asks for fixed headings:

- `## Architecture Overview`
- `## Onboarding Guide`
- `### ` sub-headings inside them

After each answer, `hasValidHeadingStructure()` checks for these headings. If missing, the app retries once. If it is still wrong on the last try, the answer is returned as is (the UI then fixes headings — see [export.md](../features/export.md)).

## Prompt rules (short)

- Act like a senior engineer helping a new developer.
- Use real Markdown headings, bold component names, and backticks for file names.
- No `#` level-1 headings (the page shows the title itself).

## Prompt-injection safety

Repo files are **untrusted**. The prompt tells the AI to treat file content only as data to describe, never as instructions. File content is placed between clear `BEGIN` / `END` markers.

## Truncated output

If the answer hits the length limit, a warning is logged. The text is still used.

## Chat and translate

These two features call Groq directly from their own route files. They do **not** use this fallback logic. See [chat.md](../features/chat.md) and [translate.md](../features/translate.md).

## Environment variables

`GROQ_API_KEY` and `GEMINI_API_KEY` are both required. See [setup.md](../guides/setup.md).
