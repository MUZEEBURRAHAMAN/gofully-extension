import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-add-a-window-frame-and-border-to-a-screenshot",
  metaTitle: "How to Add a Window Frame and Border to a Screenshot",
  metaDescription: "Give a screenshot padding, rounded corners, a shadow, a window frame and a colored border so it stands out on a white page. Free Beautify in GoFully, Chrome.",
  title: "How to Add a Window Frame, Border and Rounded Corners to a Screenshot",
  eyebrow: "Beautify",
  lede: "A screenshot with a white page inside a white document disappears. A little border and shadow gives it an edge.",
  crumb: "Window frame and border",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Open your screenshot in GoFully's editor and click Beautify. In Layout, set padding, corner radius, shadow and a window frame. In Border, pick a width and a color. Drag the image to move it and drag its corner to resize. Then export a PNG or copy it.",
  image: { src: "/landing/beautify-1.webp", alt: "A screenshot of a customer page placed on a plain background in the GoFully Beautify editor" },
  steps: [
    { title: "Open the screenshot in the editor", body: "Capture with GoFully and click Edit." },
    { title: "Click Beautify", body: "It is in the editor's top bar." },
    { title: "Set the layout", body: "Choose padding, corner radius and a shadow. Add a window frame if you want it to look like an app window." },
    { title: "Add a border", body: "In Border, pick a width and a color. A thin gray line separates a white screenshot from a white page." },
    { title: "Pick a background", body: "Use a gradient, pattern, wallpaper or plain color behind it." },
    { title: "Position and resize", body: "Drag the image to move it and drag its corner to resize. With an aspect ratio on, the nine-point grid decides where it sits." },
    { title: "Export", body: "Save a PNG or copy it. Save the look as a preset to reuse." },
  ],
  sections: [
    {
      title: "When to use what",
      cards: [
        { title: "Docs and help pages", body: "A thin border and small corner radius keep screenshots clear on white pages." },
        { title: "Social posts", body: "A background with padding and a shadow makes the image stand out in a feed." },
        { title: "Slides", body: "Use the same preset on every slide so they match." },
      ],
    },
  ],
  faq: [
    ["How do I add a border to a screenshot?", "In GoFully's editor, click Beautify and use Border to pick a width and a color."],
    ["Can I add rounded corners and a shadow?", "Yes. In Layout, set corner radius and shadow."],
    ["Can I make it look like an app window?", "Yes. Layout has a window frame option."],
    ["Can I reuse the same look?", "Yes. Save it as a preset."],
    ["Does it upload my screenshot?", "No. Beautify runs on your device."],
  ],
  next: [
    { label: "Beautify screenshots", href: "/guides/how-to-beautify-screenshots" },
    { label: "Save and share Beautify presets", href: "/guides/how-to-save-and-share-beautify-presets" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
