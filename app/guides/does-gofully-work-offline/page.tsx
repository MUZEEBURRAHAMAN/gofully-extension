import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "does-gofully-work-offline",
  metaTitle: "Does GoFully Work Offline? Capture and Record Without Internet",
  metaDescription: "Yes. GoFully captures, reads text, redacts and records on your device, so most of it works offline. What needs a connection and what does not.",
  title: "Does GoFully Work Offline? What Runs on Your Device and What Does Not",
  eyebrow: "Privacy",
  lede: "A tool that never needs a server is also a tool that cannot send your screen to one. Here is how that plays out in practice.",
  crumb: "Does GoFully work offline?",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Yes. GoFully captures, stitches, reads text with OCR, redacts, edits and exports on your device, and records your screen, so these work without an internet connection. You still need a connection to load the web pages you want to capture, and to install or update the extension.",
  image: { src: "/landing/redact-page-1.webp", alt: "The GoFully popup in a browser window, with a footer line saying it runs on your device" },
  steps: [
    { title: "Install it once", body: "Add GoFully from the Chrome Web Store. This needs a connection." },
    { title: "Open a page that is already loaded", body: "A page that has already finished loading can still be captured if your connection drops. Images that load only as you scroll may need a connection." },
    { title: "Capture, mark up and export", body: "Capture, annotate, blur, crop and save, all on your device." },
    { title: "Read text from an image", body: "Text recognition runs in your browser with an engine bundled in the extension." },
    { title: "Record and edit video", body: "Recordings are saved on your device and edited and exported there." },
  ],
  sections: [
    {
      title: "What runs on your device",
      cards: [
        { title: "Capture and stitching", body: "Full-page images are stitched in your browser tab. No screenshot crosses the network." },
        { title: "Text recognition and QR codes", body: "A local WebAssembly engine reads text and codes on your processor. Nothing is uploaded for recognition." },
        { title: "Redaction and editing", body: "Blur, pixelate, black boxes, Auto-redact and the editor all run locally." },
        { title: "Recording and export", body: "Screen, camera and microphone are recorded to the extension's storage and exported on your device." },
      ],
    },
    {
      title: "What does need a connection",
      cards: [
        { title: "The page you want to capture", body: "If the page is not loaded, there is nothing to capture." },
        { title: "Installing and updating", body: "Chrome fetches the extension and its updates from the Web Store." },
        { title: "Sharing", body: "Sending an image or video to someone is up to the app you use for that." },
      ],
    },
  ],
  faq: [
    ["Does GoFully work offline?", "Yes. Capture, text recognition, redaction, editing, recording and export all run on your device."],
    ["Does it need an account?", "No."],
    ["Does GoFully send my screenshots to a server?", "No. Screenshots and recordings stay on your device."],
    ["Can I check this myself?", "Turn off your connection and capture a page that is already open. It still works."],
    ["Does it track usage?", "No analytics or usage tracking."],
  ],
  next: [
    { label: "Are screenshot extensions safe?", href: "/guides/are-screenshot-chrome-extensions-safe" },
    { label: "Privacy-first screenshot tools", href: "/guides/privacy-first-screenshot-tools" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
