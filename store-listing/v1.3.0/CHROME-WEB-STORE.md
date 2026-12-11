# Chrome Web Store: GoFully 1.3.0 (screen recording), ready to paste

Follow the dashboard tabs top to bottom. Each block is one field.

## 0. Before you start
- **Only one submission can be in review at a time.** If 1.1.5 is still "Pending review", either wait for its result or open the item and choose *Cancel review*, then submit 1.3.0. 1.3.0 contains every 1.1.5 fix (canvg, html2canvas and DOMPurify left out of the package, the OCR engine as a separate WebAssembly file), so nothing is lost by replacing it.
- 1.3.0 asks for **no new permissions**. Screen, camera and microphone access are asked by the browser itself each time you record, not by the extension's manifest.

## 1. Package tab
Upload: **`gofully-v1.3.0.zip`** (project root, 19.1 MB, version 1.3.0,
SHA-256 `d7b9050e55e80e4761a34d692ef74dfb399d9d4849b7af2e1087ba3ca8bc8161`).

The name and summary come from the package, in 25 languages:
- Name: **GoFully - Full Page Screenshot, Screen Recorder & OCR**
- Summary: **Screenshots and screen recordings that stay on your device: full page, video editor, redact, measure, OCR and PDF. Free, no account.**

## 2. Store listing tab

### Description
Paste the whole of **`store-listing/v1.3.0/description.txt`** (15,953 of 16,000 characters).

### Category and language
- Category: unchanged
- Language: English

### Graphic assets
- Store icon: unchanged (128 × 128 from the package)
- Screenshots (1280 × 800; the store shows at most 5): upload the five in `store-listing/v1.3.0/screenshots/`, in their numbered order:
  1. `1-00-gofully.png`: GoFully, screenshots and screen recording side by side
  2. `2-01-all-modes.png`: screenshots, every way to capture
  3. `3-05-edit.png`: screenshots, mark up, blur, OCR and Beautify
  4. `4-06-record.png`: video, start a recording
  5. `5-07-studio.png`: video, the Video Studio
- Small promo tile (440 × 280): `store-listing/screenshots/promo-small.png`
- Marquee promo tile (1400 × 560): `store-listing/screenshots/promo-marquee.png`
- Promo video (optional): upload `store-listing/video/gofully-launch-v2.mp4` to YouTube and paste its link.

### Additional fields
- Official URL / Homepage: `https://gofully-extension.vercel.app`
- Support URL: `https://gofully-extension.vercel.app/support`

## 3. Privacy practices tab

### Single purpose description
```
GoFully captures and records what is on the user's screen and makes it ready to share: full-page and partial screenshots, screen and camera recording with a video editor, on-device text reading, redaction, annotation and export. Everything runs on the user's device.
```

### Permission justifications
activeTab:
```
Captures the tab the user is looking at, only after they start a capture from the popup or a keyboard shortcut.
```
tabs:
```
Reads the title and address of the captured tab to name files and history entries, and opens GoFully's own editor, review, guide, recorder and Video Studio pages. When the user records a browser tab, it lists the open tabs once to find which tab the user chose to share.
```
scripting:
```
Runs GoFully's own bundled scripts in a tab when the user starts a capture, a page tool or a tab recording: scrolling for full-page capture, hiding repeated sticky headers, the on-page tools (region and element selection, Draw on Page, Redact page, Measure), and while recording a tab, a script in that tab that notes clicks, the pointer path and keyboard shortcuts for the video editor (never typed characters, nothing in password fields). To find which tab the user shared, it briefly sets an identifier in each open tab when a tab recording starts; it reads nothing from those pages.
```
offscreen:
```
Uses a hidden extension page to stitch screenshots into one image and to read text and QR codes in the image on the device.
```
downloads:
```
Saves the PNG, JPG, WebP, PDF, Markdown, MP4 or WebM file the user chooses to save.
```
storage:
```
Keeps settings, capture history, guides, presets, saved page marks and video styles on the user's device. Recordings are kept in the extension's own browser storage on the device. Nothing is synced or sent anywhere.
```
Host permission (all sites):
```
A screenshot and screen recording tool has to work on whatever page the user is viewing or recording. GoFully only touches a page after the user starts a capture, a page tool or a tab recording there, and never reads pages in the background.
```

### Remote code
No, I am not using remote code.

### Data usage
Collect nothing: leave every data type unchecked. Recordings, clicks noted during a tab recording and every capture stay on the device and are never sent to the developer or anyone else.

Tick all three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

### Privacy policy URL
`https://gofully-extension.vercel.app/privacy` (updated to version 2.6 with a section on recordings; deploy the website first so the live page shows it).

## 4. Distribution tab
- Payments: Free of charge
- Visibility: Public
- Regions: All regions

## Before you press Submit for review
1. The website is deployed, and the privacy page shows "Version 2.6" and the "Screen, camera and microphone recordings" section.
2. The package tab shows version 1.3.0.
3. Five screenshots, the small tile and the marquee are uploaded in the order above.
4. The permission list matches 1.1.5 (no new permissions); the tabs and scripting justifications are the new text above.
