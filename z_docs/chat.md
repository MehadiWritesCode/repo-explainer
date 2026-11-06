# Chat

After the analysis, the user can ask questions about the repo and get answers.

**Endpoint:** `POST /api/chat`
**Server file:** `app/api/chat/route.ts`
**UI:** the chat card at the bottom of `components/onboarding/OnboardingGuide.tsx`

## Request

```json
{
  "question": "Where is the entry point?",
  "repoContent": "<the analysis text>",
  "owner": "vercel",
  "repo": "next.js",
  "history": [{ "role": "user", "content": "..." }, { "role": "assistant", "content": "..." }]
}
```

- `question` and `repoContent` are required (both must be strings). Missing = `400`.
- `history` is optional.

## Response

```json
{ "answer": "..." }
```

## How it works

1. The AI is told to answer **only** from the analysis text. If the answer is not there, it must say so instead of guessing.
2. The analysis text is cut to **24,000 characters** if it is too long.
3. Only the **last 6 messages** of history are sent (saves tokens).
4. The AI replies with Markdown (code blocks and lists are fine).
5. Empty reply returns `502`. Other failures return `500`.

Settings: low randomness (temperature 0.3), answer length up to 1500 tokens.

## Important points

- The chat uses **Groq only**. There is **no Gemini fallback** here.
- The chat does **not** read the repo again. It only knows what is in the analysis.
- The chat is reset when a new repo is analyzed.
- Chat answers are always based on the **English** analysis, even if the page is showing Bengali.

## UI details

- Four suggested questions (in Bengali) show before the first message.
- Typing dots show while waiting.
- On error, a red message appears in Bengali.
- On mobile, the input scrolls into view when the keyboard opens.
- The chat card height is `min(600px, 80dvh)`.
