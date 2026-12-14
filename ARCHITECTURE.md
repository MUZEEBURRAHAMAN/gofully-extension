# Architecture

GoFully is a Manifest V3 extension. Everything runs in the browser; no server is involved.
The same repository holds the website (Next.js, `app/` and `components/`), which is not part of the extension package.

## Parts

| Path | Role |
|---|---|
| `src/background/` | Service worker: commands, messages, capture engine, tile planning and stitching |
| `src/content/` | Scripts that run on web pages: pickers, overlays, result bar, live tools, recording tracker |
| `src/popup/`, `src/settings/`, `src/welcome/`, `src/help/`, `src/review/`, `src/guide/` | Extension pages |
| `src/editor/` | Screenshot editor and Beautify |
| `src/video/` | Recorder, Video Studio, composition and export; recordings are kept in IndexedDB |
| `src/offscreen/` | Offscreen document for work a service worker can't do |
| `src/export/` | PNG, PDF, clipboard, ZIP and guide export |
| `src/ui/ds/` | Design tokens, components and icons |

## Page access

`host_permissions` is `<all_urls>` so that capture works on whatever page the person is on.
Four content scripts load on every page (`page-analyzer`, `sticky-manager`, `lazy-loader`, `result-bar`).
On load they only register listeners and read the theme setting; page content is read once a capture starts.
The other page tools are injected when they are used. The approved permissions and files are listed in
`security/package-policy.json`, and `scripts/verify-package.mjs` fails a package that goes beyond it.

## Build

`npm run build:extension` writes `dist/` (load it unpacked). `npm run package:extension` makes the release zip and verifies it.
