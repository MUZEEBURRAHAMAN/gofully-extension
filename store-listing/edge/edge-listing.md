# GoFully on Microsoft Edge Add-ons

The fields to paste into Partner Center, in the order the form asks for them.

## Before you start
1. Sign up at https://partner.microsoft.com/dashboard/microsoftedge (free). Use a Microsoft account; registration as an individual developer is enough.
2. Package to upload: **`gofully-v1.1.5-edge.zip`** (project root). It is the same 1.1.5 code that is in Chrome review, plus:
   - the "Rate GoFully" star and rating prompt are hidden on Edge, since there is no Edge listing to link to yet. After Edge publishes, put the listing URL in `EDGE_RATE_URL` in `src/utils/rate-nudge.ts`, and the next release links to it.
   - Edge Add-ons pages are treated as "can't capture this page", as Chrome Web Store pages already are.
   - the store name and short description in 25 languages (5 before).

## Packages
- Upload `gofully-v1.1.5-edge.zip`.

## Availability
- Visibility: **Public**
- Markets: **All markets**

## Properties
- Category: **Productivity**
- Privacy policy required: **Yes** → `https://gofully-extension.vercel.app/privacy`
- Website: `https://gofully-extension.vercel.app`
- Support contact: `https://gofully-extension.vercel.app/support`
- Mature content: **No**

## Store listings (English)
- **Description:** paste `store-listing/edge/description.txt` (9,715 of 10,000 characters). It is the Chrome description, shortened to fit and with the Chrome-only lines changed (`edge://extensions/shortcuts`, "the browser allows four default shortcuts").
- **Short description:** taken from the package (`appDesc`): "The screenshot studio that stays on your device: full page, redact, measure, OCR, markup and PDF. Free, no account."
- **Extension Store logo (300 × 300):** `store-listing/edge/store-logo-300.png`
- **Small promotional tile (440 × 280):** `store-listing/screenshots/promo-small.png`
- **Large promotional tile (1400 × 560):** `store-listing/screenshots/promo-marquee.png`
- **Screenshots (1280 × 800):** the five in `store-listing/screenshots/` (`01-all-modes.png` … `05-edit.png`), same order as on Chrome.
- **YouTube video:** leave empty for now.
- **Search terms** (max 7 terms, 30 characters each, 21 words in all):
  1. full page screenshot
  2. screen capture
  3. scrolling screenshot
  4. screenshot OCR
  5. annotate screenshot
  6. redact screenshot
  7. screenshot to PDF

Other languages: the name and short description already come from the package in 25 languages. Add a translated long description later only for languages that bring installs.

## Notes for certification
Paste this into "Notes for certification":

> GoFully is a screenshot tool that runs entirely on the device. No account and no server: it makes no network requests of its own (CSP: connect-src 'self' data: blob:).
> Text recognition uses Tesseract (Apache-2.0) as a WebAssembly file bundled in the package (`assets/tesseract-core.wasm`, loaded from the extension itself). No code is fetched from the network.
> Permissions: activeTab, tabs, scripting and `<all_urls>` let the capture modes run on the page you choose (full page scrolling capture, element capture, drawing on the page, redacting the page before capture); offscreen stitches long captures and runs text recognition; downloads saves your images and PDFs; storage keeps settings and local history.
> To test: open any website, click the GoFully icon, choose Full page. The capture opens in a card on the page with Copy, Save and Edit.

## After it is published
- Copy the Edge listing URL into `EDGE_RATE_URL` (`src/utils/rate-nudge.ts`) so the star and the rating prompt come back on Edge in the next release.
- Each new release goes to both stores: upload the same zip to Chrome and Edge (with the Edge fixes, the code is the same for both).
