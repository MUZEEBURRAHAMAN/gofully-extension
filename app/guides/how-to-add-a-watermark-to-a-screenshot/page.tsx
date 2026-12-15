import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-add-a-watermark-to-a-screenshot",
  metaTitle: "How to Add a Watermark to a Screenshot (Handle or Site Name)",
  metaDescription: "Add your handle or website to a screenshot as a watermark, with size, opacity, color and position you control. Free, in Chrome, nothing uploaded.",
  title: "How to Add a Watermark to a Screenshot (Your Handle, Site or Brand)",
  eyebrow: "Beautify",
  lede: "When a screenshot gets shared around, a small credit keeps your name attached. You choose how loud it is.",
  crumb: "Add a watermark to a screenshot",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Open your screenshot in GoFully's editor and click Beautify. In the Watermark section, type your handle or site, then set its size, opacity, color and position. Export the PNG. GoFully adds no watermark of its own, so the only one on the image is the one you write.",
  image: { src: "/landing/beautify-1.webp", alt: "A screenshot of a customer page placed on a plain background in the GoFully Beautify editor" },
  steps: [
    { title: "Open the screenshot in the editor", body: "Capture with GoFully and click Edit." },
    { title: "Click Beautify", body: "It is in the top bar of the editor." },
    { title: "Find Watermark", body: "Type your handle or site, such as @yourname or example.com." },
    { title: "Tune how it looks", body: "Set the size, opacity, color and position. A low opacity keeps it quiet. Place it in a corner away from important content." },
    { title: "Export", body: "Save the PNG or copy it to the clipboard. Save the settings as a preset to reuse them." },
  ],
  sections: [
    {
      title: "Good habits",
      cards: [
        { title: "Keep it small and low-contrast", body: "A watermark should credit you, not compete with the screenshot." },
        { title: "Place it where it is hard to crop", body: "A corner is easy to cut off. Near the middle edge is harder, but check it does not cover content." },
        { title: "A watermark is not security", body: "Anyone can crop or edit one out. Do not rely on it to protect sensitive images." },
      ],
    },
  ],
  faq: [
    ["How do I add a watermark to a screenshot?", "In GoFully's editor, click Beautify and use Watermark: type your handle or site and set its size, opacity, color and position."],
    ["Does GoFully add its own watermark?", "No. Screenshots and videos are exported with no GoFully watermark."],
    ["Can I use an image logo as a watermark?", "The Beautify watermark is text, such as your handle or site name."],
    ["Can I save the watermark settings?", "Yes. Save them as a Beautify preset."],
    ["Is it free?", "Yes, with no account."],
  ],
  next: [
    { label: "Save and share Beautify presets", href: "/guides/how-to-save-and-share-beautify-presets" },
    { label: "Beautify screenshots for social media", href: "/guides/how-to-beautify-screenshots" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
