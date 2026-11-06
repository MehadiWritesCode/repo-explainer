# Setup

## You need

- Node.js 18 or newer
- A Groq API key — https://console.groq.com
- A Gemini API key — https://ai.google.dev
- (Optional) A GitHub personal access token — https://github.com/settings/tokens

## Install

```bash
npm install
```

## Environment variables

Create `.env.local` in the project root:

```env
GROQ_API_KEY=your_groq_key
GEMINI_API_KEY=your_gemini_key
GITHUB_TOKEN=your_github_token   # optional
```

| Variable | Required | Used for |
| --- | --- | --- |
| `GROQ_API_KEY` | Yes | Analysis, chat, translate |
| `GEMINI_API_KEY` | Yes | Analysis fallback |
| `GITHUB_TOKEN` | No | Higher GitHub rate limit (5000/hour instead of 60/hour) |

Keys stay on the server. They are never sent to the browser.

The app checks the required keys on the first analysis. If one is missing, it throws one clear error that lists every missing key. If `GITHUB_TOKEN` is missing, it only prints a warning.

**File:** `lib/env.ts`

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server at http://localhost:3000 |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Check code with ESLint |

## Note for AI coding tools

`AGENTS.md` and `CLAUDE.md` say this Next.js version has breaking changes. Read the guides in `node_modules/next/dist/docs/` before changing Next.js code.

## Deploy

The live demo is hosted on Netlify. Set the same environment variables in the hosting dashboard.
