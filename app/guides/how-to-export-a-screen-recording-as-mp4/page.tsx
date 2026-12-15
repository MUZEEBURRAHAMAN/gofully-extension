import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-export-a-screen-recording-as-mp4",
  metaTitle: "How to Export a Screen Recording as MP4 (Free, No Watermark)",
  metaDescription: "Export a Chrome screen recording as an MP4 or WebM at 720p, 1080p or original size, 30 or 60 fps, with no watermark. Made on your device, with a size estimate first.",
  title: "How to Export a Screen Recording as an MP4 (or WebM) in Chrome",
  eyebrow: "Video Studio",
  lede: "Some apps will not open a WebM file. Here is how to get an MP4 and pick the size, frame rate and file name.",
  crumb: "Export a screen recording as MP4",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Edit your recording in GoFully's Video Studio, click Export, name the file and choose MP4 or WebM. Pick 720p, 1080p or the original size, and 30 or 60 frames per second. Check the preview and size estimate, then export. The file is made on your device and saved to Downloads.",
  image: { src: "/landing/record-4.webp", alt: "The Export dialog with a preview, the file name and settings" },
  steps: [
    { title: "Open the recording", body: "Stop a recording and it opens in the Video Studio. Earlier recordings are in My recordings." },
    { title: "Click Export", body: "The export dialog shows a preview, the file name and the settings." },
    { title: "Name the file", body: "Give it a name that makes sense in a folder, like product-tour-v2." },
    { title: "Choose the format", body: "MP4 plays on nearly every device and app. WebM is a good choice for the web and for Chrome itself." },
    { title: "Choose size and frame rate", body: "720p or 1080p for most uses, or the original size to keep full detail. 30 fps suits most screen recordings, 60 fps looks smoother for motion." },
    { title: "Check the estimate and export", body: "The size estimate tells you roughly how big the file will be. Press Export and GoFully makes the file on your device." },
  ],
  sections: [
    {
      title: "Which settings should I choose?",
      cards: [
        { title: "Sending by email or chat", body: "720p or 1080p at 30 fps keeps the file smaller. Check the size estimate against the limit of the app you are using." },
        { title: "A demo on your website or a changelog", body: "1080p, 30 or 60 fps. MP4 is the safest choice for compatibility." },
        { title: "Keeping the best quality", body: "Choose the original size. Files will be larger." },
      ],
    },
    {
      title: "Good to know",
      cards: [
        { title: "No watermark, no length limit", body: "The exported video is exactly what you edited." },
        { title: "Usually faster than real time", body: "Export typically takes a fraction of the recording's length, because it is made on your device." },
        { title: "Nothing is uploaded", body: "The file is created locally and saved through your browser's downloads." },
      ],
    },
  ],
  faq: [
    ["How do I export a screen recording as an MP4 in Chrome?", "Use GoFully's Video Studio: click Export, choose MP4, pick a size and frame rate, and export. The file is saved to your Downloads folder."],
    ["What is the difference between MP4 and WebM?", "MP4 plays on almost every device and app. WebM is an open web format that works well in browsers, but some editors and chat apps do not accept it."],
    ["Can I export in 1080p at 60 fps?", "Yes. You can choose 720p, 1080p or the original size, at 30 or 60 fps."],
    ["Does the export have a watermark?", "No. GoFully adds no watermark and sets no length limit."],
    ["How long does export take?", "Usually a fraction of the recording's length, because the file is made on your device. A longer or higher-quality video takes longer."],
    ["Is my video uploaded to export it?", "No. It is made on your device."],
  ],
  next: [
    { label: "Trim and edit a screen recording", href: "/guides/how-to-trim-and-edit-a-screen-recording" },
    { label: "Record your screen in Chrome", href: "/guides/how-to-record-your-screen-in-chrome" },
    { label: "Free recorder with no watermark", href: "/guides/free-screen-recorder-for-chrome-no-watermark" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
