# File Filtering and Priority Files

Repos can have thousands of files. This feature removes the useless ones and picks the important ones.

**File:** `lib/github/filterFiles.ts`

## 1. Filter the tree — `filterRepoTree()`

Keeps only **files** (not folders) that pass all checks below.

### Ignored folders

`node_modules`, `.git`, `.next`, `dist`, `build`, `vendor`, `__pycache__`, `.venv`, `venv`, `coverage`

If any part of the path matches, the file is removed.

### Ignored file types

- Lock files: `*.lock`, `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`
- Images and fonts: png, jpg, jpeg, gif, svg, ico, webp, woff, woff2, ttf, eot
- Media: mp4, mp3, wav, avi, mov
- Minified files: `*.min.js`, `*.min.css`

### Size limit

Files bigger than **50 KB** are removed.

The number of files left is shown to the user as "Total Files".

## 2. Pick priority files — `pickPriorityFiles()`

Only these files are actually **downloaded and sent to the AI**:

| Pattern | Example |
| --- | --- |
| README | `README.md` |
| Package / project config | `package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml` |
| Framework config | `next.config.js/ts/mjs`, `tsconfig.json` |
| Entry points | `main.py/go/rs/ts/js`, `src/main.*`, `index.ts/js` |
| App pages | `app/page.tsx`, `src/index.tsx`, `src/app.js` and similar |

Matching is on the **exact path from the repo root**, so a `package.json` inside a sub-folder is not picked.

## 3. Format for the AI — `formatPriorityFiles()`

**File:** `lib/llm/formatFiles.ts`

- Each file is shown as a heading plus a code block.
- Each file is cut to **3000 characters**. Cut files get `... (truncated)`.
- The cut file paths are returned as `truncatedFiles`.
- If no priority file is found, the text is `(No priority files found)`.
