import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-take-a-full-page-screenshot-on-a-chromebook",
  metaTitle: "How to Take a Full Page Screenshot on a Chromebook",
  metaDescription: "A Chromebook screenshot only captures the screen. Here is how to capture a whole scrolling webpage as one image on ChromeOS with a free Chrome extension, in one shortcut.",
  title: "How to Take a Full Page (Scrolling) Screenshot on a Chromebook",
  eyebrow: "Capture tutorial",
  lede: "ChromeOS has a handy screenshot tool, but it stops at the edge of the screen. A Chrome extension can capture the whole page.",
  crumb: "Full page screenshot on a Chromebook",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "A Chromebook's built-in screenshot tool captures only what is on screen. To capture a whole scrolling page, add GoFully from the Chrome Web Store, open the page and press Ctrl+Shift+F. It scrolls and stitches the page into one image you can copy, save as PNG, JPG, WebP or PDF, or edit.",
  image: { src: "/landing/region-1.webp", alt: "The GoFully popup over a long article, with Full page at the top and Visible area, Selected area, Scrolling area, Element, Draw on page and Capture text below" },
  steps: [
    { title: "Add GoFully", body: "Open the Chrome Web Store on your Chromebook and add GoFully. There is no account to make." },
    { title: "Open the page", body: "Go to the page you want. It can be as long as you like." },
    { title: "Press Ctrl+Shift+F", body: "Or click the GoFully icon and choose Full page. A card counts the screens as GoFully scrolls and stitches them together." },
    { title: "Copy, save or edit", body: "Copy the image, save a PNG, JPG, WebP or a paginated PDF, or open the editor to add arrows, text and blur." },
  ],
  sections: [
    {
      title: "What the built-in Chromebook tools do",
      cards: [
        { title: "Ctrl + Show windows", body: "Captures the whole screen. The Show windows key is the one with a rectangle and two lines, on the top row." },
        { title: "Ctrl + Shift + Show windows", body: "Opens the Screen capture bar, where you can capture the screen, a window or a part of it, and record the screen." },
        { title: "The limit", body: "Both capture what is visible. A long page is saved only as far down as the screen reaches." },
      ],
    },
    {
      title: "Other captures in GoFully",
      cards: [
        { title: "Visible area, Ctrl+Shift+V", body: "What you can see, with the editor one click away." },
        { title: "Selected area, Ctrl+Shift+A", body: "Drag a box around part of the page." },
        { title: "Element and Scrolling area", body: "Capture one card or table, or a panel that scrolls on its own, such as a chat." },
      ],
    },
  ],
  faq: [
    ["Can you take a scrolling screenshot on a Chromebook?", "Not with the built-in tool. A Chrome extension such as GoFully can capture a whole scrolling page as one image."],
    ["What is the shortcut for a full page screenshot on a Chromebook?", "With GoFully installed, Ctrl+Shift+F. You can change it in Chrome's extension shortcut settings."],
    ["How do I take a normal screenshot on a Chromebook?", "Press Ctrl + Show windows for the whole screen, or Ctrl + Shift + Show windows to choose what to capture."],
    ["Does GoFully work on a Chromebook?", "Yes. ChromeOS runs Chrome extensions, so it works the same way as on a laptop. It does not run on Android apps or in the mobile browser."],
    ["Is it free and private?", "Yes. It is free, with no account, and the capture is made on your device with nothing uploaded."],
  ],
  next: [
    { label: "Full page screenshot in Chrome, three ways", href: "/guides/how-to-take-full-page-screenshot-chrome" },
    { label: "Save a webpage as a PDF", href: "/guides/how-to-save-webpage-as-pdf" },
    { label: "Scrolling screenshot on Mac", href: "/guides/how-to-take-a-scrolling-screenshot-on-mac" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
