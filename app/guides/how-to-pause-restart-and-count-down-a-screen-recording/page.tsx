import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-pause-restart-and-count-down-a-screen-recording",
  metaTitle: "How to Pause, Restart and Count Down a Screen Recording in Chrome",
  metaDescription: "Use a countdown before you record, pause when you need a break, restart a bad take or discard it, all from slim controls. Free screen recording in Chrome.",
  title: "How to Pause, Restart and Count Down a Screen Recording in Chrome",
  eyebrow: "Screen recording",
  lede: "Good recordings are rarely one clean take. A countdown, a pause button and a quick restart make them easy to get right.",
  crumb: "Pause, restart and countdown",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "In GoFully's recording window, choose a countdown before you press Start recording. While you record, slim controls at the bottom of the screen give you Pause, Restart, Discard and Stop and edit. A floating control window keeps Pause and Stop in reach when you work in other tabs.",
  image: { src: "/landing/record-2.webp", alt: "The GoFully New recording window with Screen, Screen + camera or Camera, a microphone picker, mic cleanup, a sound switch and a countdown" },
  steps: [
    { title: "Open the Video tab", body: "Choose Record screen, Screen + camera or Camera only." },
    { title: "Pick a countdown", body: "The default is 3 seconds. Use it to get your hands off the mouse and your window ready." },
    { title: "Press Start recording", body: "Choose the tab, window or screen to share." },
    { title: "Pause when you need to", body: "Pause stops the recording without ending it. Resume when you are ready, and the gap is not in the video." },
    { title: "Restart or discard a bad take", body: "Restart begins again. Discard deletes the take, and asks you to confirm because it cannot be recovered." },
    { title: "Stop and edit", body: "Press Stop and edit, or Chrome's own Stop sharing bar. The recording opens in the Video Studio." },
  ],
  sections: [
    {
      title: "Tips for cleaner takes",
      cards: [
        { title: "Pause instead of rambling", body: "If you lose your place, pause, collect your thoughts and carry on." },
        { title: "Restart early", body: "If the first 20 seconds go wrong, restart at once instead of editing later." },
        { title: "Trim afterwards", body: "Any pause or false start left in can be cut in the Video Studio." },
      ],
    },
  ],
  faq: [
    ["Can I pause a screen recording in Chrome?", "Yes. GoFully has Pause on its recording controls, and a floating control window keeps it in reach."],
    ["How do I restart a recording?", "Use Restart on the controls to begin again."],
    ["Is there a countdown?", "Yes. Choose one before you press Start recording. The default is 3 seconds."],
    ["Can I recover a discarded recording?", "No. Discard deletes it, so GoFully asks you to confirm."],
    ["Does the paused part appear in the video?", "No."],
  ],
  next: [
    { label: "Record your screen in Chrome", href: "/guides/how-to-record-your-screen-in-chrome" },
    { label: "Trim and edit a screen recording", href: "/guides/how-to-trim-and-edit-a-screen-recording" },
    { label: "Recover a recording after a crash", href: "/guides/how-to-recover-a-screen-recording-after-chrome-crashes" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
