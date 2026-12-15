import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-make-a-3d-mockup-from-a-screenshot",
  metaTitle: "How to Make a 3D Mockup From a Screenshot (Free, in Chrome)",
  metaDescription: "Tilt a screenshot in perspective with GoFully's 3D mockup: Tilt X, Tilt Y, Rotate, Zoom and Pan, six presets from Flat to Hero, plus a background and frame. Free.",
  title: "How to Make a 3D Mockup From a Screenshot in Chrome (Tilt, Rotate and Presets)",
  eyebrow: "Beautify",
  lede: "A flat screenshot on a launch post is easy to scroll past. A tilted one with a background looks like a product shot.",
  crumb: "3D mockup from a screenshot",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Open your screenshot in GoFully's editor and click Beautify. Turn on the 3D mockup and use Tilt X, Tilt Y, Rotate, Zoom and Pan to angle it in perspective, or start from one of six presets from Flat to Hero. Add a background, padding and a window frame, then export a PNG.",
  image: { src: "/landing/beautify-1.webp", alt: "A screenshot of a customer page placed on a plain background in the GoFully Beautify editor" },
  steps: [
    { title: "Capture and open the editor", body: "Take a screenshot with GoFully and click Edit." },
    { title: "Click Beautify", body: "It is in the editor's top bar." },
    { title: "Start from a preset", body: "The 3D mockup has six presets, from Flat to Hero. Pick the one closest to the look you want." },
    { title: "Adjust the angle", body: "Use Tilt X and Tilt Y to turn the screenshot toward or away from the viewer, Rotate to spin it, and Zoom and Pan to frame it." },
    { title: "Set the scene", body: "Choose a gradient, a pattern, one of eight built-in wallpapers or your own image as the background. Add padding, a corner radius, a shadow or a window frame." },
    { title: "Export", body: "Save a PNG, or copy it to the clipboard. Save the look as a preset to reuse it next time." },
  ],
  sections: [
    {
      title: "Tips for a good mockup",
      cards: [
        { title: "Crop first", body: "Show only the part of the interface that matters. A crowded screenshot looks messy when tilted." },
        { title: "Keep the angle gentle", body: "A small tilt looks polished. A big one makes text hard to read." },
        { title: "Hide private data", body: "Blur or redact anything personal before you beautify, so it does not appear in a public post." },
      ],
    },
  ],
  faq: [
    ["How do I make a 3D mockup of a screenshot?", "In GoFully's editor, click Beautify and turn on the 3D mockup, then adjust Tilt X, Tilt Y, Rotate, Zoom and Pan, or start from a preset."],
    ["Do I need a design tool?", "No. Everything happens in the GoFully editor in your browser."],
    ["Can I save my settings?", "Yes. Save stores your settings as a preset you can reuse or share."],
    ["Does it upload my screenshot?", "No. Beautify runs on your device."],
    ["Is there a watermark?", "Only one you add yourself. GoFully adds none."],
  ],
  next: [
    { label: "Beautify screenshots for social media", href: "/guides/how-to-beautify-screenshots" },
    { label: "Save and share Beautify presets", href: "/guides/how-to-save-and-share-beautify-presets" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
