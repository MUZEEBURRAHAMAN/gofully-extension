import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-blur-sensitive-info-in-a-screen-recording",
  metaTitle: "How to Blur Sensitive Info in a Screen Recording (Free)",
  metaDescription: "Hide emails, names, card numbers and keys in a screen recording, before you record and after. Blur on page while recording, and blur boxes in the editor that stay put when you zoom.",
  title: "How to Blur Sensitive Info in a Screen Recording (Before and After You Record)",
  eyebrow: "Privacy",
  lede: "One visible email address or API key in a video can leak for years. You can cover it before you record, and fix what you missed afterwards.",
  crumb: "Blur sensitive info in a screen recording",
  readTime: "5 min read",
  published: "2026-12-15",
  answer: "Two layers work best. While you record a tab, turn on Blur on page in GoFully to cover emails, card numbers, phone numbers and API keys on the live page. After recording, add blur or pixelate boxes in the Video Studio over anything you missed. The boxes stay over what they hide, even when the video zooms.",
  image: { src: "/landing/record-3.webp", alt: "The Video Studio with a zoom, a text callout and the timeline lanes" },
  steps: [
    { title: "Close what you do not need", body: "Close other tabs and apps, and turn on Do Not Disturb so notifications do not appear in the video." },
    { title: "Record a browser tab", body: "In GoFully's Video tab choose Record screen and share the tab. Tab recordings give you the on-page tools." },
    { title: "Turn on Blur on page", body: "While recording, use Blur on page. It covers emails, card numbers, phone numbers and API keys on the live page, plus anything you click. It keeps covering text that loads later." },
    { title: "Record, then review the video", body: "Stop and edit, then watch the whole recording once, including the parts you thought were safe." },
    { title: "Add blur or pixelate boxes", body: "In the Video Studio, put a blur or pixelate box over anything you missed. Drag its length on the timeline to cover exactly the seconds it is visible." },
    { title: "Check zoomed sections", body: "Boxes stay in place over what they hide when the video zooms, but play those sections again to be sure." },
    { title: "Export and check the file", body: "Play the exported file once from the start before you share it." },
  ],
  sections: [
    {
      title: "What to look for",
      cards: [
        { title: "Obvious things", body: "Emails, names, phone numbers, account numbers, addresses, API keys and tokens." },
        { title: "Easy to miss", body: "Browser tabs, bookmarks, autofill suggestions, URLs with IDs in them and the notification banners that slide in." },
        { title: "Sound", body: "Names and numbers you say out loud. Sound has its own lane, so you can silence a section." },
      ],
    },
    {
      title: "Blur or pixelate?",
      cards: [
        { title: "Pixelate for text", body: "Heavily pixelating is the safer choice for short text, since a light blur on large letters can sometimes be read." },
        { title: "Blur for faces and areas", body: "A strong blur works well for a region, a photo or a profile picture." },
      ],
    },
  ],
  faq: [
    ["How do I blur something in a screen recording?", "Add a blur or pixelate box in GoFully's Video Studio and stretch it across the seconds it is visible. You can also turn on Blur on page while recording a tab."],
    ["Does the blur stay in place when the video zooms?", "Yes. Boxes stay over what they hide when the video zooms."],
    ["Can I hide emails and API keys automatically?", "While recording a tab, Blur on page covers emails, card numbers, phone numbers and API keys on the live page."],
    ["Can someone remove the blur from the exported video?", "No. When you export, the blur is baked into the picture. Keep the original recording private if it holds anything sensitive."],
    ["Does it hide what I say?", "No. The blur only covers the picture. Use the sound lane to silence a section."],
  ],
  next: [
    { label: "Blur sensitive info in screenshots", href: "/guides/how-to-blur-sensitive-info-in-screenshots" },
    { label: "Trim and edit a screen recording", href: "/guides/how-to-trim-and-edit-a-screen-recording" },
    { label: "Record your screen in Chrome", href: "/guides/how-to-record-your-screen-in-chrome" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
