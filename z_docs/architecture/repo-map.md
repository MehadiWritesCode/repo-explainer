# Repo Map (File Map)

A folder outline of the repo. It helps the AI understand the structure.

**File:** `lib/analysis/buildRepoMap.ts`

## Input and output

- Input: list of file paths, like `["app/page.tsx", "lib/cache.ts"]`
- Output:
  - `tree` — nested objects (folders and files)
  - `textOutline` — plain text version

## Steps

1. `buildRepoTree()` — turns flat paths into a nested tree.
2. `annotateFileCounts()` — adds the total file count to each folder.
3. `renderTreeAsText()` — writes the tree as indented text.

## Text format

```
app/ (5 files)
  api/ (3 files)
    analyze/ (1 files)
      route.ts
  page.tsx
package.json
```

- Folders come first, then files. Both are sorted by name.
- Each level is indented by 2 spaces.
- Folders show their file count.
- Depth is limited to **4 levels**. Deeper content is not written in the text.

## Where it is used

- The text outline is sent to the AI with the key files.
- The response includes both `tree` and `textOutline`.
- The result page does **not** show the file map visually right now. It is only used as AI input.

## Related type

`RepoMapNode` is defined in this file. A different type `RepoMapEntry` exists in `types/repo.types.ts` but is not used.
