import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-clear-your-screenshot-history-and-recordings",
  metaTitle: "How to Clear Your Screenshot History and Recordings in GoFully",
  metaDescription: "Delete GoFully's capture history, the text read from screenshots, saved recordings and pins. What is stored, where, and how to remove it. Everything stays on your device.",
  title: "How to Clear Your Screenshot History and Recordings (and What GoFully Stores)",
  eyebrow: "Privacy",
  lede: "Everything GoFully remembers is on your own device, and you decide when to remove it.",
  crumb: "Clear your screenshot history and recordings",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Open History from the GoFully popup and click Clear All to delete thumbnails and the text read from them together. Delete recordings one by one in the Video Studio library. Turn off Search inside screenshots in Settings to stop new text being read. Pins are never saved and vanish when you reload the tab.",
  image: { src: "/landing/redact-page-1.webp", alt: "The GoFully popup in a browser window, with History and Settings icons in its header" },
  steps: [
    { title: "Open History", body: "Click the GoFully icon, then the History icon in the popup." },
    { title: "Click Clear All", body: "This deletes the thumbnails and the text read from your captures together." },
    { title: "Stop new text being read", body: "In Settings, turn off Search inside screenshots. GoFully then stops reading new captures." },
    { title: "Stop keeping full images", body: "Turn off Keep recent captures in Settings if you do not want the last 10 full images stored." },
    { title: "Delete recordings", body: "Open the Video Studio library and delete a recording to remove it, along with everything noted with it." },
    { title: "Remove everything at once", body: "Removing the extension in chrome://extensions deletes its storage on your device." },
  ],
  sections: [
    {
      title: "What GoFully stores, and where",
      cards: [
        { title: "Settings", body: "Your tool preferences such as default export format and annotation colors, in the extension's local storage." },
        { title: "History", body: "Thumbnails, page titles and addresses of your last 50 captures, and the text read from each if Search inside screenshots is on." },
        { title: "Recent full images", body: "Only if you switch on Keep recent captures: the last 10 images, in your browser's own database." },
        { title: "Marks on pages", body: "Draw on page marks, saved per page address on your device." },
        { title: "Recordings", body: "In the extension's storage on your device until you delete them." },
        { title: "Pins", body: "Held only in memory in that tab, and gone on reload." },
      ],
    },
    {
      title: "Files you saved",
      cards: [
        { title: "Exports are normal files", body: "A PNG, PDF, MP4 or WebM you saved sits in your Downloads folder. Clearing History does not delete it. Delete it like any file." },
      ],
    },
  ],
  faq: [
    ["How do I delete my GoFully screenshot history?", "Open History from the popup and click Clear All. It deletes thumbnails and text together."],
    ["Does GoFully keep my screenshots?", "History keeps thumbnails and text for your last 50 captures. Full images are kept only if you turn on Keep recent captures, and then only the last 10."],
    ["How do I delete a screen recording?", "Delete it in the Video Studio library. It removes the recording and everything noted with it."],
    ["Is any of this sent to GoFully?", "No. All of it stays on your device, and none is sent to us or anyone else."],
    ["Does clearing history delete files I saved?", "No. Saved files are separate and stay in your Downloads folder until you delete them."],
  ],
  next: [
    { label: "Search text inside old screenshots", href: "/guides/how-to-search-for-text-inside-old-screenshots" },
    { label: "Privacy policy", href: "/privacy" },
    { label: "Are screenshot extensions safe?", href: "/guides/are-screenshot-chrome-extensions-safe" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
