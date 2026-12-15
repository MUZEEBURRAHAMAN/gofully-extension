import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-use-gofully-in-edge-brave-and-opera",
  metaTitle: "Does GoFully Work in Edge, Brave and Opera? How to Install It",
  metaDescription: "GoFully is a Chrome extension that also runs in Microsoft Edge, Brave and Opera. How to install it from the Chrome Web Store in each Chromium browser.",
  title: "How to Use GoFully in Microsoft Edge, Brave and Opera",
  eyebrow: "Install",
  lede: "GoFully is built for Chrome, and browsers built on the same engine can run it too.",
  crumb: "GoFully in Edge, Brave and Opera",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Yes. GoFully works in Google Chrome and Chromium browsers including Microsoft Edge, Brave and Opera. Open its Chrome Web Store page in that browser and add it. Edge may ask you to allow extensions from other stores first, and Opera may need an add-on that installs Chrome extensions.",
  image: { src: "/landing/redact-page-1.webp", alt: "The GoFully popup open in a browser window, listing capture modes and tools" },
  steps: [
    { title: "Open GoFully's Chrome Web Store page", body: "Use the link on gofully.app, in the browser you want to use." },
    { title: "Microsoft Edge", body: "Click Add to Chrome. If Edge asks, allow extensions from other stores, then confirm the install." },
    { title: "Brave", body: "Click Add to Chrome and confirm. Brave runs Chrome Web Store extensions directly." },
    { title: "Opera", body: "Opera can need an add-on that lets it install Chrome extensions. Install it, then add GoFully from the Chrome Web Store." },
    { title: "Pin it", body: "Open the browser's extensions menu and pin GoFully so its icon is always in the toolbar." },
    { title: "Check shortcuts", body: "Shortcuts such as Ctrl+Shift+F (Cmd+Shift+F on a Mac) are set in the browser's extension shortcut settings. Another extension may use the same keys." },
  ],
  sections: [
    {
      title: "Good to know",
      cards: [
        { title: "Browser menus differ", body: "Each browser words its permission prompts differently. Follow the one it shows you." },
        { title: "Safari and Firefox are not supported", body: "GoFully is built for Chrome and Chromium browsers." },
        { title: "Same privacy everywhere", body: "Captures and recordings are made on your device, whichever browser you use." },
      ],
    },
  ],
  faq: [
    ["Does GoFully work in Microsoft Edge?", "Yes. Edge is built on Chromium and can install Chrome Web Store extensions."],
    ["Does GoFully work in Brave?", "Yes. Brave runs Chrome Web Store extensions."],
    ["Does GoFully work in Opera?", "Yes, with Opera's option to install Chrome extensions."],
    ["Does GoFully work in Firefox or Safari?", "No. It is built for Chrome and Chromium browsers."],
    ["Is any feature missing outside Chrome?", "Some features rely on Chrome's own tools, such as its screen color picker, so a few details can vary in other browsers."],
  ],
  next: [
    { label: "Scrolling screenshot on Windows", href: "/guides/how-to-take-a-scrolling-screenshot-on-windows" },
    { label: "Set custom keyboard shortcuts", href: "/guides/custom-keyboard-shortcuts-for-screen-capture" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
