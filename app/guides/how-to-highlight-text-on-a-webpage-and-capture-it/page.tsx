import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-highlight-text-on-a-webpage-and-capture-it",
  metaTitle: "How to Highlight Text on a Webpage and Capture It",
  metaDescription: "Select words on any webpage and paint a highlighter over them, then capture the visible area or the full page with the marks in place. Free in Chrome, marks saved per page.",
  title: "How to Highlight Text on a Webpage and Capture It With the Highlight",
  eyebrow: "Annotate",
  lede: "Underlining the key sentence in a long article is faster than telling someone where to look.",
  crumb: "Highlight text on a webpage",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Open GoFully's Draw on page (Cmd or Ctrl+Shift+H), choose the Highlight text tool by pressing T, then select words on the page. GoFully paints a marker over them. Click Visible or Full page in the toolbar to capture the page with the highlight in place. Press Esc to finish.",
  image: { src: "/landing/draw-1.webp", alt: "The Draw on page toolbar at the bottom of an article, with pen, highlighter, text, arrow, shapes, colors and Visible and Full page capture buttons" },
  steps: [
    { title: "Open Draw on page", body: "Click Draw on page in the GoFully popup, or press Cmd/Ctrl+Shift+H. A toolbar appears at the bottom of the page." },
    { title: "Choose Highlight text", body: "Press T, or pick the tool from the bar." },
    { title: "Select the words", body: "Select text on the page as you normally would. GoFully paints a marker over the selection." },
    { title: "Pick a color", body: "Choose the marker color from the bar. Use one color consistently for what matters." },
    { title: "Capture", body: "Click Visible or Full page in the bar. GoFully hides the toolbar first, so it never appears in the image." },
    { title: "Finish", body: "Press Esc. Your marks are saved for that page address, and return when you open Draw on page there again." },
  ],
  sections: [
    {
      title: "Highlight text or the free highlighter?",
      cards: [
        { title: "Highlight text", body: "Snaps to the words you select, so the marker follows the lines exactly." },
        { title: "Highlighter (H)", body: "A free-hand marker for any area, including images and charts." },
        { title: "Undo and redo", body: "Cmd/Ctrl+Z and Cmd/Ctrl+Shift+Z. The trash button clears the marks on that page." },
      ],
    },
    {
      title: "Good to know",
      cards: [
        { title: "Marks sit at fixed positions", body: "They do not follow content that scrolls inside its own box, which some web apps use." },
        { title: "Marks are saved on your device", body: "Nothing is sent anywhere." },
      ],
    },
  ],
  faq: [
    ["How do I highlight text on a webpage in Chrome?", "Use GoFully's Draw on page with the Highlight text tool, select the words, and a marker is painted over them."],
    ["Can I take a screenshot with the highlight on it?", "Yes. Click Visible or Full page in the toolbar to capture with your marks in place."],
    ["Are my highlights saved?", "Yes, for that page address on your device. Open Draw on page there again and they return."],
    ["What is the shortcut for Draw on page?", "Cmd/Ctrl+Shift+H. You can assign a Chrome-wide key at chrome://extensions/shortcuts."],
    ["Does the highlight change the real website?", "No. It is a layer on your own screen, and it is not visible to anyone else."],
  ],
  next: [
    { label: "Draw on a live website", href: "/guides/how-to-draw-on-a-live-website" },
    { label: "Use the highlighter tool", href: "/guides/how-to-use-highlighter-tool-in-screenshots" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
