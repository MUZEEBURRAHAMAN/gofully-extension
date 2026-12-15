import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-record-a-chrome-tab-with-audio",
  metaTitle: "How to Record a Chrome Tab With Audio (Free, No Watermark)",
  metaDescription: "Record a single Chrome tab with its sound, your microphone, or both. Free, no watermark, no account. Steps for the audio options and what Chrome can and cannot share.",
  title: "How to Record a Chrome Tab With Audio (Tab Sound, Microphone or Both)",
  eyebrow: "Screen recording",
  lede: "Recording one tab keeps the rest of your screen out of the video, and it is the way to get the page's own sound. Here is how to set the audio up.",
  crumb: "Record a Chrome tab with audio",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Open GoFully, switch to Video, choose Record screen, keep Tab and system audio on and pick your microphone if you want your voice. Press Start recording, choose the tab in Chrome's share window and tick Also share tab audio. Stop and edit, then export an MP4.",
  image: { src: "/landing/record-2.webp", alt: "The GoFully New recording window with Screen, Screen + camera or Camera, a microphone picker, mic cleanup, a sound switch and a countdown" },
  steps: [
    { title: "Open the Video tab", body: "Click the GoFully icon, switch from Image to Video and choose Record screen." },
    { title: "Choose your audio", body: "Pick a microphone for your voice. Noise suppression and Echo cancellation are on by default. Leave Tab and system audio on to include the sound from the page, or turn it off for a silent tab." },
    { title: "Start recording", body: "Pick a countdown and press Start recording. Chrome opens its share window." },
    { title: "Share the tab and its audio", body: "Choose the Chrome Tab option, select your tab, and make sure Also share tab audio is ticked. Without it, Chrome shares the picture but not the sound." },
    { title: "Stop, edit and export", body: "Press Stop and edit. Trim the start and end, then export an MP4 or WebM. Sound has its own lane, so you can lower or mute the tab sound and keep your voice." },
  ],
  sections: [
    {
      title: "What audio you can get",
      cards: [
        { title: "Tab audio", body: "Sound the page plays, like a video, a call in the browser or a product demo, is available when you share a tab." },
        { title: "Your microphone", body: "Record your voice at the same time. Mic cleanup removes background noise and echo." },
        { title: "Whole-screen system audio", body: "This depends on Chrome and your system. Chrome offers it when you share an entire screen on Windows and ChromeOS, but not on macOS. If you are on a Mac, share a tab to get its sound." },
      ],
    },
    {
      title: "Tips for clean sound",
      cards: [
        { title: "Use headphones", body: "If the tab's sound comes from speakers, your microphone can pick it up as well and cause echo. Headphones prevent that." },
        { title: "Do a 10 second test", body: "Record a short clip first, play it back in the Video Studio and check both levels." },
        { title: "Mute what you do not want", body: "In the editor, the eye switches turn the sound or the picture off for any clip." },
      ],
    },
  ],
  faq: [
    ["How do I record a Chrome tab with sound?", "Use GoFully's Record screen, keep Tab and system audio on, choose the tab in Chrome's share window and tick Also share tab audio."],
    ["Why is there no sound in my recording?", "Usually Also share tab audio was not ticked in Chrome's share window, or Tab and system audio was off in GoFully. Check both and record a short test."],
    ["Can I record my voice and the tab's sound together?", "Yes. Pick a microphone and keep tab audio on. They are recorded together and you can balance them in the Video Studio."],
    ["Can I record system audio on a Mac?", "Chrome does not share whole-screen system audio on macOS. Sharing a single tab does include that tab's sound."],
    ["Is there a watermark or time limit?", "No. GoFully is free, with no watermark and no limit on length."],
  ],
  next: [
    { label: "Record your screen in Chrome", href: "/guides/how-to-record-your-screen-in-chrome" },
    { label: "Make a product demo with Auto zoom", href: "/guides/how-to-make-a-product-demo-video" },
    { label: "Free recorder with no watermark", href: "/guides/free-screen-recorder-for-chrome-no-watermark" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
