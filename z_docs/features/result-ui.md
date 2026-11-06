# Result Page UI

What the user sees on the home page and after the analysis.

**Files:** `app/page.tsx`, `components/onboarding/OnboardingGuide.tsx`, `components/ui/*`

## Home page (before analysis)

- Header with logo, title and subtitle.
- Repo input box and **Analyze Codebase** button.
- Loading message while waiting.
- Four quick-try repo buttons.
- Hero text and three cards: Architecture, File Map, Onboarding.

## Error banner

Red box at the top. Shows the error message and has a close (✕) button.

## Result page (after analysis)

1. **Back button** — "Analyze another repo" returns to the input page.
2. **Guide card** (`OnboardingGuide`):
   - Repo name and "N files analyzed"
   - EN / বাংলা toggle ([translate.md](./translate.md))
   - Copy and Download buttons ([export.md](./export.md))
   - The analysis shown as formatted Markdown (headings, lists, code, tables)
   - Footer with the time it was generated
3. **Chat card** ([chat.md](./chat.md))
4. **Stats row** — four boxes: Total Files, Default Branch, LLM Provider, and a link to open the repo on GitHub.

## Other UI files

| File | Purpose |
| --- | --- |
| `components/ui/Logo.tsx` | App logo |
| `components/ui/Footer.tsx` | Page footer |
| `components/ui/RepoInput.tsx` | URL input ([url-input.md](./url-input.md)) |
| `app/layout.tsx` | Page title, icons, theme color, base HTML |
| `app/globals.css` | Global styles (Tailwind) |

## Design notes

- Mobile first. On small screens cards go edge to edge without borders.
- Buttons have keyboard focus rings.
- The "generated at" time is set after the page loads in the browser. This avoids a server/browser mismatch error.
- Markdown is shown with `react-markdown` and `remark-gfm` (tables work).
