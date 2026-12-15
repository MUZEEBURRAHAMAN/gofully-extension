import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { GuideBrowser } from "@/components/site/guide-browser";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHeader, CtaBand } from "@/components/site/content";
import { serializeJsonLd } from "@/components/json-ld";

export const metadata: Metadata = {
  title: "Screenshot & Screen Recording Guides",
  description:
    "Step-by-step guides on full-page screenshots and screen recording in Chrome: product demos with auto zoom, on-device OCR, and privacy redaction.",
  alternates: { canonical: "https://gofully.app/guides" },
  openGraph: { images: ["/og-image.png"],
    title: "Screenshot & Screen Recording Guides — GoFully",
    description:
      "Step-by-step tutorials on capturing entire webpages, recording your screen, blurring sensitive information, and extracting text from images locally.",
    url: "https://gofully.app/guides",
    siteName: "GoFully",
  },
};

interface GuideItem {
  slug: string;
  title: string;
  subtitle: string;
  tag: string;
  readTime: string;
  date: string;
  comingSoon?: boolean;
}

const GUIDES: GuideItem[] = [
  {
    slug: "how-to-screenshot-a-scrolling-panel-inside-a-page",
    title: "How to Screenshot a Scrolling Panel Inside a Page (Chat, Feed or Sidebar)",
    subtitle:
      "Scrolling area stitches a panel that scrolls on its own into one tall image.",
    tag: "Capture Tutorial",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-add-speech-bubble-callouts-to-a-screenshot",
    title: "How to Add Speech Bubble Callouts to a Screenshot in Chrome",
    subtitle:
      "Editable bubbles that point at the exact spot.",
    tag: "Visual Annotation",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-add-a-window-frame-and-border-to-a-screenshot",
    title: "How to Add a Window Frame, Border and Rounded Corners to a Screenshot",
    subtitle:
      "Padding, corner radius, shadow, frame and border in Beautify.",
    tag: "Design & Workflow",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-highlight-text-on-a-webpage-and-capture-it",
    title: "How to Highlight Text on a Webpage and Capture It With the Highlight",
    subtitle:
      "Select words, paint a marker over them and capture the page with your marks.",
    tag: "Visual Annotation",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-add-sticky-notes-to-a-web-page",
    title: "How to Add Sticky Notes to a Web Page (and Capture Them in a Screenshot)",
    subtitle:
      "Leave notes right on a live page and send the result.",
    tag: "Visual Annotation",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-screenshot-a-social-media-post-cleanly",
    title: "How to Screenshot a Social Media Post Cleanly, Without Sidebars or Menus",
    subtitle:
      "Element capture crops exactly to the post.",
    tag: "Capture Tutorial",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-make-screenshots-for-a-slide-deck",
    title: "How to Make Clean, Consistent Screenshots for a Slide Deck",
    subtitle:
      "Capture, crop to 16:9, hide private data and reuse one Beautify preset.",
    tag: "Design & Workflow",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-take-a-scrolling-screenshot-on-linux",
    title: "How to Take a Scrolling (Full Page) Screenshot on Linux in Chrome",
    subtitle:
      "Desktop tools capture the screen. Capture the whole page from inside the browser.",
    tag: "Capture Tutorial",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-screenshot-a-page-behind-a-login",
    title: "How to Screenshot a Page Behind a Login (Dashboards, Admin Panels and Intranets)",
    subtitle:
      "Online tools cannot sign in as you. An extension captures what your browser shows.",
    tag: "Capture Tutorial",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "which-to-record-a-tab-a-window-or-the-whole-screen",
    title: "Record a Tab, a Window or the Whole Screen? How to Choose in Chrome",
    subtitle:
      "What each option captures, and which gets click effects and Auto zoom.",
    tag: "Screen Recording",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-pause-restart-and-count-down-a-screen-recording",
    title: "How to Pause, Restart and Count Down a Screen Recording in Chrome",
    subtitle:
      "Countdown, pause, restart and discard from slim controls.",
    tag: "Screen Recording",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-export-a-step-by-step-guide-as-markdown",
    title: "How to Export a Step-by-Step Guide as Markdown (guide.md and One Image per Step)",
    subtitle:
      "A ZIP with guide.md and one JPG per step, ready for a repo or wiki.",
    tag: "Workflow & Docs",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-change-the-language-in-gofully",
    title: "How to Change the Language in GoFully (Interface Language and OCR Language)",
    subtitle:
      "Interface in five languages; text recognition in six.",
    tag: "Settings",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-write-alt-text-for-screenshots",
    title: "How to Write Good Alt Text for Screenshots (With Examples)",
    subtitle:
      "Describe what matters, keep it short, and repeat key text.",
    tag: "Accessibility",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-make-a-3d-mockup-from-a-screenshot",
    title: "How to Make a 3D Mockup From a Screenshot in Chrome (Tilt, Rotate and Presets)",
    subtitle:
      "Tilt a screenshot in perspective with six presets and a background.",
    tag: "Design & Workflow",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-add-a-watermark-to-a-screenshot",
    title: "How to Add a Watermark to a Screenshot (Your Handle, Site or Brand)",
    subtitle:
      "Set the size, opacity, color and position of your own credit line.",
    tag: "Design & Workflow",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-combine-screenshots-into-one-image",
    title: "How to Combine Multiple Screenshots Into One Image (Side by Side or Stacked)",
    subtitle:
      "A collage for before and after, mobile and desktop, or a short sequence.",
    tag: "Design & Workflow",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-hide-private-info-on-a-webpage-before-a-screenshot",
    title: "How to Hide Private Info on a Webpage Before You Take a Screenshot",
    subtitle:
      "Redact page covers emails, cards, phones and keys on the live page, even for full-page captures.",
    tag: "Privacy & Security",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-use-gofully-in-edge-brave-and-opera",
    title: "How to Use GoFully in Microsoft Edge, Brave and Opera",
    subtitle:
      "It runs in Chromium browsers. How to install it in each.",
    tag: "Install",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "does-gofully-work-offline",
    title: "Does GoFully Work Offline? What Runs on Your Device and What Does Not",
    subtitle:
      "Capture, OCR, redaction, recording and export all run locally.",
    tag: "Privacy & Security",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-clear-your-screenshot-history-and-recordings",
    title: "How to Clear Your Screenshot History and Recordings (and What GoFully Stores)",
    subtitle:
      "What is stored, where, and how to delete it.",
    tag: "Privacy & Security",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-save-and-share-beautify-presets",
    title: "How to Save and Share Beautify Presets So Every Screenshot Matches",
    subtitle:
      "Export a .gofullypreset file and import it on a teammate's GoFully.",
    tag: "Design & Workflow",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-copy-a-screenshot-to-the-clipboard-in-chrome",
    title: "How to Copy a Screenshot to the Clipboard in Chrome (and Paste It Anywhere)",
    subtitle:
      "Copy straight to the clipboard and paste into Slack, email, Jira, Figma or Notion.",
    tag: "Capture Tutorial",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-annotate-a-screenshot-in-chrome",
    title: "How to Annotate a Screenshot in Chrome (Arrows, Callouts, Numbered Steps and Blur)",
    subtitle:
      "Arrows, numbered steps, callouts, spotlight and blur in a free editor.",
    tag: "Visual Annotation",
    readTime: "5 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-crop-a-screenshot-to-an-exact-aspect-ratio",
    title: "How to Crop a Screenshot to an Exact Aspect Ratio (1:1, 16:9, 9:16 and More)",
    subtitle:
      "Preset ratios, arrow-key nudging, and annotations that stay editable.",
    tag: "Design & Workflow",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "png-vs-jpg-vs-webp-for-screenshots",
    title: "PNG vs JPG vs WebP for Screenshots: Which Format Should You Save?",
    subtitle:
      "When to use each format, and when a PDF is the better choice.",
    tag: "Export Tutorial",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-take-a-high-resolution-screenshot-of-a-webpage",
    title: "How to Take a High-Resolution (4K) Screenshot of a Webpage in Chrome",
    subtitle:
      "Zoom, window width and export settings for a sharp result.",
    tag: "Capture Tutorial",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-recover-a-screen-recording-after-chrome-crashes",
    title: "How to Recover a Screen Recording After Chrome Crashes or the Window Closes",
    subtitle:
      "Saved every second on your device, with a recovery offer next time.",
    tag: "Screen Recording",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-fix-a-full-page-screenshot-that-is-cut-off-or-blank",
    title: "Full Page Screenshot Cut Off, Blank or Repeating a Header? Here Is How to Fix It",
    subtitle:
      "Fix repeated headers, blank images and missing sections in a long-page capture.",
    tag: "Troubleshooting",
    readTime: "5 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-blur-sensitive-info-in-a-screen-recording",
    title: "How to Blur Sensitive Info in a Screen Recording (Before and After You Record)",
    subtitle:
      "Blur on page while recording, then blur boxes that stay put when the video zooms.",
    tag: "Privacy & Security",
    readTime: "5 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-make-a-screen-recording-for-social-media",
    title: "How to Make a Screen Recording for Social Media (Vertical, Square and 4:5)",
    subtitle:
      "Change the shape, add a background and zoom in so it fills the feed.",
    tag: "Screen Recording",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-add-text-and-a-logo-to-a-screen-recording",
    title: "How to Add Text, a Logo and Callouts to a Screen Recording",
    subtitle:
      "Titles, labels and your logo, each on its own timeline lane.",
    tag: "Screen Recording",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-search-for-text-inside-old-screenshots",
    title: "How to Search for Text Inside Old Screenshots (Find It by the Words in It)",
    subtitle:
      "History of your last 50 captures, searched by the text inside, on your device.",
    tag: "OCR & Productivity",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-pin-a-screenshot-on-top-of-a-web-page",
    title: "How to Pin a Screenshot on Top of a Web Page as a Floating Reference",
    subtitle:
      "Drag, resize and fade a capture over the page while you work.",
    tag: "Design & Workflow",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-take-a-scrolling-screenshot-on-windows",
    title: "How to Take a Scrolling Screenshot on Windows 10 and 11 (Whole Page, One Image)",
    subtitle:
      "Print Screen and the Snipping Tool stop at the screen edge. Capture the whole page in Chrome.",
    tag: "Capture Tutorial",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-trim-and-edit-a-screen-recording",
    title: "How to Trim and Edit a Screen Recording (Cut Mistakes, Speed Up, Export)",
    subtitle:
      "Trim, split, speed up, blur and export a recording in the free Video Studio.",
    tag: "Screen Recording",
    readTime: "5 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-show-keyboard-shortcuts-and-clicks-in-a-screen-recording",
    title: "How to Show Keyboard Shortcuts and Clicks in a Screen Recording",
    subtitle:
      "Click ripples, a cursor highlight and shortcut captions. Typed characters are never recorded.",
    tag: "Screen Recording",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-export-a-screen-recording-as-mp4",
    title: "How to Export a Screen Recording as an MP4 (or WebM) in Chrome",
    subtitle:
      "Choose the format, size and frame rate, see a size estimate, and export on your device.",
    tag: "Screen Recording",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "are-screenshot-chrome-extensions-safe",
    title: "Are Screenshot and Screen Recorder Chrome Extensions Safe? What the Permissions Mean",
    subtitle:
      "How to judge any extension, and what GoFully asks for and why.",
    tag: "Privacy & Security",
    readTime: "6 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-write-a-bug-report-with-screenshots",
    title: "How to Write a Bug Report With Screenshots and Annotations (a Template Developers Like)",
    subtitle:
      "Title, steps, expected and actual results, plus a marked-up screenshot with private data hidden.",
    tag: "Use Case",
    readTime: "5 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-take-a-full-page-screenshot-on-a-chromebook",
    title: "How to Take a Full Page (Scrolling) Screenshot on a Chromebook",
    subtitle:
      "ChromeOS screenshots stop at the screen edge. Capture the whole page with one shortcut.",
    tag: "Capture Tutorial",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-record-your-screen-and-webcam-together",
    title: "How to Record Your Screen and Webcam Together in Chrome (Free)",
    subtitle:
      "Record screen and camera as separate tracks, then place yourself as a bubble, circle or split.",
    tag: "Screen Recording",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-measure-spacing-fonts-and-colors-on-any-website",
    title: "How to Measure Spacing, Fonts and Colors on Any Website (Without DevTools)",
    subtitle:
      "Hover for sizes, click two elements for the gap, drag a ruler, and save the specs.",
    tag: "Design & Workflow",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-pick-a-color-from-a-webpage",
    title: "How to Pick a Color From Any Webpage and Copy the Hex Code",
    subtitle:
      "Point at a color on a page or image and copy it as hex in one click.",
    tag: "Design & Workflow",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-scan-a-qr-code-from-a-screenshot",
    title: "How to Scan a QR Code From a Screenshot or Image (No Phone Needed)",
    subtitle:
      "GoFully reads QR codes and barcodes in a capture on your device.",
    tag: "OCR & Productivity",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-screenshot-a-hover-menu-or-dropdown",
    title: "How to Screenshot a Hover Menu, Tooltip or Dropdown That Disappears",
    subtitle:
      "Set a 3, 5 or 10 second delay, open the menu, and GoFully takes the shot.",
    tag: "Capture Tutorial",
    readTime: "3 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-take-a-scrolling-screenshot-on-mac",
    title: "How to Take a Scrolling Screenshot on Mac (the Whole Page in One Image)",
    subtitle:
      "macOS can't scroll-capture a page. Capture a whole long webpage as one image in Chrome, free.",
    tag: "Capture Tutorial",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-screenshot-a-long-chat",
    title: "How to Screenshot a Long Chat (ChatGPT, Slack, WhatsApp Web) as One Image",
    subtitle:
      "Capture a whole conversation from a scrolling chat panel, with private details hidden first.",
    tag: "Capture Tutorial",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "free-screen-recorder-for-chrome-no-watermark",
    title: "Free Screen Recorder for Chrome With No Watermark and No Time Limit",
    subtitle:
      "Record a tab, window or screen with camera and mic. No account, nothing uploaded.",
    tag: "Screen Recording",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-record-a-chrome-tab-with-audio",
    title: "How to Record a Chrome Tab With Audio (Tab Sound, Microphone or Both)",
    subtitle:
      "Set up tab sound and your microphone, and what Chrome can and cannot share.",
    tag: "Screen Recording",
    readTime: "4 min read",
    date: "December 2026",
  },
  {
    slug: "best-free-screen-recorders-for-chrome",
    title: "Best Free Screen Recorders for Chrome in 2026 (Limits, Watermarks, Accounts)",
    subtitle:
      "GoFully, Loom and Screencastify compared on free-plan limits, accounts and where videos live.",
    tag: "Comparison",
    readTime: "5 min read",
    date: "December 2026",
  },
  {
    slug: "how-to-record-your-screen-in-chrome",
    title: "How to Record Your Screen in Chrome (With Your Camera and Sound)",
    subtitle:
      "Record a tab, a window or your whole screen with your camera and mic, then edit and export an MP4. Free, no watermark.",
    tag: "Screen Recording",
    readTime: "5 min read",
    date: "New in v1.3",
  },
  {
    slug: "how-to-make-a-product-demo-video",
    title: "How to Make a Product Demo Video with Auto Zoom",
    subtitle:
      "Turn a tab recording into a polished demo: zooms on your clicks, ripples, captions, text and blur, exported on your device.",
    tag: "Screen Recording",
    readTime: "6 min read",
    date: "New in v1.3",
  },
  {
    slug: "how-to-draw-on-a-live-website",
    title: "How to Draw on Any Live Website and Capture It with Your Marks",
    subtitle:
      "Use GoFully's Draw on Page to sketch arrows, highlight text and add sticky notes right on a live website, then capture the visible area or the full page with your marks in place.",
    tag: "Visual Annotation",
    readTime: "4 min read",
    date: "New in v1.1.3",
  },
  {
    slug: "how-to-capture-a-single-element",
    title: "How to Capture a Single Element on a Webpage (Card, Table or Chat Message)",
    subtitle:
      "Capture just one card, table, chart or chat message in Chrome. GoFully's Capture Element outlines whatever is under your pointer and crops to it exactly.",
    tag: "Capture Tutorial",
    readTime: "3 min read",
    date: "New in v1.1.3",
  },
  {
    slug: "how-to-auto-redact-sensitive-info",
    title: "How to Auto-Redact Emails, Card Numbers and API Keys in Screenshots",
    subtitle:
      "GoFully's Auto-redact reads your screenshot on your device and covers emails, card numbers, phone numbers, ID numbers, IP addresses and API keys with black boxes you review before export.",
    tag: "Privacy & Security",
    readTime: "4 min read",
    date: "New in v1.1.3",
  },
  {
    slug: "how-to-make-a-step-by-step-guide-from-screenshots",
    title: "How to Build a Step-by-Step Guide from Screenshots (PDF or Markdown)",
    subtitle:
      "Turn several GoFully captures into one how-to document. Add captions, reorder steps and export a PDF or a Markdown ZIP, all on your device.",
    tag: "Workflow & Docs",
    readTime: "4 min read",
    date: "New in v1.1.3",
  },
  {
    slug: "screenshot-tool-for-developers-and-qa",
    title: "The Screenshot Workflow Built for Developers & QA",
    subtitle:
      "Why full-page capture, redaction, OCR, and PDF export matter for bug reports and QA tickets — and how to use them in one workflow.",
    tag: "Use Case",
    readTime: "5 min read",
    date: "Updated September 2026",
  },
  {
    slug: "best-full-page-screenshot-extensions",
    title: "Best Full Page Screenshot Extensions for Chrome (2026)",
    subtitle:
      "A fact-checked comparison of GoFully, GoFullPage, Awesome Screenshot, FireShot, and Nimbus — by capture modes, OCR, and pricing.",
    tag: "Comparison",
    readTime: "6 min read",
    date: "Updated September 2026",
  },
  {
    slug: "how-to-take-full-page-screenshot-chrome",
    title: "How to Take a Full Page Screenshot in Chrome Without Cutting Off Content",
    subtitle:
      "Learn the 3 ways to capture an entire scrolling webpage in Google Chrome — including DevTools commands and the 1-click extension method.",
    tag: "Capture Tutorial",
    readTime: "5 min read",
    date: "Updated September 2026",
  },
  {
    slug: "how-to-blur-sensitive-info-in-screenshots",
    title: "How to Blur or Redact Sensitive Information in Screenshots (Mac & Windows)",
    subtitle:
      "A complete guide to masking passwords, API tokens, and customer PII before sharing bug reports or documentation.",
    tag: "Privacy & Security",
    readTime: "4 min read",
    date: "Updated September 2026",
  },
  {
    slug: "how-to-extract-unselectable-text",
    title: "How to Extract and Copy Unselectable Text from Any Webpage or Image",
    subtitle:
      "Extract text from infographics, charts, YouTube frames, or locked websites in seconds using on-device WebAssembly OCR.",
    tag: "OCR & Productivity",
    readTime: "4 min read",
    date: "Updated September 2026",
  },
  {
    slug: "how-to-save-webpage-as-pdf",
    title: "How to Save a Full Webpage as PDF in Chrome (Without Cutting Off Content)",
    subtitle:
      "Learn 3 ways to save an entire scrolling webpage as a clean, paginated PDF — print dialog, DevTools, and the 1-click extension method compared.",
    tag: "Export Tutorial",
    readTime: "5 min read",
    date: "Updated September 2026",
  },
  {
    slug: "how-to-beautify-screenshots",
    title: "How to Beautify Screenshots for Social Media & Presentations (Free)",
    subtitle:
      "Turn raw browser screenshots into polished images with custom backgrounds, browser frames, padding, and shadows — no Photoshop or paid tools needed.",
    tag: "Design & Workflow",
    readTime: "4 min read",
    date: "Updated September 2026",
  },
  {
    slug: "privacy-first-screenshot-tools",
    title: "Privacy-First Screenshot Tools: Why Offline Capture Matters in 2026",
    subtitle:
      "Most screenshot extensions upload your images to external servers. Learn why offline-first tools protect your data — and which ones actually stay local.",
    tag: "Privacy & Security",
    readTime: "6 min read",
    date: "Updated September 2026",
  },
  {
    slug: "how-to-extract-text-in-multiple-languages-ocr",
    title: "How to Extract Text in Multiple Languages with On-Device OCR",
    subtitle:
      "Capture and extract Spanish, French, German, Portuguese, and Chinese text from images and locked web apps — 100% locally.",
    tag: "OCR & i18n",
    readTime: "4 min read",
    date: "Available in v1.1.2",
  },
  {
    slug: "custom-keyboard-shortcuts-for-screen-capture",
    title: "How to Set Custom Keyboard Shortcuts for Fast Screen Capture",
    subtitle:
      "Trigger full page scrolling capture, visible area snapshots, or selected region OCR with custom keybindings.",
    tag: "Workflow & Speed",
    readTime: "4 min read",
    date: "Available in v1.1.2",
  },
  {
    slug: "how-to-use-highlighter-tool-in-screenshots",
    title: "How to Use the Highlighter Tool in Screenshots Without Obscuring Text",
    subtitle:
      "Emphasize key UI metrics and paragraphs with CleanShot-grade multiply blending and level horizontal snapping.",
    tag: "Visual Annotation",
    readTime: "4 min read",
    date: "Available in v1.1.2",
  },
];

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": "https://gofully.app/guides#collection",
  url: "https://gofully.app/guides",
  name: "Browser Capture & Screenshot Guides",
  description: "Tutorials on full page screenshots, local OCR, and privacy redaction.",
  isPartOf: { "@id": "https://gofully.app/#website" },
  dateModified: "2026-09-11",
  mainEntity: {
    "@type": "ItemList",
    itemListElement: GUIDES.map((g, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `https://gofully.app/guides/${g.slug}`,
      name: g.title,
    })),
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="gf-industry min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(webPageJsonLd) }}
      />
      <SiteNav />

      <main id="main">

      <div className="gf-crumbs">
        <Breadcrumbs items={[{ label: "Guides" }]} />
      </div>

      {/* Hero */}
      <PageHeader
        eyebrow="Documentation & Tutorials"
        title="Screenshot & Screen Recording Guides"
        lede="Practical tutorials on full page captures, recording your screen, product demos with auto zoom, visual annotation, on-device OCR and privacy best practices."
      />

      <div className="gf-sec-plain">
        <GuideBrowser guides={GUIDES} />
      </div>

      {/* CTA */}
      </main>

      <CtaBand from="guides"
        title="Ready to streamline your screen captures?"
        sub="100% free, 100% on-device, and zero accounts. Capture full pages, extract text, and redact in seconds."
      />

      <SiteFooterIndustry activeHref="/guides" />
    </div>
  );
}
