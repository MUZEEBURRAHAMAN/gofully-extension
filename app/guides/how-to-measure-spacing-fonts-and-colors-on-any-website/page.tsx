import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-measure-spacing-fonts-and-colors-on-any-website",
  metaTitle: "How to Measure Spacing, Fonts and Colors on Any Website",
  metaDescription: "Measure element sizes, padding, margin and the gap between two elements on any live website, check fonts and colors, and capture the specs. A free Chrome pixel ruler.",
  title: "How to Measure Spacing, Fonts and Colors on Any Website (Without DevTools)",
  eyebrow: "Measure",
  lede: "You do not need to open DevTools to see how big something is or how far apart two things are. Hover, click and read the numbers.",
  crumb: "Measure spacing, fonts and colors",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Open GoFully, choose Measure, then hover any element to see its size, padding, margin and text style. Click one element and hover another to see the gap between them. Drag for a free ruler, press C to pick a color as hex, and press S to save the page with the measurements drawn on.",
  image: { src: "/landing/measure-3.webp", alt: "Two cards measured on a live page, with the gap between them" },
  steps: [
    { title: "Open Measure", body: "Click the GoFully icon and pick Measure. A small toolbar appears on the page." },
    { title: "Hover to read an element", body: "Move over anything on the page. GoFully shows what it is, its size, its padding and margin, and its font, size and weight if it holds text." },
    { title: "Click two elements for the gap", body: "Click one element to keep it, then hover another. The distance between them is drawn and labelled, in CSS pixels." },
    { title: "Drag for a ruler", body: "Drag between any two points to measure a free distance. Hold Shift and drag to measure every element inside an area at once." },
    { title: "Save the specs", body: "Press S, or use the Capture specs button, to save the page with the measurements drawn on it. The toolbar is left out of the image." },
  ],
  sections: [
    {
      title: "What you can read",
      cards: [
        { title: "Size, padding and margin", body: "The numbers come from the page's own layout in CSS pixels, so they match what a designer or developer would set in code." },
        { title: "Text style", body: "Font, size and weight for any text you hover, handy when you want to match a style." },
        { title: "Borders and corners", body: "Border widths and corner radius at a glance." },
        { title: "Colors", body: "Press C to pick a color from anywhere on screen. It is copied as a hex code." },
      ],
    },
    {
      title: "Check a 4 or 8 px grid",
      cards: [
        { title: "Press G", body: "Every number that is not a multiple of 4 or 8 is flagged, so you can spot spacing that is off the grid." },
        { title: "New in GoFully 1.3", body: "The grid check, border and corner readout and Capture specs arrive with 1.3. If your store version is older, hovering, gaps, the ruler and the color picker are already there." },
      ],
    },
  ],
  faq: [
    ["How do I measure the distance between two elements on a website?", "Open Measure in GoFully, click the first element and hover the second. The gap is drawn between them in CSS pixels."],
    ["Is there a pixel ruler for Chrome?", "Yes. In Measure, drag between any two points for a free ruler."],
    ["How do I find the font and size of text on a page?", "Hover the text in Measure and its font, size and weight appear."],
    ["Do I need DevTools?", "No. Measure works on the live page from the GoFully popup."],
    ["Are the numbers accurate?", "They are read from the page's own layout in CSS pixels, so they match the code."],
    ["Does it send the page anywhere?", "No. Everything runs on your device."],
  ],
  next: [
    { label: "Pick a color from a webpage", href: "/guides/how-to-pick-a-color-from-a-webpage" },
    { label: "Measure feature", href: "/features/measure" },
    { label: "What is new in 1.3", href: "/roadmap" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
