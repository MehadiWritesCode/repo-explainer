# Explain This Codebase — Docs

A web app where you paste a public GitHub repo link and get:

- an **architecture overview** (what the project is and how it is built),
- an **onboarding guide** (which files to read first),
- a **file map** (folder outline),
- a **chat** to ask questions about the repo,
- a **Bengali translation** of the result,
- **copy / download** as Markdown.

## Feature docs

Each feature has its own file. Read only what you need.

| Feature | File |
| --- | --- |
| Main analysis flow (the heart of the app) | [analyze.md](./features/analyze.md) |
| Chat with the repo | [chat.md](./features/chat.md) |
| Bengali translation | [translate.md](./features/translate.md) |
| Copy and download | [export.md](./features/export.md) |
| Repo URL input | [url-input.md](./features/url-input.md) |
| Fetching data from GitHub | [github-fetching.md](./architecture/github-fetching.md) |
| Filtering and picking files | [file-filtering.md](./architecture/file-filtering.md) |
| Repo map (folder outline) | [repo-map.md](./architecture/repo-map.md) |
| AI providers and fallback | [llm-providers.md](./architecture/llm-providers.md) |
| Caching | [caching.md](./architecture/caching.md) |
| Result page UI | [result-ui.md](./features/result-ui.md) |
| PWA (install as app) | [pwa.md](./features/pwa.md) |

## Setup and reference

| Topic | File |
| --- | --- |
| Install, env variables, run | [setup.md](./guides/setup.md) |
| Folder structure | [project-structure.md](./architecture/project-structure.md) |
| Known limits and unused code | [limits-and-notes.md](./guides/limits-and-notes.md) |

## Tech stack (short)

- Next.js (App Router) + TypeScript
- Tailwind CSS
- react-markdown + remark-gfm (to show Markdown)
- Groq (main AI) with Gemini as fallback
- GitHub REST API (to read repos)

## The big picture

```
User pastes GitHub URL
        |
        v
  /api/analyze  --->  GitHub API (repo info, file tree, key files)
        |
        v
  Filter files -> Build folder map -> Send to AI
        |
        v
  Architecture + Onboarding text
        |
        v
  Result page: read, translate, copy, download, chat
```
