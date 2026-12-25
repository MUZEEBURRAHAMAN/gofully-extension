# Chrome Web Store: GoFully 1.3.1, ready to paste

Follow the dashboard tabs top to bottom. Each block is one field.

## 1. Package tab
Upload: `gofully-extension.zip` (version 1.3.1; SHA-256 8b6119376df8a4b708d33fb5caf367d6d6cdc7ca052b384ecf967b1c5662755e).

The name and summary come from the package, not the dashboard:
- Name: GoFully - Full Page Screenshot, Screen Recorder & OCR
- Summary: Screenshots and screen recordings that stay on your device: full page, video editor, redact, measure, OCR and PDF. Free, no account.

## 2. Store listing tab

### Description
```
GoFully takes full page screenshots and records your screen, and everything stays on your device. Free, with no account, no watermark and no paid plan.

SCREENSHOTS
• Full page: the whole scrolling page in one image, with sticky headers handled
• Visible area, selected region or a single element
• Scrolling panels such as chats, feeds and sidebars
• Delayed capture (3, 5 or 10 seconds) for menus and tooltips
• Capture card: copy, save PNG, JPG, WebP or PDF, edit or pin

SCREEN RECORDER
• Record a tab, a window or your whole screen, with or without your camera
• Microphone with noise suppression, plus tab and system sound
• Countdown, pause, restart and crash-safe saving
• When you record a tab, draw on the page or blur part of it
• No time limit set by GoFully and no watermark

VIDEO STUDIO
• Trim, split and speed up clips
• Zoom in, including auto zoom that follows your clicks on tab recordings
• Add text, images and blur boxes, and place your camera
• 16:9, 9:16, 1:1 or 4:5, with backgrounds and fades
• Export MP4 or WebM

HIDE PRIVATE DETAILS
• Redact page covers emails, card numbers, phone numbers and API keys on the live page before you capture
• Auto-redact in the editor finds them in an image
• Blur, pixelate or black out anything else
Check the result before you share it. Names and addresses are not found automatically.

EDIT AND PRESENT
• Arrows, shapes, text, callouts, step numbers, highlight, spotlight and crop
• Beautify: backgrounds, window frames, 3D tilt, progressive blur, watermark and collage
• Step-by-step guides, exported as PDF or Markdown
• Draw on a live page before you capture it

READ AND MEASURE
• Copy text from images in English, Spanish, French, German, Portuguese and Chinese (Simplified)
• Read QR codes and barcodes
• Measure sizes, padding and gaps, and pick colors from any page
• Search your recent captures by the words inside them

GOOD FOR
Bug reports, design feedback, support replies, tutorials, product demos and saving web pages as PDF.

PRIVACY
Screenshots, recordings and recognized text are never uploaded. There is no account and no tracking. History and recordings stay in your browser.

SHORTCUTS
Alt+S opens GoFully. Ctrl+Shift+F captures the full page, Ctrl+Shift+V the visible area and Ctrl+Shift+A a selected area (Cmd on Mac). Change them at chrome://extensions/shortcuts.

Works in Chrome, Edge, Brave and Opera.

Guides: https://gofully.app/guides
Support: https://gofully.app/support
Privacy: https://gofully.app/privacy
Source code: https://github.com/MUZEEBURRAHAMAN/gofully-extension
```

### Category
Productivity (sub-category: Tools, or Workflow & Planning if Tools is not offered)

### Language
English

### Graphic assets
- Store icon: from the package (128 x 128)
- Screenshots, in this order: store-listing/screenshots/01-all-modes.png, 02-redact.png, 03-measure.png, 04-menus.png, 05-edit.png
- Small promo tile: store-listing/screenshots/promo-small.png
- Marquee promo tile: optional, leave empty
- Promo video: upload store-listing/video/gofully-launch.mp4 to YouTube, then paste its link here

### Additional fields
- Official URL: https://gofully.app
- Homepage URL: https://gofully.app
- Support URL: https://gofully.app/support
- Mature content: No

## 3. Privacy practices tab

### Single purpose description
```
GoFully captures and records the screen and makes the result ready to share: full-page and partial screenshots, screen and camera recording, on-device editing, text reading, redaction and export. Everything runs on the user's device.
```

### Permission justifications
activeTab:
```
Captures the tab the user is looking at, only after they start a capture from the popup or a keyboard shortcut.
```
tabs:
```
Finds the tab being recorded, reads the title and address of the captured tab to name files and history entries, and opens GoFully's own editor, review and guide pages in a new tab.
```
scripting:
```
Runs GoFully's own bundled scripts in the active tab when the user starts a capture, a page tool or a tab recording: scrolling for full-page capture, hiding repeated sticky headers, the on-page tools (region and element selection, Draw on Page, Redact page, Measure), and, during a tab recording, noting clicks and shortcuts for zooms. Typed characters and password fields are never recorded.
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
Keeps settings, capture history, guides and presets on the user's device. Nothing is synced or sent anywhere.
```
Host permission (all sites):
```
A screenshot tool has to work on whatever page the user is viewing. GoFully only touches a page after the user starts a capture or a page tool there, and never reads pages in the background.
```

### Remote code
No, I am not using remote code.

### Data usage
Collect nothing: leave every data type unchecked.
Tick all three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

### Privacy policy URL
https://gofully.app/privacy

## 4. Distribution tab
- Payments: Free of charge
- Visibility: Public
- Regions: All regions

## Before you press Submit for review
1. Package tab shows version 1.3.1 (the store showed 1.1.5 on 25 December 2026).
2. The screenshots match this version and show the screen recorder and Video Studio. Check them; the order above may be from 1.1.3.
3. Privacy policy and support links open, and the policy covers screen, camera and microphone recording.
4. No new permissions are declared in the manifest. Camera and microphone are asked for by the browser when a recording uses them.
