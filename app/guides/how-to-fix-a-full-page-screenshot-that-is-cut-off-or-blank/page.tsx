import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-fix-a-full-page-screenshot-that-is-cut-off-or-blank",
  metaTitle: "Full Page Screenshot Cut Off, Blank or Repeating? How to Fix It",
  metaDescription: "Fix a full page screenshot with a repeated header, blank images, missing sections or a cut-off page. Causes and fixes for Chrome, including lazy-loaded and sticky content.",
  title: "Full Page Screenshot Cut Off, Blank or Repeating a Header? Here Is How to Fix It",
  eyebrow: "Troubleshooting",
  lede: "Long pages are tricky: headers stick, images load as you scroll, and some content scrolls inside a box. Each problem has a different fix.",
  crumb: "Fix a cut-off or blank full page screenshot",
  readTime: "5 min read",
  published: "2026-12-15",
  answer: "A repeated header comes from a sticky bar being captured on every screen. Blank images come from lazy loading: the picture loads only as you scroll to it. A cut-off page usually means the content scrolls inside a box, not the page. GoFully handles sticky headers and lazy images, and has Scrolling area for inner boxes.",
  image: { src: "/landing/full-page-3.webp", alt: "GoFully capturing a long article, with a card counting the screens" },
  steps: [
    { title: "Work out which problem you have", body: "Header repeated down the image: a sticky bar. White gaps where pictures should be: lazy loading. The image stops before the end, or a panel is missing: the content scrolls inside a box." },
    { title: "For a repeated header, capture with a tool that handles sticky bars", body: "GoFully shows fixed headers and bars once, at the top, instead of on every screen." },
    { title: "For blank images, let the page load first", body: "GoFully scrolls through the page to trigger lazy-loaded images before it captures. If something still looks empty, scroll the page yourself once, wait a moment and capture again." },
    { title: "For a cut-off page, use Scrolling area", body: "If the content scrolls inside a panel, such as a chat, a table or a modal, choose Scrolling area and click that panel instead of using Full page." },
    { title: "For animated pages, give it a moment", body: "Pages animated by scripts settle before each photo, so scroll effects do not leave broken tiles. If an animation is still moving, wait for it to finish and try again." },
    { title: "For a huge page, capture in parts", body: "A very long page can run into the browser's image size limits. Capture it in sections with Selected area, or save the page as a PDF." },
  ],
  sections: [
    {
      title: "Why each problem happens",
      cards: [
        { title: "Sticky headers repeat", body: "A fixed bar stays at the top of the screen as you scroll, so each screen the tool photographs includes it, and the stitched image shows it again and again." },
        { title: "Images are blank", body: "Pages often load pictures only when they come into view. A screenshot tool that scrolls too fast photographs the page before they appear." },
        { title: "The page is cut off", body: "Some apps keep the page still and scroll a panel inside it. A full page capture only sees the page, so it needs a tool that can scroll the inner panel." },
        { title: "Content is missing after a cookie banner", body: "Banners and pop-ups can cover the page. GoFully can dismiss them during the capture." },
      ],
    },
  ],
  faq: [
    ["Why does my full page screenshot show the header more than once?", "A sticky header is part of every screen the tool photographs. GoFully shows fixed bars once, at the top."],
    ["Why are images blank in my full page screenshot?", "They load as you scroll to them. GoFully scrolls through the page first to trigger them. If one is still blank, scroll the page and capture again."],
    ["Why is my screenshot cut off before the end of the page?", "Usually the content scrolls inside a box. Use Scrolling area and click that panel."],
    ["Is there a size limit to a full page screenshot?", "Very long pages can reach the limits of browser images. Capture a long page in sections, or export it as a PDF."],
    ["Can I just save the page as a PDF instead?", "Yes. GoFully can export a capture as a paginated PDF."],
  ],
  next: [
    { label: "Full page screenshot in Chrome, three ways", href: "/guides/how-to-take-full-page-screenshot-chrome" },
    { label: "Screenshot a long chat", href: "/guides/how-to-screenshot-a-long-chat" },
    { label: "Save a webpage as a PDF", href: "/guides/how-to-save-webpage-as-pdf" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
