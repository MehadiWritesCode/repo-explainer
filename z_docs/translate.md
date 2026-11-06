# Translate (English to Bengali)

Translates the analysis result into Bengali (বাংলা).

**Endpoint:** `POST /api/translate`
**Server file:** `app/api/translate/route.ts`
**UI:** EN / বাংলা toggle in `components/onboarding/OnboardingGuide.tsx`

## Request

```json
{ "content": "<markdown text>", "targetLanguage": "bn" }
```

- `content` must be a non-empty string.
- `targetLanguage` must be `"bn"`. Anything else returns `400`.

## Response

```json
{ "translatedText": "<markdown in Bengali>" }
```

## Translation rules given to the AI

- Keep all Markdown (headings, lists, tables, links) exactly the same.
- Do **not** translate: code blocks, inline code, variable names, file paths, function names, package names, URLs.
- Translate normal text into natural Bengali for developers.
- Return only the translated Markdown. No extra words.

## How the toggle works

- Click **বাংলা** the first time: the app calls the API and shows "অনুবাদ হচ্ছে…" while waiting.
- The translation is **saved in the browser state**. Clicking **EN** and then **বাংলা** again does not call the API again.
- On failure, a red message shows: "Translation Failed, Try again."
- If a new repo is analyzed, the saved translation is cleared and the language goes back to English.

## Good to know

- Uses **Groq only**. No fallback.
- Output limit is 8000 tokens. A very long analysis may be cut.
- Copy and Download use whichever language is showing. The downloaded file name ends with `-bn` for Bengali.
- The Bengali text is **not** sent to the chat. Chat uses English.
