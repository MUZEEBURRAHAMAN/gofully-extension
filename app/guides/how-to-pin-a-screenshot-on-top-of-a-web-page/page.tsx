import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-pin-a-screenshot-on-top-of-a-web-page",
  metaTitle: "How to Pin a Screenshot on Top of a Web Page (Floating Reference)",
  metaDescription: "Keep a screenshot floating over a web page as a reference while you work. Drag, resize and fade it. Up to five pins per page, kept only in memory. Free in Chrome.",
  title: "How to Pin a Screenshot on Top of a Web Page as a Floating Reference",
  eyebrow: "Workflow",
  lede: "Copying numbers from a design, a spec or an earlier page back and forth is slow. Pin it over the page you are working in instead.",
  crumb: "Pin a screenshot on a web page",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Capture something with GoFully, then click Pin on the capture card, or choose Export, Pin to page in the editor. The image floats over the page as a small reference you can drag, resize and fade. You can keep five pins on a page. They stay until you close them or reload the tab.",
  image: { src: "/landing/region-1.webp", alt: "The GoFully popup in Chrome, listing the ways to capture a page" },
  steps: [
    { title: "Capture the reference", body: "Use Selected area, Element or Visible area on the design, the spec or the earlier page." },
    { title: "Click Pin", body: "On the capture card in the corner of the page, click Pin. From the editor, choose Export, then Pin to page. You can also set Settings to pin automatically after a capture." },
    { title: "Move and resize it", body: "Drag the pin out of the way and resize it. Fade it if you want to see the page behind it." },
    { title: "Work in the page", body: "Compare as you type, build or check. Pin up to five images to compare side by side." },
    { title: "Close it when you are done", body: "Close the pin, or reload the tab. Pins are not saved." },
  ],
  sections: [
    {
      title: "Where this helps",
      cards: [
        { title: "Design to build", body: "Pin the design next to the page you are building." },
        { title: "Forms and data entry", body: "Pin the source document while you fill in a form." },
        { title: "Writing and review", body: "Pin the brief or the checklist while you write." },
        { title: "Bug fixes", body: "Pin the bug screenshot while you reproduce it." },
      ],
    },
    {
      title: "Privacy",
      cards: [
        { title: "Only in this tab, only in memory", body: "A pin lives in the tab you pinned it on. Nothing is stored or sent anywhere." },
        { title: "Gone on reload", body: "Because pins are not saved, save the capture as a file if you need it later." },
      ],
    },
  ],
  faq: [
    ["How do I keep a screenshot on top of a web page?", "Pin it. Click Pin on the capture card in GoFully, or choose Export, Pin to page in the editor."],
    ["How many pins can I have?", "Five on a page. A sixth replaces the oldest."],
    ["Can I move and resize a pinned image?", "Yes. Drag it, resize it and fade it."],
    ["Does it stay when I reload?", "No. A pin lasts until you close it or reload the tab."],
    ["Is the pinned image stored or uploaded?", "No. It exists only in memory in that tab."],
  ],
  next: [
    { label: "Capture just one area or element", href: "/guides/how-to-capture-a-single-element" },
    { label: "Search text inside old screenshots", href: "/guides/how-to-search-for-text-inside-old-screenshots" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
