# Export (Copy and Download)

Users can save the analysis as Markdown.

**File:** `components/onboarding/OnboardingGuide.tsx`
No server call. Everything happens in the browser.

## Copy

- Button: **Copy** (shows a check mark and "Copied" for 2 seconds).
- Copies the current text (English or Bengali) to the clipboard.
- If the browser blocks clipboard access, it fails silently. Download still works.

## Download

- Button: **Download**.
- Creates a `.md` file in the browser and downloads it.
- File name: `owner-repo-analysis.md`
  Bengali version: `owner-repo-analysis-bn.md`
- The file starts with `# owner/repo` as the title.
- Special characters in names are replaced with `-` so the file name is safe.

## Heading cleanup

Before showing, copying or downloading, the text goes through `normalizeHeadings()`.

The AI sometimes writes a short title as a plain line instead of a real heading. This function finds those lines and turns them into `##` or `###` headings.

A line becomes a heading only if it:

- is not already a heading, list item or table row,
- does not end with `. , : ; ! ?`,
- is 45 characters or fewer and 6 words or fewer,
- has mostly capitalized words,
- is followed by a non-empty line.

If the previous line is blank (or a heading) it becomes `##`, otherwise `###`.
