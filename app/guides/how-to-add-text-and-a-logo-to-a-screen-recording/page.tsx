import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-add-text-and-a-logo-to-a-screen-recording",
  metaTitle: "How to Add Text, a Logo and Callouts to a Screen Recording",
  metaDescription: "Add titles, text callouts, your logo and images to a screen recording with a free editor in Chrome. Each gets its own timeline lane. Export an MP4 with no watermark.",
  title: "How to Add Text, a Logo and Callouts to a Screen Recording",
  eyebrow: "Video Studio",
  lede: "A title, a label on the right button and your logo turn a raw recording into something you can send to a customer.",
  crumb: "Add text and a logo to a screen recording",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Open your recording in GoFully's Video Studio. Text, images and logos each get their own lane on the timeline. Add a text callout, place it, and stretch it across the seconds it should show. Add your logo as an image the same way. Then export an MP4 with no watermark.",
  image: { src: "/landing/record-3.webp", alt: "The Video Studio with a zoom, a text callout and the timeline lanes" },
  steps: [
    { title: "Open the recording", body: "Stop a recording and it opens in the Video Studio." },
    { title: "Add a text callout", body: "Add text and type it. Use it for a title at the start, or to label a button or a step." },
    { title: "Place and time it", body: "Drag the text where you want it on the picture and stretch it on the Text lane across the seconds it should be visible." },
    { title: "Add your logo", body: "Add an image and choose your logo file. Put it in a corner and let it run for the whole video, or just the intro." },
    { title: "Match your style", body: "Keep one font style and a couple of colors. Saved styles let a new recording start with the same look." },
    { title: "Preview and export", body: "Play it through once, then export an MP4 or WebM at 720p, 1080p or the original size." },
  ],
  sections: [
    {
      title: "What to write",
      cards: [
        { title: "A title that says what the video shows", body: "“How to export a report in 3 steps” beats “Demo”." },
        { title: "Short labels", body: "A few words on screen at the moment something happens." },
        { title: "A closing line", body: "Where to go next, such as a page address or an email." },
      ],
    },
    {
      title: "More ways to dress it up",
      cards: [
        { title: "Zooms and highlights", body: "Auto zoom follows your clicks. Click ripples and a cursor highlight show viewers where to look." },
        { title: "Blur boxes", body: "Cover anything private, and it stays put when the video zooms." },
        { title: "Backgrounds", body: "Twelve backgrounds or your own image, with padding, corners and a shadow." },
      ],
    },
  ],
  faq: [
    ["How do I add text to a screen recording?", "In GoFully's Video Studio, add a text callout, place it on the picture and stretch it across the seconds it should show."],
    ["Can I add my logo to a screen recording?", "Yes. Add it as an image and place it. Each of text, images, zooms and blur has its own lane."],
    ["Will the text stay readable when the video zooms?", "Place the text and check the zoomed sections in the preview. Keep it large and short."],
    ["Is the free version limited or watermarked?", "No. GoFully adds no watermark and sets no length limit."],
    ["Do I need an account?", "No. The editor runs in the extension, on your device."],
  ],
  next: [
    { label: "Make a recording for social media", href: "/guides/how-to-make-a-screen-recording-for-social-media" },
    { label: "Trim and edit a screen recording", href: "/guides/how-to-trim-and-edit-a-screen-recording" },
    { label: "Video Studio", href: "/features/video-editor" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
