// Guide card covers: real screenshots of the extension, shared by the guides index and Related guides.

/** Real product screenshots from the extension, one per guide. */
export const COVERS: Record<string, string> = {
  "how-to-draw-on-a-live-website": "draw-1",
  "how-to-capture-a-single-element": "element-1",
  "how-to-auto-redact-sensitive-info": "redact-1",
  "how-to-make-a-step-by-step-guide-from-screenshots": "full-page-4",
  "screenshot-tool-for-developers-and-qa": "region-1",
  "best-full-page-screenshot-extensions": "full-page-1",
  "how-to-take-full-page-screenshot-chrome": "full-page-3",
  "how-to-blur-sensitive-info-in-screenshots": "redact-2",
  "how-to-extract-unselectable-text": "text-3",
  "how-to-save-webpage-as-pdf": "full-page-2",
  "how-to-beautify-screenshots": "beautify-1",
  "privacy-first-screenshot-tools": "redact-3",
  "how-to-extract-text-in-multiple-languages-ocr": "text-2",
  "custom-keyboard-shortcuts-for-screen-capture": "region-3",
  "how-to-use-highlighter-tool-in-screenshots": "draw-2",
  "how-to-record-your-screen-in-chrome": "record-2",
  "how-to-make-a-product-demo-video": "record-5",
  "how-to-fix-a-full-page-screenshot-that-is-cut-off-or-blank": "full-page-3",
  "how-to-blur-sensitive-info-in-a-screen-recording": "record-3",
  "how-to-make-a-screen-recording-for-social-media": "record-3",
  "how-to-add-text-and-a-logo-to-a-screen-recording": "record-3",
  "how-to-search-for-text-inside-old-screenshots": "text-2",
  "how-to-pin-a-screenshot-on-top-of-a-web-page": "region-1",
  "how-to-take-a-scrolling-screenshot-on-windows": "region-1",
  "how-to-trim-and-edit-a-screen-recording": "record-3",
  "how-to-show-keyboard-shortcuts-and-clicks-in-a-screen-recording": "record-5",
  "how-to-export-a-screen-recording-as-mp4": "record-4",
  "are-screenshot-chrome-extensions-safe": "redact-3",
  "how-to-write-a-bug-report-with-screenshots": "region-1",
  "how-to-take-a-full-page-screenshot-on-a-chromebook": "full-page-3",
  "how-to-record-your-screen-and-webcam-together": "record-2",
  "how-to-measure-spacing-fonts-and-colors-on-any-website": "measure-3",
  "how-to-pick-a-color-from-a-webpage": "measure-4",
  "how-to-scan-a-qr-code-from-a-screenshot": "text-3",
  "how-to-screenshot-a-hover-menu-or-dropdown": "delay-3",
  "how-to-take-a-scrolling-screenshot-on-mac": "element-1",
  "how-to-screenshot-a-long-chat": "element-1",
  "free-screen-recorder-for-chrome-no-watermark": "record-2",
  "how-to-record-a-chrome-tab-with-audio": "record-2",
  "best-free-screen-recorders-for-chrome": "record-3",
};

/** The cover for a guide. Every guide gets one; a new guide without an entry falls back to the full-page shot. */
export const coverFor = (slug: string) => `/landing/${COVERS[slug] ?? "full-page-3"}.webp`;

