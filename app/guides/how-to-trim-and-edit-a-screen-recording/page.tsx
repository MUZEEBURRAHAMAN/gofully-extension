import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-trim-and-edit-a-screen-recording",
  metaTitle: "How to Trim and Edit a Screen Recording for Free",
  metaDescription: "Trim, split, speed up and clean up a screen recording in Chrome with a free video editor. Cut mistakes, add text and blur, fix the sound and export an MP4. No account.",
  title: "How to Trim and Edit a Screen Recording (Cut Mistakes, Speed Up, Export)",
  eyebrow: "Video Studio",
  lede: "Nobody records a perfect take. Cut the false start and the long pauses, speed up the slow part and send something short.",
  crumb: "Trim and edit a screen recording",
  readTime: "5 min read",
  published: "2026-12-15",
  answer: "Stop a GoFully recording and it opens in the Video Studio. Trim the start and end, split the clip where you want a cut and delete the part you do not need. Speed up slow sections from 0.5x to 4x, add text or blur, then export an MP4 or WebM. It is free, with no watermark.",
  image: { src: "/landing/record-3.webp", alt: "The Video Studio with a zoom, a text callout and the timeline lanes" },
  steps: [
    { title: "Stop the recording", body: "Press Stop and edit, or Chrome's own Stop sharing bar. The recording opens in the Video Studio." },
    { title: "Trim the start and end", body: "Remove the seconds before you started talking and after you finished. Most recordings need only this." },
    { title: "Split and delete the middle", body: "Split the clip at a mistake or a long pause, then delete the piece you do not want. The gap closes." },
    { title: "Speed up the slow parts", body: "Pick a section such as a page loading or a progress bar and speed it up, anywhere from 0.5x to 4x." },
    { title: "Fix the sound", body: "Sound has its own lane. Lower or turn off the tab sound and keep your voice, or turn sound off for a section." },
    { title: "Cover what is private", body: "Add a blur or pixelate box over an email, a name or a key. It stays over what it hides, even when the video zooms." },
    { title: "Add a note or a title", body: "Text callouts, images and logos each get their own lane, so you can put a title at the start or a label on a button." },
    { title: "Export", body: "Name the file, choose MP4 or WebM, the resolution and the frame rate. The file is made on your device." },
  ],
  sections: [
    {
      title: "A short edit that works",
      cards: [
        { title: "Under two minutes", body: "People watch short videos to the end. Aim for the shortest version that still shows the whole idea." },
        { title: "Cut the first ten seconds of throat-clearing", body: "Start where the useful part begins. A title card can do the introducing." },
        { title: "Zoom in where it matters", body: "If you recorded a browser tab, Auto zoom can add zooms that follow your clicks." },
      ],
    },
  ],
  faq: [
    ["How do I trim a screen recording?", "Open it in GoFully's Video Studio and drag the start and end of the clip, then split and delete any part in the middle you do not need."],
    ["Can I speed up part of a recording?", "Yes. Choose a section and set its speed anywhere from 0.5x to 4x."],
    ["Can I remove the sound or keep only my voice?", "Yes. Sound has its own lane, with switches to turn sound or picture off for any part."],
    ["Can I blur something I recorded by mistake?", "Yes. Add a blur or pixelate box over it. It stays in place when the video zooms."],
    ["Is there a watermark or a length limit?", "No. GoFully adds no watermark and sets no length limit, and nothing is uploaded."],
    ["Do I need an account to edit?", "No. The Video Studio runs in the extension on your device, with no sign-in."],
  ],
  next: [
    { label: "Make a product demo with Auto zoom", href: "/guides/how-to-make-a-product-demo-video" },
    { label: "Export a screen recording as MP4", href: "/guides/how-to-export-a-screen-recording-as-mp4" },
    { label: "Video Studio", href: "/features/video-editor" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
