import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-make-a-screen-recording-for-social-media",
  metaTitle: "How to Make a Screen Recording for Social Media (Vertical or Square)",
  metaDescription: "Turn a screen recording into a vertical, square or 4:5 video for LinkedIn, Instagram, TikTok or X. Add a background, round the corners and export an MP4. Free, no watermark.",
  title: "How to Make a Screen Recording for Social Media (Vertical, Square and 4:5)",
  eyebrow: "Video Studio",
  lede: "A wide screen recording looks tiny on a phone. Change the shape, add a background and zoom in so it fills the feed.",
  crumb: "Screen recording for social media",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Record in GoFully, then in the Video Studio choose a shape: 16:9 for wide, 9:16 for vertical, 1:1 for square or 4:5 for feed posts. Pick one of twelve backgrounds or your own image, set the padding, corners and shadow, add zooms and text, then export an MP4 at 1080p.",
  image: { src: "/landing/record-3.webp", alt: "The Video Studio with a zoom, a text callout and the timeline lanes" },
  steps: [
    { title: "Record a short take", body: "Keep it under a minute if you can. Record a tab so clicks can drive Auto zoom." },
    { title: "Pick the shape", body: "In the Video Studio choose 16:9, 9:16, 1:1 or 4:5. Use 9:16 for Stories, Reels, Shorts and TikTok, 1:1 or 4:5 for the main feed, and 16:9 for YouTube and X." },
    { title: "Choose a background", body: "Pick one of twelve backgrounds or use your own image. Set the padding, the corner radius and the shadow so the recording sits like a card." },
    { title: "Zoom in on what matters", body: "On a small phone screen, details disappear. Use Auto zoom or place your own zooms so the action fills the frame." },
    { title: "Add words", body: "Put a short title at the start and callouts on the key moment. Most feeds play without sound, so text carries the message." },
    { title: "Export", body: "Choose MP4 at 1080p, and 30 or 60 fps. Check the size estimate against the platform's upload limit." },
  ],
  sections: [
    {
      title: "Shapes at a glance",
      cards: [
        { title: "9:16 vertical", body: "Stories, Reels, Shorts, TikTok. Full-screen on a phone." },
        { title: "4:5 portrait", body: "Takes more of the feed than a square on Instagram and LinkedIn." },
        { title: "1:1 square", body: "Works everywhere, and is a safe choice for a mixed audience." },
        { title: "16:9 wide", body: "YouTube, X, websites and presentations." },
      ],
    },
    {
      title: "Tips",
      cards: [
        { title: "Hook in the first 2 seconds", body: "Start on the result, not on the setup. Trim anything before the first useful moment." },
        { title: "Keep the text big", body: "It has to be readable on a small screen." },
        { title: "Check each platform's current limits", body: "Maximum length and file size change. Look at the platform's own help page before you upload." },
      ],
    },
  ],
  faq: [
    ["How do I make a vertical video from a screen recording?", "Open the recording in GoFully's Video Studio and choose the 9:16 shape, then add a background and zooms and export an MP4."],
    ["Which video shapes can I export?", "16:9, 9:16, 1:1 and 4:5."],
    ["Can I add a background and rounded corners?", "Yes. Choose one of twelve backgrounds or your own image, with padding, corner radius and a shadow."],
    ["Is there a watermark?", "No. GoFully adds no watermark and sets no length limit."],
    ["Does it upload my video?", "No. Everything happens on your device."],
  ],
  next: [
    { label: "Add text and a logo to a recording", href: "/guides/how-to-add-text-and-a-logo-to-a-screen-recording" },
    { label: "Make a product demo with Auto zoom", href: "/guides/how-to-make-a-product-demo-video" },
    { label: "Export a recording as MP4", href: "/guides/how-to-export-a-screen-recording-as-mp4" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
