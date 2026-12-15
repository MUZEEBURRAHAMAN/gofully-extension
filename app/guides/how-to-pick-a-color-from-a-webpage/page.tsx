import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-pick-a-color-from-a-webpage",
  metaTitle: "How to Pick a Color From a Webpage (Hex Code, Free)",
  metaDescription: "Pick any color from any webpage or image in Chrome and copy it as a hex code in one click. No DevTools, no account. Free color picker built into GoFully.",
  title: "How to Pick a Color From Any Webpage and Copy the Hex Code",
  eyebrow: "Measure",
  lede: "Need the exact color of a button, a logo or a background? Point at it, click, and the hex code is on your clipboard.",
  crumb: "Pick a color from a webpage",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Open GoFully, choose Measure and press C, or click the color picker button. Click any pixel on screen, on a webpage or in an image. The color is copied as a hex code like #1A73E8. Shift-click a saved swatch to copy it as RGB.",
  image: { src: "/landing/measure-4.webp", alt: "Elements measured on a live page with their sizes and gaps" },
  steps: [
    { title: "Open Measure", body: "Click the GoFully icon and pick Measure." },
    { title: "Start the color picker", body: "Press C, or click the color picker button on the toolbar. Chrome's screen color picker opens." },
    { title: "Click a color", body: "Move over the page and click the pixel you want. It can be text, a button, a logo or part of an image." },
    { title: "Paste it", body: "The color is copied as hex. Colors you picked show as swatches on the toolbar, and clicking a swatch copies it again. Shift-click a swatch for RGB." },
  ],
  sections: [
    {
      title: "Good to know",
      cards: [
        { title: "Chrome only", body: "The picker uses Chrome's own screen color picker, so it works in Chrome and in Chromium browsers that include it." },
        { title: "Exact pixel, not the design token", body: "You get the color the screen shows. A semi-transparent layer or an image can make that differ from the CSS value, so check the stylesheet if you need the token." },
        { title: "Any pixel counts", body: "It reads what is on screen, so it works on images, videos and PDFs open in the browser as well as page elements." },
      ],
    },
  ],
  faq: [
    ["How do I get the hex code of a color on a website?", "Use Measure in GoFully, press C and click the color. It is copied as a hex code."],
    ["Can I pick a color from an image?", "Yes. The picker reads any pixel on screen, so it works on images and videos as well as page elements."],
    ["How do I copy RGB instead of hex?", "Pick the color first, then Shift-click its swatch on the Measure toolbar."],
    ["Is there a color picker built into Chrome?", "Chrome has an EyeDropper tool that extensions use, and DevTools has one in its style pane. GoFully puts it one keypress away without opening DevTools."],
    ["Is it free?", "Yes, with no account and nothing uploaded."],
  ],
  next: [
    { label: "Measure spacing, fonts and colors", href: "/guides/how-to-measure-spacing-fonts-and-colors-on-any-website" },
    { label: "Measure feature", href: "/features/measure" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
