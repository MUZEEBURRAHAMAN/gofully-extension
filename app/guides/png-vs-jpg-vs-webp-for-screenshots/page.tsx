import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "png-vs-jpg-vs-webp-for-screenshots",
  metaTitle: "PNG vs JPG vs WebP for Screenshots: Which Should You Use?",
  metaDescription: "Which image format is best for screenshots: PNG, JPG, WebP or PDF? A plain guide to quality, file size and where each works, and how to save any of them with GoFully.",
  title: "PNG vs JPG vs WebP for Screenshots: Which Format Should You Save?",
  eyebrow: "Export",
  lede: "The right format keeps text sharp, keeps files small and opens everywhere. The wrong one makes text fuzzy or a file huge.",
  crumb: "PNG vs JPG vs WebP for screenshots",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Use PNG for most screenshots: it keeps text and sharp edges crisp, with no quality loss. Use JPG when the screenshot is mostly photos and you need a small file. Use WebP when you want a smaller file than PNG and the place you share it supports WebP. Use PDF for long pages and documents.",
  image: { src: "/landing/full-page-4.webp", alt: "A long full page capture shown as one image, 1280 by 4,056 pixels" },
  steps: [
    { title: "Is it mostly text, an interface or a diagram?", body: "Choose PNG. It is lossless, so letters, lines and flat colors stay sharp." },
    { title: "Is it mostly photographs?", body: "JPG works well and makes small files. Avoid it for screenshots full of small text, where it can leave fuzzy edges." },
    { title: "Do you want the smallest file that still looks good?", body: "Try WebP. It is usually smaller than PNG or JPG at similar quality." },
    { title: "Is the page long, or will it be printed or signed?", body: "Save a PDF. GoFully paginates a long capture across clean A4 pages." },
    { title: "Check where it is going", body: "Most chat apps and websites accept all three, but some older tools do not accept WebP. If in doubt, use PNG." },
  ],
  table: {
    title: "At a glance",
    head: ["Format", "Best for", "Quality", "File size", "Works in"],
    rows: [
      ["PNG", "Interfaces, text, diagrams", "Lossless", "Larger", "Everywhere"],
      ["JPG", "Photos, busy images", "Lossy", "Small", "Everywhere"],
      ["WebP", "Web use, smaller files", "Lossless or lossy", "Smallest", "Modern browsers and apps"],
      ["PDF", "Long pages, printing, sharing as a document", "Keeps the page as images", "Varies", "Everywhere"],
    ],
    note: "Sizes depend on the image. A screenshot with flat colors compresses very well as PNG, so the gap is often smaller than you expect.",
  },
  sections: [
    {
      title: "Saving in GoFully",
      cards: [
        { title: "From the capture card", body: "Use the PNG, JPG, WebP or PDF buttons on the card, or Copy to put a PNG on the clipboard." },
        { title: "In the editor", body: "Save PNG at native resolution, 1080p HD or 4K UHD, with quality control for JPG and WebP." },
        { title: "Pages that run long", body: "Choose PDF for a very tall page, since it is split into pages rather than one huge image." },
      ],
    },
  ],
  faq: [
    ["Is PNG or JPG better for screenshots?", "PNG, in most cases. It keeps text and edges sharp. JPG is better for photo-heavy images where file size matters."],
    ["Is WebP better than PNG?", "WebP files are usually smaller at similar quality, but PNG is supported everywhere. Use WebP when you know the place you share it accepts it."],
    ["Why does my JPG screenshot look blurry around text?", "JPG compresses by discarding detail, which shows up as fuzz around sharp edges. Save text-heavy screenshots as PNG."],
    ["What is best for a very long page?", "A PDF, which splits it across pages, or several PNGs. One extremely tall image can be heavy and hard to open."],
    ["Which format should I attach to a bug report?", "PNG. It keeps small text readable."],
  ],
  next: [
    { label: "Take a high-resolution screenshot", href: "/guides/how-to-take-a-high-resolution-screenshot-of-a-webpage" },
    { label: "Save a webpage as a PDF", href: "/guides/how-to-save-webpage-as-pdf" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
