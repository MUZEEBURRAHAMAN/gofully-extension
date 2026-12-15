import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-screenshot-a-scrolling-panel-inside-a-page",
  metaTitle: "How to Screenshot a Scrolling Panel Inside a Page (Chat, Feed, Sidebar)",
  metaDescription: "Full page capture misses content that scrolls inside its own box. Capture a chat panel, feed or table as one tall image with GoFully's Scrolling area, free in Chrome.",
  title: "How to Screenshot a Scrolling Panel Inside a Page (Chat, Feed or Sidebar)",
  eyebrow: "Capture tutorial",
  lede: "Some pages do not scroll as a whole. A panel inside them does, so a normal full page capture only gets the part you can see.",
  crumb: "Screenshot a scrolling panel",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Open GoFully, choose Scrolling area and draw a box around the panel. Click Auto-Scroll and pick Slow, Medium or Fast, or use Manual capture to grab it frame by frame. GoFully stitches the frames into one tall image of just that panel.",
  image: { src: "/landing/region-1.webp", alt: "The GoFully popup with Full page at the top and Visible area, Selected area, Scrolling area, Element, Draw on page and Capture text below" },
  steps: [
    { title: "Open the page", body: "Go to the page with the panel, such as a chat window, a feed or a long list in a sidebar." },
    { title: "Choose Scrolling area", body: "Click the GoFully icon and pick Scrolling area." },
    { title: "Draw a box around the panel", body: "Frame only the area that scrolls, so the result is not full width." },
    { title: "Pick how to scroll", body: "Click Auto-Scroll and choose Slow, Medium or Fast. Slower is safer on pages that load content as you scroll. Or use Manual capture to grab it frame by frame." },
    { title: "Let it stitch", body: "GoFully joins the vertical frames into a single tall image." },
    { title: "Copy, save or edit", body: "Blur names or private messages in the editor before you share." },
  ],
  sections: [
    {
      title: "Which capture mode to use",
      cards: [
        { title: "The whole page scrolls", body: "Use Full page." },
        { title: "Only a panel scrolls", body: "Use Scrolling area, so the capture follows the panel, not the page." },
        { title: "You need one element", body: "Use Element. A tall element is captured as the part you can see, so switch to Scrolling area for the rest." },
      ],
    },
    {
      title: "Tips",
      cards: [
        { title: "Go slower on lazy content", body: "Feeds that load more as you scroll need time to fill. Choose Slow." },
        { title: "Hide private messages first", body: "Use Redact page, or blur in the editor, before you share a chat." },
      ],
    },
  ],
  faq: [
    ["Why does full page capture miss my chat or feed?", "The panel scrolls inside its own box, not as part of the page. Use Scrolling area for it."],
    ["How do I capture a scrolling element in Chrome?", "Choose Scrolling area in GoFully, draw a box around the panel and click Auto-Scroll."],
    ["Can I control the speed?", "Yes. Auto-Scroll has Slow, Medium and Fast, and Manual capture lets you grab frames yourself."],
    ["Does it upload my chat?", "No. It is captured and stitched on your device."],
    ["What if the result has gaps?", "Try Slow, or use Manual capture."],
  ],
  next: [
    { label: "Screenshot a long chat", href: "/guides/how-to-screenshot-a-long-chat" },
    { label: "Fix a cut off or blank full page screenshot", href: "/guides/how-to-fix-a-full-page-screenshot-that-is-cut-off-or-blank" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
