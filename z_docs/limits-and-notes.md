# Known Limits and Notes

## Limits

- **Public repos only.** Private repos return an error.
- **Only key files are read.** The AI sees the folder outline plus a small set of files (README, config, entry points), each cut to 3000 characters. It does not read the whole codebase.
- **Big files are skipped.** Files over 50 KB are removed.
- **Only root-level config files are picked.** For example a `package.json` inside `packages/app/` is ignored.
- **55 second limit** for one analysis.
- **Chat knows only the analysis text,** not the real code.
- **Chat and translate have no fallback.** If Groq is down they fail.
- **Cache is in memory.** It resets on restart and is not shared between server instances.
- **Huge repos:** GitHub may return a partial file list and the app does not warn about it.
- **Rate limits:** 60 GitHub requests per hour without a token.
- **No offline mode** even though it can be installed as a PWA.

## Unused or unfinished code

These exist in the project but are not used by the running app.

| Item | Where | Note |
| --- | --- | --- |
| `RepoMapEntry` type | `types/repo.types.ts` | Not used. |
| `repoMap.tree` | analyze response | Sent to the browser but not shown. |
| `truncatedFiles` | analyze response | Sent but the page does not show it. |

## Ideas for the future

- Move the cache to Redis so it is shared and lasts longer.
- Show the file map visually on the result page.
- Show a message when files were truncated.
- Add Gemini fallback to chat and translate.
- Let the user pick a branch or a sub-folder.
- Support private repos with a token.
