import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-annotate-a-screenshot-in-chrome",
  metaTitle: "How to Annotate a Screenshot in Chrome (Arrows, Text, Blur)",
  metaDescription: "Annotate a screenshot in Chrome with arrows, callouts, numbered steps, a spotlight, highlighter and blur. Free editor, nothing uploaded. Or draw on the live page first.",
  title: "How to Annotate a Screenshot in Chrome (Arrows, Callouts, Numbered Steps and Blur)",
  eyebrow: "Annotate",
  lede: "A screenshot with no markup makes people hunt for the point. A single arrow and a number can save a whole message.",
  crumb: "Annotate a screenshot in Chrome",
  readTime: "5 min read",
  published: "2026-12-15",
  answer: "Capture with GoFully and click Edit, or draw on the live page first with Draw on page. In the editor, add straight or curved arrows, callout bubbles, numbered step badges, a spotlight, shapes, text and a highlighter, and blur or black out private details. Then copy or save the result. It is free and runs on your device.",
  image: { src: "/landing/draw-1.webp", alt: "The Draw on page toolbar at the bottom of an article, with pen, highlighter, text, arrow, shapes, colors and Visible and Full page capture buttons" },
  steps: [
    { title: "Capture or open an image", body: "Take a screenshot with GoFully. The capture card has an Edit button, which opens the editor." },
    { title: "Point with arrows", body: "Click and drag to draw an arrow. Use the dropdown to switch to curved arrows." },
    { title: "Number the steps", body: "Click to place numbered badges (1, 2, 3) that count up automatically. They are ideal for showing the order of clicks." },
    { title: "Add a callout", body: "Add an editable speech bubble for a short note beside the thing it explains." },
    { title: "Spotlight the key area", body: "Spotlight darkens the rest of the image around a box, so the eye goes where you want." },
    { title: "Hide private details", body: "Use Blur, Pixelate or Blackout, or open the Blur tool's arrow and choose Auto-redact to cover emails, card numbers, phone numbers, ID numbers, IP addresses and API keys. Check each box before you export." },
    { title: "Crop and finish", body: "Press X to open the cropper. Marks move with the image and stay editable. Then copy the image, or save PNG, JPG, WebP or PDF." },
  ],
  sections: [
    {
      title: "Mark up the live page instead",
      cards: [
        { title: "Draw on page", body: "Press Cmd/Ctrl+Shift+H, or choose Draw on page in the popup. Draw with a pen, highlighter, arrows, shapes, text and sticky notes directly on the website." },
        { title: "Capture with your marks", body: "Click Visible or Full page in the toolbar. GoFully hides the toolbar first, so it is not in the image." },
        { title: "Marks are remembered", body: "They are saved for each page address on your device, and come back when you reopen Draw on page there." },
      ],
    },
    {
      title: "Habits that make annotations clear",
      cards: [
        { title: "One idea per screenshot", body: "If you need to show three things, make three images or number them in order." },
        { title: "Use one color for 'look here'", body: "Red or yellow for the point and nothing else in that color." },
        { title: "Keep text short", body: "A few words beside an arrow. If you need a paragraph, write it in the message." },
      ],
    },
  ],
  faq: [
    ["How do I annotate a screenshot in Chrome?", "Capture with GoFully, click Edit, and use the arrow, callout, step number, spotlight and highlighter tools. Then copy or save the image."],
    ["Can I add numbered steps to a screenshot?", "Yes. Step numbers are auto-incrementing badges you place with a click."],
    ["Can I blur parts of a screenshot?", "Yes. Use Blur, Pixelate or Blackout, or Auto-redact to cover common private details automatically."],
    ["Can I draw on a website before capturing it?", "Yes. Draw on page lets you mark up the live site, then capture the visible area or the full page with your marks."],
    ["Do my annotations stay editable?", "In the editor, arrows, text and shapes stay editable while you work, and marks move with the image when you crop."],
    ["Is it free and private?", "Yes. No account, no watermark, and nothing is uploaded."],
  ],
  next: [
    { label: "Draw on a live website", href: "/guides/how-to-draw-on-a-live-website" },
    { label: "Use the highlighter tool", href: "/guides/how-to-use-highlighter-tool-in-screenshots" },
    { label: "Auto-redact sensitive info", href: "/guides/how-to-auto-redact-sensitive-info" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
