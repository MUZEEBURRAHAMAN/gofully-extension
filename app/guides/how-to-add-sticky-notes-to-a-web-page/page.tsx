import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-add-sticky-notes-to-a-web-page",
  metaTitle: "How to Add Sticky Notes to a Web Page and Capture Them",
  metaDescription: "Leave sticky notes on any live website, point with arrows, then capture the page with your notes in place. Free, and nothing is uploaded.",
  title: "How to Add Sticky Notes to a Web Page (and Capture Them in a Screenshot)",
  eyebrow: "Annotate",
  lede: "Feedback on a live page is clearest when it sits right on the thing you are talking about.",
  crumb: "Add sticky notes to a web page",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Open GoFully's Draw on page (Cmd or Ctrl+Shift+H) and press N for the sticky note tool. Click where you want a note and type. Add arrows and highlights, then click Visible or Full page to capture the page with your notes in place. Capture before you leave: notes are cleared when the session ends.",
  image: { src: "/landing/draw-1.webp", alt: "The Draw on page toolbar at the bottom of an article, with pen, highlighter, text, arrow, shapes, colors and Visible and Full page capture buttons" },
  steps: [
    { title: "Open Draw on page", body: "Click Draw on page in the popup, or press Cmd/Ctrl+Shift+H." },
    { title: "Choose the sticky note", body: "Press N, or pick it from the toolbar." },
    { title: "Click and type", body: "Click where the note should go and write your comment. Keep each one short." },
    { title: "Add arrows and highlights", body: "Arrow (A) and the highlighter (H) point at the exact element the note is about." },
    { title: "Capture", body: "Click Visible or Full page. The toolbar is hidden before the capture." },
    { title: "Send it", body: "Copy the image or save it, and share it with the person who needs to act." },
  ],
  sections: [
    {
      title: "When this helps",
      cards: [
        { title: "Design feedback", body: "Put the comment on the element, not in a long email." },
        { title: "QA and bug reports", body: "Mark the problem and write what you expected." },
        { title: "Client reviews", body: "Send a page with the changes you want noted on it." },
      ],
    },
    {
      title: "Good to know",
      cards: [
        { title: "Only you see them", body: "The notes live in your browser and are not added to the real site." },
        { title: "A fresh page each time", body: "Notes are cleared when you leave Draw on page or download the capture. The trash button clears them sooner." },
        { title: "Fixed positions", body: "Marks do not follow content that scrolls inside its own box." },
      ],
    },
  ],
  faq: [
    ["Can I put sticky notes on any website?", "Yes, with GoFully's Draw on page. They are visible only to you, in your browser."],
    ["Can I capture a page with the notes?", "Yes. Click Visible or Full page in the toolbar."],
    ["What is the shortcut for a sticky note?", "Open Draw on page, then press N."],
    ["Are my notes saved?", "Only in the captures you take. The notes on the page are cleared when you leave Draw on page."],
    ["Does anyone else see my notes?", "No. Share the screenshot if you want others to see them."],
  ],
  next: [
    { label: "Draw on a live website", href: "/guides/how-to-draw-on-a-live-website" },
    { label: "Annotate a screenshot in Chrome", href: "/guides/how-to-annotate-a-screenshot-in-chrome" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
