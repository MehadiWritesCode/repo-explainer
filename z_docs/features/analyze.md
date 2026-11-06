# Analyze (Main Feature)

This is the main feature. It takes a GitHub URL and returns the full analysis.

**Endpoint:** `POST /api/analyze`
**File:** `app/api/analyze/route.ts`

## Request

```json
{ "url": "https://github.com/owner/repo" }
```

`url` must be a non-empty string.

## Response (success)

| Field | Meaning |
| --- | --- |
| `meta` | `owner`, `repo`, `defaultBranch` |
| `totalFiles` | Number of files left after filtering |
| `repoMap` | `tree` (nested object) and `textOutline` (plain text) |
| `architecture` | The AI-written Markdown (Architecture + Onboarding) |
| `provider` | Which AI answered: `groq` or `gemini` |
| `truncatedFiles` | List of files that were cut because they were too long |

## Step-by-step flow

1. **Check input.** Bad JSON or missing `url` returns `400`.
2. **Parse the URL** into `owner` and `repo` (see [url-input.md](./url-input.md)). Invalid URL returns `400`.
3. **Get repo data** (cached 10 minutes):
   - repo info (default branch),
   - full file tree,
   - filter the tree,
   - pick the priority files and download their content.
   See [github-fetching.md](../architecture/github-fetching.md) and [file-filtering.md](../architecture/file-filtering.md).
4. **Build the repo map** (folder outline). See [repo-map.md](../architecture/repo-map.md).
5. **Format the priority files** for the AI. Each file is cut to 3000 characters.
6. **Ask the AI** (cached 1 hour). See [llm-providers.md](../architecture/llm-providers.md).
7. **Return JSON** to the browser.

## Time limit

The whole request must finish in **55 seconds**. If not, it fails with an error.

## Errors

| Situation | Status | Message |
| --- | --- | --- |
| Body is not JSON | 400 | Invalid JSON body |
| `url` missing or empty | 400 | `url` is required... |
| Not a valid GitHub URL | 400 | Invalid GitHub URL |
| GitHub rate limit reached | 429 | GitHub API rate limit exceeded. Also returns `resetAt` time |
| Other errors | 500 (or the error's own status) | The error message |

## How the browser uses it

`app/page.tsx` calls this endpoint.

- A new request **cancels** the old one (so old results never overwrite new ones).
- Errors show in a red banner that the user can close.
- While waiting, a loading message says it can take up to 30 seconds.
- On success the result page is shown (see [result-ui.md](./result-ui.md)).
