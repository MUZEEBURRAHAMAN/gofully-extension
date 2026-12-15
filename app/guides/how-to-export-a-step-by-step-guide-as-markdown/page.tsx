import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-export-a-step-by-step-guide-as-markdown",
  metaTitle: "How to Export a Step-by-Step Guide as Markdown With Images",
  metaDescription: "Turn screenshots into a how-to guide and export it as Markdown plus images, or a PDF. A ZIP with guide.md and one JPG per step for GitHub, wikis and docs. Free in Chrome.",
  title: "How to Export a Step-by-Step Guide as Markdown (guide.md and One Image per Step)",
  eyebrow: "Workflow",
  lede: "Documentation teams live in Markdown. Capture the steps once and get a folder you can drop straight into a repository or a wiki.",
  crumb: "Export a guide as Markdown",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Capture each screen with GoFully, then in the editor open Export and choose Add to guide, or click Guide on the capture card. Open your guide from the popup, name it and write a line under each step, then click Markdown + images. You get a ZIP with guide.md and one JPG per step.",
  image: { src: "/landing/full-page-4.webp", alt: "A long full page capture shown as one image, 1280 by 4,056 pixels" },
  steps: [
    { title: "Capture the first screen", body: "Use any capture mode." },
    { title: "Add it to the guide", body: "In the editor, open Export and choose Add to guide, or click Guide on the capture card." },
    { title: "Repeat for each step", body: "A guide holds up to 30 steps." },
    { title: "Open the guide", body: "Click the list icon in the popup." },
    { title: "Name it and caption each step", body: "Write a line under each image. Use the arrows to reorder and the cross to delete a step." },
    { title: "Export", body: "Click Markdown + images for a ZIP, or Export PDF for a document." },
    { title: "Unzip into your docs", body: "Put guide.md and the images in your repository, wiki or docs folder." },
  ],
  sections: [
    {
      title: "What you get",
      cards: [
        { title: "guide.md", body: "A Markdown file with your title, your captions and links to each image." },
        { title: "One JPG per step", body: "Each step's screenshot, ready to commit alongside the Markdown." },
        { title: "A PDF option", body: "For people who want a document, not a folder." },
      ],
    },
    {
      title: "Good to know",
      cards: [
        { title: "Stored on your device", body: "The guide is kept on this device until you clear it. Nothing is uploaded." },
        { title: "Check each image for private data", body: "Blur or redact before you add a capture to the guide, since the exported images are what readers see." },
      ],
    },
  ],
  faq: [
    ["How do I export screenshots as Markdown?", "Add captures to a GoFully guide, write a caption under each, then click Markdown + images to get a ZIP with guide.md and one JPG per step."],
    ["How many steps can a guide have?", "Up to 30."],
    ["Can I export a PDF instead?", "Yes. Click Export PDF."],
    ["Where is the guide stored?", "On your device. Clear removes it."],
    ["Does it work for GitHub or a wiki?", "The ZIP holds plain Markdown and image files, so it fits any place that takes Markdown."],
  ],
  next: [
    { label: "Build a step-by-step guide", href: "/guides/how-to-make-a-step-by-step-guide-from-screenshots" },
    { label: "Write a bug report with screenshots", href: "/guides/how-to-write-a-bug-report-with-screenshots" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
