# Repo URL Input

Where the user types the GitHub link.

**UI:** `components/ui/RepoInput.tsx`
**Parser:** `utils/parseGithubUrl.ts`

## The input form

- One text box with placeholder `https://github.com/owner/repo`.
- Button: **Analyze Codebase**. While loading it shows "Analyzing repository..." and is disabled.
- Empty input shows "Please enter a GitHub URL".
- Only public repos work. No login needed.

## Quick try buttons

On the home page (`app/page.tsx`) there are four buttons: Next.js, React, Linux, Kubernetes. One click starts an analysis for that repo.

## URL parser

`parseGithubUrl(input)` returns `{ owner, repo }` or `null`.

It accepts:

- `https://github.com/owner/repo`
- `github.com/owner/repo` (no `https://`)
- `https://github.com/owner/repo.git` (`.git` is removed)
- links with extra path like `/tree/main` (extra parts are ignored)

It rejects (returns `null`):

- links that are not GitHub,
- links with fewer than two path parts (for example only `github.com/owner`),
- text that is not a valid URL.

> Note: the host check is `hostname.includes("github.com")`, so it is loose. It is a simple check, not a strict one.
