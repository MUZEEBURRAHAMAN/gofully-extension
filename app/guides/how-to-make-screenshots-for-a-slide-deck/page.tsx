import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-make-screenshots-for-a-slide-deck",
  metaTitle: "How to Make Clean Screenshots for a Slide Deck or Presentation",
  metaDescription: "Capture, crop to 16:9, hide private data and frame screenshots so they look consistent in PowerPoint, Keynote or Google Slides. Free workflow in Chrome.",
  title: "How to Make Clean, Consistent Screenshots for a Slide Deck",
  eyebrow: "Workflow",
  lede: "Slides punish messy screenshots: tiny text, odd shapes and stray browser chrome. A few habits make them look intentional.",
  crumb: "Screenshots for a slide deck",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Capture the part that matters with Selected area or Element, hide private data first, crop to 16:9 in the editor, and use Beautify for a consistent background and frame. Save one preset and reuse it on every slide. Copy each image and paste it into your slide, or save PNGs.",
  image: { src: "/landing/beautify-1.webp", alt: "A screenshot of a customer page placed on a plain background in the GoFully Beautify editor" },
  steps: [
    { title: "Decide what each slide must show", body: "One idea per screenshot. Crop out everything else." },
    { title: "Capture only that part", body: "Use Selected area or Element so there is no browser chrome or sidebar." },
    { title: "Hide private data", body: "Use Redact page before capturing, or blur in the editor." },
    { title: "Crop to the slide shape", body: "Press X in the editor and choose 16:9, or 4:3 for older decks." },
    { title: "Add a consistent frame", body: "In Beautify choose a background, padding, corner radius and shadow, and save it as a preset." },
    { title: "Apply the preset to every screenshot", body: "The deck looks consistent without redoing the styling each time." },
    { title: "Paste into your slide", body: "Copy the image and paste it into PowerPoint, Keynote or Google Slides, or save PNGs and insert them." },
  ],
  sections: [
    {
      title: "Habits that make slides readable",
      cards: [
        { title: "Zoom in on the detail", body: "Text that is readable on your laptop can vanish when projected. Capture a tighter area." },
        { title: "Use arrows, not paragraphs", body: "A single arrow and a short callout beat a long caption." },
        { title: "Keep the same size and frame", body: "Presets keep every screenshot the same shape and style." },
        { title: "Use PNG for sharp text", body: "JPG can soften small text." },
      ],
    },
  ],
  faq: [
    ["What size should screenshots be for a slide?", "Match the slide's shape, usually 16:9. Crop to 16:9 in GoFully's editor so it fills the slide cleanly."],
    ["How do I make screenshots look consistent?", "Save a Beautify preset with your background, padding and frame, and apply it to every screenshot."],
    ["PNG or JPG for slides?", "PNG, which keeps text sharp."],
    ["How do I hide customer data in a screenshot for a deck?", "Use Redact page before capturing, or blur and black out in the editor."],
    ["Can I paste straight into Google Slides?", "Yes. Copy the capture and paste it into the slide."],
  ],
  next: [
    { label: "Crop to an exact aspect ratio", href: "/guides/how-to-crop-a-screenshot-to-an-exact-aspect-ratio" },
    { label: "Save and share Beautify presets", href: "/guides/how-to-save-and-share-beautify-presets" },
    { label: "PNG vs JPG vs WebP", href: "/guides/png-vs-jpg-vs-webp-for-screenshots" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
