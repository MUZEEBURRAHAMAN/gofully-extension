import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-combine-screenshots-into-one-image",
  metaTitle: "How to Combine Multiple Screenshots Into One Image (Collage)",
  metaDescription: "Put several screenshots side by side or stacked in one image with GoFully's Beautify collage. Add a background and frame, then export. Free, in Chrome.",
  title: "How to Combine Multiple Screenshots Into One Image (Side by Side or Stacked)",
  eyebrow: "Beautify",
  lede: "Before and after, mobile and desktop, step one and step two. Two images in one frame make the comparison obvious.",
  crumb: "Combine screenshots into one image",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Open a screenshot in GoFully's editor, click Beautify and choose Collage. Add more images, then lay them out side by side or stacked. Add a background, padding and a frame, and export a single PNG. It is free and runs on your device.",
  image: { src: "/landing/beautify-1.webp", alt: "A screenshot of a customer page placed on a plain background in the GoFully Beautify editor" },
  steps: [
    { title: "Capture your screenshots", body: "Take each capture with GoFully. For a before and after, capture the old state first." },
    { title: "Open the first in the editor", body: "Click Edit on its capture card." },
    { title: "Click Beautify and choose Collage", body: "Add more images to it." },
    { title: "Pick the layout", body: "Lay the images out side by side or stacked." },
    { title: "Style it", body: "Add a background, padding, corner radius and shadow so the images sit together as one picture." },
    { title: "Export", body: "Save a PNG or copy it to the clipboard." },
  ],
  sections: [
    {
      title: "Good uses",
      cards: [
        { title: "Before and after", body: "Show a fix or a redesign at a glance." },
        { title: "Mobile and desktop", body: "Show the same page at two widths." },
        { title: "A short sequence", body: "Show two or three steps in one image. For longer sequences, use the step-by-step guide builder." },
      ],
    },
  ],
  faq: [
    ["How do I combine screenshots into one image?", "In GoFully's editor, click Beautify, choose Collage, add the images and lay them out side by side or stacked."],
    ["Can I add a background and frame to the collage?", "Yes. Collage works with the same backgrounds, padding, corners, shadow and frame as a single image."],
    ["How many steps can I turn into a document instead?", "The step-by-step guide builder gathers up to 30 captures with a caption under each, and exports a PDF or Markdown."],
    ["Does it upload my images?", "No. It runs on your device."],
  ],
  next: [
    { label: "Build a step-by-step guide", href: "/guides/how-to-make-a-step-by-step-guide-from-screenshots" },
    { label: "Beautify screenshots", href: "/guides/how-to-beautify-screenshots" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
