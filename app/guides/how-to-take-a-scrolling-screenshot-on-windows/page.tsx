import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-take-a-scrolling-screenshot-on-windows",
  metaTitle: "How to Take a Scrolling Screenshot on Windows (Chrome)",
  metaDescription: "Windows screenshot tools only capture what is on screen. Here is how to take a scrolling screenshot of a whole webpage on Windows 10 or 11, in Chrome, for free.",
  title: "How to Take a Scrolling Screenshot on Windows 10 and 11 (Whole Page, One Image)",
  eyebrow: "Capture tutorial",
  lede: "Print Screen and the Snipping Tool stop at the edge of your monitor. For a long webpage, you need something that scrolls for you.",
  crumb: "Scrolling screenshot on Windows",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Windows has no built-in scrolling screenshot: Print Screen and Win+Shift+S capture only what is on screen. In Chrome, add GoFully, open the page and press Ctrl+Shift+F. It scrolls the page, stitches every screen into one image, and saves a PNG, JPG, WebP or PDF. It is free and needs no account.",
  image: { src: "/landing/region-1.webp", alt: "The GoFully popup over a long article, with Full page at the top and Visible area, Selected area, Scrolling area, Element, Draw on page and Capture text below" },
  steps: [
    { title: "Add GoFully to Chrome", body: "Install it from the Chrome Web Store. It works on Windows 10 and 11 and in Chromium browsers such as Edge and Brave." },
    { title: "Open the page", body: "Any page you can scroll. If a cookie banner or pop-up is in the way, GoFully can dismiss it during the capture." },
    { title: "Press Ctrl+Shift+F", body: "Or click the GoFully icon and choose Full page. A card counts the screens as GoFully scrolls and stitches them. Sticky headers show once, at the top." },
    { title: "Copy, save or edit", body: "Copy the image to the clipboard, save PNG, JPG, WebP or a paginated PDF, or open the editor to add arrows, text and blur." },
  ],
  sections: [
    {
      title: "What the Windows tools do",
      cards: [
        { title: "Print Screen", body: "Copies or saves the whole screen. Alt+Print Screen copies the active window." },
        { title: "Win+Shift+S (Snipping Tool)", body: "Lets you drag a box, a window or the full screen. It captures what is visible, not the part of the page below the fold." },
        { title: "Why a long page gets cut off", body: "These tools take a picture of the screen. A web page that scrolls is longer than the screen, so the rest never appears." },
      ],
    },
    {
      title: "Other captures in GoFully on Windows",
      cards: [
        { title: "Visible area, Ctrl+Shift+V", body: "What is on screen, with the editor one click away." },
        { title: "Selected area, Ctrl+Shift+A", body: "Drag a box around part of the page." },
        { title: "Element and Scrolling area", body: "One card or table, or a panel that scrolls on its own such as a chat." },
      ],
    },
  ],
  faq: [
    ["Can Windows take a scrolling screenshot?", "Not with Print Screen or the Snipping Tool. A Chrome extension such as GoFully can capture a whole scrolling webpage as one image."],
    ["What is the shortcut for a full page screenshot on Windows in Chrome?", "With GoFully installed, Ctrl+Shift+F. You can change it in Chrome's extension shortcut settings."],
    ["Does it work in Edge?", "Yes. Edge is built on Chromium and runs Chrome extensions."],
    ["Can I save the page as a PDF?", "Yes. GoFully can export the capture as a paginated PDF as well as PNG, JPG or WebP."],
    ["Is it free and private?", "Yes. No account, no watermark, and the capture is made on your device with nothing uploaded."],
  ],
  next: [
    { label: "Scrolling screenshot on Mac", href: "/guides/how-to-take-a-scrolling-screenshot-on-mac" },
    { label: "Full page screenshot in Chrome, three ways", href: "/guides/how-to-take-full-page-screenshot-chrome" },
    { label: "Save a webpage as a PDF", href: "/guides/how-to-save-webpage-as-pdf" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
