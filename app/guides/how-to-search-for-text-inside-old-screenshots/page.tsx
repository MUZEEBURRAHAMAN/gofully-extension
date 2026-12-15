import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-search-for-text-inside-old-screenshots",
  metaTitle: "How to Search for Text Inside Old Screenshots (Free, Private)",
  metaDescription: "Find an old screenshot by the words in it. GoFully keeps a history of your last 50 captures and searches the text inside each one, on your device, with nothing uploaded.",
  title: "How to Search for Text Inside Old Screenshots (Find It by the Words in It)",
  eyebrow: "History",
  lede: "You know you took a screenshot of that error message or that invoice number. Scrolling through a folder of Screenshot 2026-11-03 files will not find it.",
  crumb: "Search text inside old screenshots",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "GoFully keeps a history of your last 50 captures. Click the History icon in the popup and type in the search box. It searches the text inside each screenshot, read on your device with built-in OCR. A click opens the page it came from, or the capture itself if Keep recent captures is on.",
  image: { src: "/landing/region-1.webp", alt: "The GoFully popup in Chrome, with a Full page capture button and more ways to capture below it" },
  steps: [
    { title: "Capture as usual", body: "Take screenshots with GoFully. Each capture is added to your history." },
    { title: "Open History", body: "Click the GoFully icon, then the History icon in the popup." },
    { title: "Type a word", body: "Type any word you remember, such as an error code, a name or an amount. Results show the captures whose text contains it." },
    { title: "Open the capture", body: "Click a result. It opens the page the capture came from. With Keep recent captures on in Settings, History also stores the full image of your last 10 captures, and a click reopens that capture in the editor." },
    { title: "Save what matters", body: "History is a short-term memory, not an archive. Save or pin a capture when you need to keep the original." },
  ],
  sections: [
    {
      title: "How it stays private",
      cards: [
        { title: "Text is read on your device", body: "A text recognition engine bundled in the extension reads each capture. The text stays in your browser's storage and is not sent anywhere." },
        { title: "You can turn it off", body: "Turn off Search inside screenshots in Settings to stop GoFully reading new captures." },
        { title: "Clear everything in one click", body: "Clear All deletes the thumbnails and the text together." },
      ],
    },
    {
      title: "Limits to know",
      cards: [
        { title: "50 captures", body: "History holds your last 50. Older ones roll off." },
        { title: "Thumbnails by default", body: "Without Keep recent captures, History keeps thumbnails, the page title and address and the text, not the full image." },
        { title: "Reading accuracy", body: "Recognition works best on clear, normal-sized text. It supports English, Spanish, French, German, Portuguese and Simplified Chinese." },
      ],
    },
  ],
  faq: [
    ["Can I search for text inside screenshots?", "Yes. In GoFully, open History from the popup and type a word. It searches the text read from each of your last 50 captures."],
    ["Is my screenshot text uploaded?", "No. The text is read on your device and stays in your browser's storage."],
    ["How many screenshots does History keep?", "The last 50 captures. If Keep recent captures is on, the full image of the last 10 is kept as well."],
    ["How do I stop it reading my screenshots?", "Turn off Search inside screenshots in Settings. Clear All removes what is already stored."],
    ["Can I search screenshots saved by my operating system?", "No. GoFully searches captures taken with GoFully."],
  ],
  next: [
    { label: "Extract text from any image", href: "/guides/how-to-extract-unselectable-text" },
    { label: "OCR in multiple languages", href: "/guides/how-to-extract-text-in-multiple-languages-ocr" },
    { label: "Privacy-first screenshot tools", href: "/guides/privacy-first-screenshot-tools" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
