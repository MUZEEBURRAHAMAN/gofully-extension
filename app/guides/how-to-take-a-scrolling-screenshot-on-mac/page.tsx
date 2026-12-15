import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-take-a-scrolling-screenshot-on-mac",
  metaTitle: "How to Take a Scrolling Screenshot on Mac (Chrome)",
  metaDescription: "The Mac screenshot shortcuts only capture what is on screen. Here is how to take a scrolling screenshot of a whole webpage on a Mac, in Chrome, in one click and for free.",
  title: "How to Take a Scrolling Screenshot on Mac (the Whole Page in One Image)",
  eyebrow: "Capture tutorial",
  lede: "macOS can screenshot your screen, but not a page that scrolls. Here is how to capture a whole long webpage as one image on a Mac, and the same steps work on Windows.",
  crumb: "Scrolling screenshot on Mac",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "macOS has no built-in scrolling screenshot, so Command+Shift+3, 4 and 5 only capture what is on screen. In Chrome, install GoFully, open the page and press Command+Shift+F. It scrolls the page for you, stitches every screen into one image, and saves a PNG, JPG, WebP or PDF. It is free.",
  image: { src: "/landing/element-1.webp", alt: "The GoFully popup in Chrome with Full page at the top, then Visible area, Selected area, Scrolling area, Element, Draw on page and Capture text" },
  steps: [
    { title: "Add GoFully to Chrome", body: "Install it from the Chrome Web Store. There is no account to make, and it works as soon as it is installed." },
    { title: "Open the page you want", body: "Any page you can scroll, as long as it is. If a cookie banner or a pop-up is in the way, GoFully can dismiss it during the capture." },
    { title: "Press Command+Shift+F", body: "Or click the GoFully icon and choose Full page. A card counts the screens as GoFully scrolls down and stitches them. Sticky headers appear once, at the top, instead of on every screen." },
    { title: "Copy, save or edit", body: "Copy the image to the clipboard, save a PNG, JPG, WebP or a paginated PDF, or open the editor to add arrows, text and blur first." },
  ],
  sections: [
    {
      title: "Why the Mac shortcuts stop at the screen edge",
      cards: [
        { title: "Command+Shift+3 and 4", body: "They save the screen, or the part you drag over. Anything below the fold is not in the image." },
        { title: "Command+Shift+5", body: "The Screenshot toolbar adds recording and a timer, but it does not scroll a page either." },
        { title: "Chrome's built-in option", body: "DevTools has a Capture full size screenshot command. It works, but it needs several clicks each time and cannot edit, redact or export a PDF." },
      ],
    },
    {
      title: "Other ways to capture on a Mac with GoFully",
      cards: [
        { title: "Visible area, Command+Shift+V", body: "Just what is on screen right now, with the editor one click away." },
        { title: "Selected area, Command+Shift+A", body: "Drag a box around the part you want." },
        { title: "Scrolling area", body: "For a panel that scrolls on its own, like a chat or a sidebar. See the guide on long chats." },
      ],
    },
  ],
  faq: [
    ["Can you take a scrolling screenshot on a Mac without an extension?", "Not with the built-in tools. Command+Shift+3, 4 and 5 capture the screen only. Chrome's DevTools can capture a full-size screenshot, but it takes a few steps each time and has no editor."],
    ["What is the shortcut for a full page screenshot on a Mac in Chrome?", "With GoFully installed, Command+Shift+F. On Windows it is Ctrl+Shift+F. You can change it in Chrome's shortcut settings."],
    ["Does it work on Windows too?", "Yes. GoFully is a Chrome extension, so the same steps work on Windows, Linux and Chromebook. Only the shortcut changes, to Ctrl+Shift+F."],
    ["Does it upload my page?", "No. The capture is made and stitched on your device and nothing is sent anywhere."],
    ["Does it work in Safari?", "No. GoFully is for Chrome and Chromium browsers such as Edge, Brave and Opera."],
  ],
  next: [
    { label: "Full page screenshot in Chrome, three ways", href: "/guides/how-to-take-full-page-screenshot-chrome" },
    { label: "Save a webpage as a PDF", href: "/guides/how-to-save-webpage-as-pdf" },
    { label: "Set your own shortcuts", href: "/guides/custom-keyboard-shortcuts-for-screen-capture" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
