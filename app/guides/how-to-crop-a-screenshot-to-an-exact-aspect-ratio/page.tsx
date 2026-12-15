import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-crop-a-screenshot-to-an-exact-aspect-ratio",
  metaTitle: "How to Crop a Screenshot to an Exact Aspect Ratio (16:9, 1:1, 9:16)",
  metaDescription: "Crop a screenshot to 1:1, 4:3, 3:2, 16:9 or 9:16 in Chrome, nudge the box with the arrow keys, and keep your annotations editable. Free cropping tool, nothing uploaded.",
  title: "How to Crop a Screenshot to an Exact Aspect Ratio (1:1, 16:9, 9:16 and More)",
  eyebrow: "Editor",
  lede: "Social posts, slides and thumbnails each want a particular shape. Crop to the ratio instead of guessing by eye.",
  crumb: "Crop a screenshot to an aspect ratio",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Open your screenshot in the GoFully editor and press X to open the Cropping Studio. Choose a preset: Free, Original, 1:1, 4:3, 3:2, 16:9, 9:16 or others. Drag the box, nudge it with the arrow keys, and apply. Your annotations move with the image and stay editable.",
  image: { src: "/landing/full-page-4.webp", alt: "A long full page capture shown as one image, 1280 by 4,056 pixels" },
  steps: [
    { title: "Open the screenshot in the editor", body: "Capture with GoFully and click Edit on the capture card, or open an image in the editor." },
    { title: "Press X", body: "This opens the Cropping Studio." },
    { title: "Pick a ratio", body: "Choose Free for any shape, Original to keep the current ratio, or a preset such as 1:1, 4:3, 3:2, 16:9 or 9:16." },
    { title: "Place the box", body: "Drag the box over the part you want to keep and resize it. Nudge it a pixel at a time with the arrow keys." },
    { title: "Apply and check", body: "Apply the crop. If it is not right, Undo and Redo bring back the previous size." },
    { title: "Save or copy", body: "Copy the image, or save it as PNG, JPG, WebP or PDF." },
  ],
  sections: [
    {
      title: "Which ratio for what",
      cards: [
        { title: "1:1 square", body: "Profile pictures, grid posts and avatars." },
        { title: "16:9", body: "Slides, YouTube thumbnails, link previews and video frames." },
        { title: "9:16", body: "Stories, Reels, Shorts and phone wallpapers." },
        { title: "4:3 and 3:2", body: "Presentations, documents and photo-style crops." },
      ],
    },
    {
      title: "Good to know",
      cards: [
        { title: "Annotations stay editable", body: "Arrows, text and shapes move with the image when you crop, so you can still change them afterwards." },
        { title: "Crop out private parts", body: "Cropping removes pixels from the exported image, but blur anything sensitive that stays in the picture." },
        { title: "Want a frame or background", body: "Use Beautify to add padding, a background and a window frame once you have the crop." },
      ],
    },
  ],
  faq: [
    ["How do I crop a screenshot to 16:9?", "In GoFully's editor, press X to open the Cropping Studio and choose the 16:9 preset, then position the box and apply."],
    ["Which aspect ratios are available?", "Free, Original, 1:1, 4:3, 3:2, 16:9 and 9:16, along with other presets."],
    ["Can I move the crop box precisely?", "Yes. Nudge it with the arrow keys."],
    ["What happens to my arrows and text when I crop?", "They move with the image and stay editable."],
    ["Can I undo a crop?", "Yes. Undo and Redo bring back the previous size."],
  ],
  next: [
    { label: "Annotate a screenshot in Chrome", href: "/guides/how-to-annotate-a-screenshot-in-chrome" },
    { label: "Beautify screenshots for social media", href: "/guides/how-to-beautify-screenshots" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
