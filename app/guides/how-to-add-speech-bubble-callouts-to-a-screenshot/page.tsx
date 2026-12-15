import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-add-speech-bubble-callouts-to-a-screenshot",
  metaTitle: "How to Add Speech Bubble Callouts to a Screenshot in Chrome",
  metaDescription: "Point at part of a screenshot with an editable speech bubble callout, plus arrows and highlights. Free annotation in GoFully's editor, nothing uploaded.",
  title: "How to Add Speech Bubble Callouts to a Screenshot in Chrome",
  eyebrow: "Annotate",
  lede: "A short note that points at the exact spot beats a paragraph that says “the button on the right, near the top”.",
  crumb: "Add speech bubble callouts",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Take a screenshot with GoFully and click Edit to open the editor. Choose the Callout Speech Bubbles tool, click where the note should go and type. The bubble stays editable, so you can change the wording or move it. Add arrows and highlights, then copy or save the image.",
  image: { src: "/landing/draw-1.webp", alt: "The Draw on page toolbar at the bottom of an article, with pen, highlighter, text, arrow, shapes, colors and capture buttons" },
  steps: [
    { title: "Capture and open the editor", body: "Take a screenshot with GoFully and click Edit." },
    { title: "Choose the speech bubble tool", body: "Pick Callout Speech Bubbles from the editor's tools." },
    { title: "Click and type", body: "Place the bubble next to what it explains, and keep the text short." },
    { title: "Adjust it", body: "Bubbles are editable, so you can change the words or move them later." },
    { title: "Add arrows or highlights", body: "Use them for the exact element, and keep the bubble for the comment." },
    { title: "Copy or save", body: "Copy to paste into a message, or save a PNG." },
  ],
  sections: [
    {
      title: "Writing a good callout",
      cards: [
        { title: "One point per bubble", body: "If you need two sentences, use two bubbles." },
        { title: "Say what to do or what is wrong", body: "“This label is cut off on mobile” beats “look here”." },
        { title: "Number them for a sequence", body: "Number badges show the order in a set of steps." },
      ],
    },
    {
      title: "Annotating a live page",
      cards: [
        { title: "Use Draw on page for notes on the real page", body: "Sticky notes, arrows and highlights go right on the live site, then you capture it." },
      ],
    },
  ],
  faq: [
    ["How do I add a speech bubble to a screenshot?", "Open the screenshot in GoFully's editor and choose Callout Speech Bubbles, then click and type."],
    ["Can I edit a speech bubble after placing it?", "Yes. Callout bubbles are editable."],
    ["Can I add arrows too?", "Yes. The editor has arrows, shapes, highlights and text."],
    ["Does it upload my screenshot?", "No. The editor runs on your device."],
    ["Is it free?", "Yes, with no account and no watermark."],
  ],
  next: [
    { label: "Annotate a screenshot in Chrome", href: "/guides/how-to-annotate-a-screenshot-in-chrome" },
    { label: "Add sticky notes to a web page", href: "/guides/how-to-add-sticky-notes-to-a-web-page" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
