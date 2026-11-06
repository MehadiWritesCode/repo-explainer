# Fetching Data from GitHub

Reads public repo data using the GitHub REST API.

**File:** `lib/github/fetchRepo.ts`

## Three steps

| Step | Function | What it gets |
| --- | --- | --- |
| 1 | `getRepoMeta(owner, repo)` | Repo info. The app keeps the **default branch** name. |
| 2 | `getRepoTree(meta)` | The full list of files (one recursive call). |
| 3 | `getFileContent(meta, path)` | The text of one file (GitHub sends it as base64, the app decodes it). |

`getMultipleFileContents(meta, paths)` downloads many files at the same time, **5 at once**.

## Types

Defined in `types/repo.types.ts`: `RepoMeta`, `GithubTreeItem`, `GithubTreeResponse`, `RepoFile`.

## Token (optional)

If `GITHUB_TOKEN` is set, it is sent with every request.

| | Requests per hour |
| --- | --- |
| No token | 60 |
| With token | 5000 |

## Rate limit handling

- If GitHub says the limit is reached, the app throws `GithubRateLimitError` with the reset time.
- `/api/analyze` turns it into a `429` response.
- If the limit is hit **while downloading files**, the app stops and uses the files it already has (partial result). It does not fail.

## Other behavior

- If one file fails to download, it is skipped and a warning is logged.
- Files that are not base64 text return `null` and are skipped.
- Repo not found, private repo, or other errors throw "Repo not found or inaccessible (status)".

## Limit to know

GitHub may return a **truncated** tree for very large repos (`truncated: true`). The app does not check this flag, so huge repos may have an incomplete file list.
