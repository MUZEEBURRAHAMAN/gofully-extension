import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-write-alt-text-for-screenshots",
  metaTitle: "How to Write Good Alt Text for Screenshots (With Examples)",
  metaDescription: "Write alt text for screenshots that helps screen reader users and search engines: what to describe, how long to make it, and when the text in the image needs repeating.",
  title: "How to Write Good Alt Text for Screenshots (With Examples)",
  eyebrow: "Accessibility",
  lede: "A screenshot is a picture of text and interface. Someone using a screen reader only gets what your alt text tells them.",
  crumb: "Write alt text for screenshots",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Alt text for a screenshot should say what the image shows and why it is there, in one or two short sentences, such as which screen it is and the part that matters. Do not start with “screenshot of”. If the image contains important text, include that text, or give it in the page body.",
  image: { src: "/landing/region-1.webp", alt: "The GoFully popup over a long article, with Full page at the top and Visible area, Selected area, Scrolling area, Element, Draw on page and Capture text below" },
  steps: [
    { title: "Say why the image is there", body: "Ask what the reader should learn from it. Describe that, not every pixel." },
    { title: "Name the screen and the key part", body: "For example: “The GoFully popup with Full page at the top and six more capture modes below.” It says what the image is and what matters." },
    { title: "Include text that matters", body: "If an error message or a button label is the point, put that text in the alt text or in the sentence next to the image." },
    { title: "Keep it short", body: "A sentence or two is usually enough. Longer explanations belong in the page text." },
    { title: "Skip “image of” and “screenshot of”", body: "Screen readers already announce an image. Start with what is in it." },
    { title: "Use empty alt for decoration", body: "If an image adds nothing, give it an empty alt so screen readers skip it." },
  ],
  sections: [
    {
      title: "Examples",
      cards: [
        { title: "Weak", body: "“screenshot1.png” or “Screenshot”. It tells the reader nothing." },
        { title: "Better", body: "“The export dialog with MP4 selected, 1080p and 30 frames per second.”" },
        { title: "For an error", body: "“Error message reading: Payment failed. Please check your card details.”" },
      ],
    },
    {
      title: "Make screenshots easier to read",
      cards: [
        { title: "Crop to the point", body: "A tight crop helps everyone, and makes alt text easier to write." },
        { title: "Use arrows and numbers, then say what they point to", body: "Annotations are visual. Mention the pointed-to item in the alt text or the caption." },
        { title: "Keep text large enough", body: "Tiny text in an image is hard to read for anyone. Capture at 100 percent zoom." },
      ],
    },
  ],
  faq: [
    ["How long should alt text for a screenshot be?", "One or two short sentences. Put longer explanation in the page text."],
    ["Should I start with “screenshot of”?", "No. Screen readers already say it is an image. Begin with what it shows."],
    ["Do I need to repeat all the text in a screenshot?", "Only the text that matters to the reader, such as an error message or a key label."],
    ["Does alt text help SEO?", "Yes. Search engines use it to understand images, but write it for people first."],
    ["When should alt be empty?", "For purely decorative images."],
  ],
  next: [
    { label: "Annotate a screenshot in Chrome", href: "/guides/how-to-annotate-a-screenshot-in-chrome" },
    { label: "Write a bug report with screenshots", href: "/guides/how-to-write-a-bug-report-with-screenshots" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
