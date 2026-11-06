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
| Main analysis flow (the heart of the app) | [analyze.md](./analyze.md) |
| Chat with the repo | [chat.md](./chat.md) |
| Bengali translation | [translate.md](./translate.md) |
| Copy and download | [export.md](./export.md) |
| Repo URL input | [url-input.md](./url-input.md) |
| Fetching data from GitHub | [github-fetching.md](./github-fetching.md) |
| Filtering and picking files | [file-filtering.md](./file-filtering.md) |
| Repo map (folder outline) | [repo-map.md](./repo-map.md) |
| AI providers and fallback | [llm-providers.md](./llm-providers.md) |
| Caching | [caching.md](./caching.md) |
| Result page UI | [result-ui.md](./result-ui.md) |
| PWA (install as app) | [pwa.md](./pwa.md) |

## Setup and reference

| Topic | File |
| --- | --- |
| Install, env variables, run | [setup.md](./setup.md) |
| Folder structure | [project-structure.md](./project-structure.md) |
| Known limits and unused code | [limits-and-notes.md](./limits-and-notes.md) |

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
