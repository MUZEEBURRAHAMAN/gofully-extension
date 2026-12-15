import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-take-a-scrolling-screenshot-on-linux",
  metaTitle: "How to Take a Scrolling Screenshot on Linux (Chrome)",
  metaDescription: "Desktop screenshot tools on Linux capture only the screen. Here is how to capture a whole scrolling webpage as one image in Chrome or a Chromium browser, free.",
  title: "How to Take a Scrolling (Full Page) Screenshot on Linux in Chrome",
  eyebrow: "Capture tutorial",
  lede: "Linux desktops have good screenshot tools, but they photograph the screen, not the whole page. A browser extension can capture the page itself.",
  crumb: "Scrolling screenshot on Linux",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Linux screenshot tools capture the screen, so a long page is cut at the bottom of the window. In Chrome or another Chromium browser on Linux, add GoFully, open the page and press Ctrl+Shift+F. It scrolls the page, stitches it into one image and saves a PNG, JPG, WebP or PDF.",
  image: { src: "/landing/region-1.webp", alt: "The GoFully popup over a long article, with Full page at the top and Visible area, Selected area, Scrolling area, Element, Draw on page and Capture text below" },
  steps: [
    { title: "Use a Chromium browser", body: "Google Chrome, Chromium, Brave, Edge and Opera all run Chrome extensions on Linux." },
    { title: "Add GoFully", body: "Install it from the Chrome Web Store. There is no account." },
    { title: "Open the page", body: "Any page you can scroll, as long as you like." },
    { title: "Press Ctrl+Shift+F", body: "Or click the GoFully icon and choose Full page. A card counts the screens as GoFully stitches them." },
    { title: "Copy, save or edit", body: "Copy it, save PNG, JPG, WebP or PDF, or open the editor to add arrows and blur." },
  ],
  sections: [
    {
      title: "Good to know",
      cards: [
        { title: "Shortcuts can clash", body: "Some desktop environments use Ctrl+Shift combinations. If a shortcut does nothing, change it in the browser's extension shortcut settings." },
        { title: "Wayland and X11 do not matter here", body: "GoFully captures the page from inside the browser, not the screen, so the display server does not affect a full page capture." },
        { title: "Private and offline", body: "The capture is made and stitched on your device with nothing uploaded." },
      ],
    },
  ],
  faq: [
    ["Can Linux take a scrolling screenshot?", "Desktop tools capture only what is on screen. A Chrome extension such as GoFully can capture a whole page from inside the browser."],
    ["What is the shortcut on Linux?", "With GoFully installed, Ctrl+Shift+F. You can change it in the extension shortcut settings."],
    ["Does it work on Wayland?", "Yes for page captures, because they do not depend on the display server."],
    ["Does it work in Firefox?", "No. GoFully is built for Chrome and Chromium browsers."],
    ["Is it free?", "Yes, with no account and no watermark."],
  ],
  next: [
    { label: "Scrolling screenshot on Windows", href: "/guides/how-to-take-a-scrolling-screenshot-on-windows" },
    { label: "Scrolling screenshot on Mac", href: "/guides/how-to-take-a-scrolling-screenshot-on-mac" },
    { label: "GoFully in Edge, Brave and Opera", href: "/guides/how-to-use-gofully-in-edge-brave-and-opera" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
