import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-take-a-high-resolution-screenshot-of-a-webpage",
  metaTitle: "How to Take a High-Resolution Screenshot of a Webpage (4K)",
  metaDescription: "Capture a sharp, high-resolution screenshot of a webpage in Chrome and export it at native resolution, 1080p or 4K UHD. Tips for crisp text. Free, nothing uploaded.",
  title: "How to Take a High-Resolution (4K) Screenshot of a Webpage in Chrome",
  eyebrow: "Capture tutorial",
  lede: "A blurry screenshot usually comes from a small window, a zoomed browser or a low export size. A few settings make it sharp.",
  crumb: "High-resolution screenshot of a webpage",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Capture at 100 percent browser zoom in a window as wide as the layout you want, then export from GoFully's editor at Native Resolution, 1080p HD or 4K UHD. Native resolution keeps the pixels as captured, and the editor preserves high-DPI detail. Save as PNG so text stays sharp.",
  image: { src: "/landing/full-page-4.webp", alt: "A long full page capture shown as one image, 1280 by 4,056 pixels" },
  steps: [
    { title: "Set browser zoom to 100 percent", body: "Press Ctrl+0, or Cmd+0 on a Mac. Zoomed-out pages have tiny text that will look soft in the image." },
    { title: "Make the window the width you want", body: "The page lays out to the window width, so a wider window gives a wider capture. For a mobile layout, narrow the window." },
    { title: "Capture", body: "Use Full page, or Selected area for a section. Wait for the page to finish loading first." },
    { title: "Open the editor", body: "Click Edit on the capture card. The editor zooms to 1000%, so you can check small text up close." },
    { title: "Choose the export size", body: "Save PNG at Native Resolution, 1080p HD or 4K UHD. Pick native to keep the captured pixels, or a larger size when a platform asks for a specific one." },
    { title: "Save as PNG", body: "PNG is lossless, so text and lines stay crisp. JPG and WebP are smaller but can soften fine detail." },
  ],
  sections: [
    {
      title: "Common reasons a screenshot looks soft",
      cards: [
        { title: "Browser zoom is not 100 percent", body: "Zooming out shrinks text into fewer pixels. Reset zoom before capturing." },
        { title: "Saved as JPG at low quality", body: "Compression blurs sharp edges. Use PNG for text." },
        { title: "Enlarged after the fact", body: "Scaling a small image up cannot add detail that was not captured. Capture at the size you need." },
        { title: "Pasted into a tool that shrinks it", body: "Some chat apps and documents compress images. Share the file itself when quality matters." },
      ],
    },
  ],
  faq: [
    ["How do I take a high-resolution screenshot of a webpage?", "Capture at 100 percent zoom, then export from GoFully's editor at Native Resolution, 1080p HD or 4K UHD, saved as PNG."],
    ["Can I export a 4K screenshot?", "Yes. The editor's Save PNG offers Native Resolution, 1080p HD and 4K UHD."],
    ["Does a bigger export add more detail?", "Not by itself. It makes the image larger, but detail comes from what was captured. Start from a sharp capture at 100 percent zoom."],
    ["Why is my screenshot blurry?", "Usually browser zoom is not 100 percent, the file is a low-quality JPG, or an app shrank the image when you pasted it."],
    ["What format is best for sharp text?", "PNG."],
  ],
  next: [
    { label: "PNG vs JPG vs WebP", href: "/guides/png-vs-jpg-vs-webp-for-screenshots" },
    { label: "Crop to an exact aspect ratio", href: "/guides/how-to-crop-a-screenshot-to-an-exact-aspect-ratio" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
