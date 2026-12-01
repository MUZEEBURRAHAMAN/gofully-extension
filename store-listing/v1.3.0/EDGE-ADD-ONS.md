# Microsoft Edge Add-ons: GoFully 1.3.0, ready to paste

Partner Center: https://partner.microsoft.com/dashboard/microsoftedge

**Which package:** if you have not submitted GoFully to Edge yet, skip `gofully-v1.1.5-edge.zip` and submit **`gofully-v1.3.0.zip`** as the first Edge version. It is the same package as on Chrome: the Edge fixes (no Chrome-store rating link on Edge, Edge store pages treated as uncapturable) are in it. If 1.1.5 is already in Edge review, submit 1.3.0 as an update once it is published.

## Packages
Upload `gofully-v1.3.0.zip`.

## Availability
- Visibility: Public
- Markets: All markets

## Properties
- Category: **Productivity**
- Privacy policy: `https://gofully-extension.vercel.app/privacy`
- Website: `https://gofully-extension.vercel.app`
- Support contact: `https://gofully-extension.vercel.app/support`
- Mature content: No

## Store listing (English)
- **Description:** paste `store-listing/v1.3.0/edge/description.txt` (9,360 of 10,000 characters; no Chrome-only wording).
- **Short description:** comes from the package (see the Chrome guide), in 25 languages.
- **Extension Store logo (300 × 300):** `store-listing/edge/store-logo-300.png`
- **Small promotional tile (440 × 280):** `store-listing/screenshots/promo-small.png`
- **Large promotional tile (1400 × 560):** `store-listing/screenshots/promo-marquee.png`
- **Screenshots (1280 × 800, up to 10):** in this order: `07-studio.png`, `06-record.png`, `01-all-modes.png`, `02-redact.png`, `03-measure.png`, `04-menus.png`, `05-edit.png` (all in `store-listing/screenshots/`).
- **YouTube video:** optional, same as Chrome.
- **Search terms** (max 7, 30 characters each, 21 words in all):
  1. full page screenshot
  2. screen recorder
  3. screen capture
  4. scrolling screenshot
  5. screenshot OCR
  6. video editor
  7. annotate screenshot

## Notes for certification
```
GoFully is a screenshot and screen recording tool that runs entirely on the device. No account and no server: it makes no network requests of its own (CSP: connect-src 'self' data: blob:).
Text recognition uses Tesseract (Apache-2.0) as a WebAssembly file bundled in the package (assets/tesseract-core.wasm, loaded from the extension itself). Fast video export uses the bundled mediabunny library (MPL-2.0) with the browser's WebCodecs. No code is fetched from the network.
Recording uses the browser's own share picker (getDisplayMedia) and camera/microphone prompts; recordings are stored in the extension's IndexedDB on the device and exported with the browser's downloads.
Permissions: activeTab, tabs, scripting and <all_urls> let the capture modes and page tools run on the page the user chooses, and, when the user records a browser tab, find that tab and note clicks and keyboard shortcuts there for the video editor (never typed characters). offscreen stitches long captures and runs text recognition; downloads saves images, PDFs and videos; storage keeps settings and local history.
To test: open any website, click the GoFully icon, choose Full page. To test recording: open the popup's Video tab, press Record, choose Screen, Start recording, share a tab, then Stop and edit opens the Video Studio.
```

## After it is published
- Put the Edge listing URL into `EDGE_RATE_URL` in `src/utils/rate-nudge.ts`, so the Rate star and the rating prompt work on Edge in the next release.
