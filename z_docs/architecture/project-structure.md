# Project Structure

```
app/
  api/
    analyze/route.ts      Main analysis API
    chat/route.ts         Chat API
    translate/route.ts    Translation API
  page.tsx                Home page + result page
  layout.tsx              HTML layout, metadata, icons
  globals.css             Global styles
components/
  onboarding/OnboardingGuide.tsx   Result card, toggle, copy/download, chat
  ui/RepoInput.tsx        URL input form
  ui/Logo.tsx             Logo
  ui/Footer.tsx           Footer
lib/
  github/fetchRepo.ts     GitHub API calls
  github/filterFiles.ts   Filter files, pick priority files
  analysis/buildRepoMap.ts         Folder map builder
  llm/generateArchitecture.ts      AI calls, retries, fallback
  llm/formatFiles.ts      Format files for the AI prompt
  cache.ts                In-memory cache
  env.ts                  Environment variable check
types/
  repo.types.ts           Shared types
utils/
  parseGithubUrl.ts       URL parser
public/
  manifest.json, favicon.svg, icons/
z_docs/                   These docs
```

## Which file belongs to which feature

| Feature | Files |
| --- | --- |
| Analyze | `app/api/analyze/route.ts`, `lib/github/*`, `lib/analysis/*`, `lib/llm/*`, `lib/cache.ts` |
| Chat | `app/api/chat/route.ts`, `OnboardingGuide.tsx` |
| Translate | `app/api/translate/route.ts`, `OnboardingGuide.tsx` |
| Export | `OnboardingGuide.tsx` |
| URL input | `RepoInput.tsx`, `utils/parseGithubUrl.ts` |
| PWA | `public/`, `app/layout.tsx` |

## Import shortcut

`@/` points to the project root. Example: `@/lib/cache`.

## Request flow

```
Browser (page.tsx)
   |-- POST /api/analyze  -> GitHub API -> filter -> map -> AI
   |-- POST /api/translate -> AI
   |-- POST /api/chat      -> AI
```
