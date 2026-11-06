# PWA (Install as an App)

Users can install the site on their phone or computer like an app.

**Files:** `public/manifest.json`, `public/icons/`, `public/favicon.svg`, `app/layout.tsx`

## Manifest

| Field | Value |
| --- | --- |
| Name | Explain This Codebase |
| Short name | ExplainCode |
| Start page | `/` |
| Display | standalone (no browser bar) |
| Background | `#f8fafc` |
| Theme color | `#1d4ed8` |

## Icons

- `icon-192.png`, `icon-512.png` — normal icons
- `icon-maskable-192.png`, `icon-maskable-512.png` — icons that work with round or shaped masks
- `apple-touch-icon.png` — iPhone home screen

## Layout settings

`app/layout.tsx` links the manifest and icons, sets the theme color, and enables Apple web-app mode.

## Not included

There is **no service worker**, so the app does not work offline. It can be installed, but it always needs internet.
