import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-recover-a-screen-recording-after-chrome-crashes",
  metaTitle: "How to Recover a Screen Recording After Chrome Crashes",
  metaDescription: "Chrome crashed or the window closed in the middle of a screen recording? GoFully saves each second on your device and offers to recover the take. How it works and its limits.",
  title: "How to Recover a Screen Recording After Chrome Crashes or the Window Closes",
  eyebrow: "Screen recording",
  lede: "There is nothing worse than losing a take you cannot repeat. GoFully writes the recording to your device as it goes, so a crash does not have to mean starting over.",
  crumb: "Recover a screen recording after a crash",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "GoFully saves your recording on your device every second while you record. If the browser crashes or the window closes before you press Stop, open the recorder or the Video Studio again and GoFully offers the recording to recover. Recover it, then edit and export as normal.",
  image: { src: "/landing/record-2.webp", alt: "The GoFully New recording window with Screen, Screen + camera or Camera, a microphone picker, mic cleanup, a sound switch and a countdown" },
  steps: [
    { title: "Do not clear browser data yet", body: "The saved pieces live in the extension's storage on your device. Clearing site data or removing the extension can delete them." },
    { title: "Reopen Chrome", body: "Start the browser again and sign back in if needed." },
    { title: "Open the recorder or the Video Studio", body: "Click the GoFully icon and switch to Video, or open the Video Studio." },
    { title: "Accept the recovery offer", body: "A bar offers the unfinished recording. Choose to recover it." },
    { title: "Edit and export", body: "The recovered take opens in the Video Studio. Trim the end, since the last second or so before the crash may be missing, then export as usual." },
  ],
  sections: [
    {
      title: "How it works",
      cards: [
        { title: "Saved every second", body: "While you record, the pieces are written to the extension's storage on your device, not held only in memory." },
        { title: "Removed on Stop or Discard", body: "When you stop or discard a recording, the temporary pieces are deleted. A discarded recording cannot be recovered." },
        { title: "Nothing is uploaded", body: "Recovery uses only what is stored on your device." },
      ],
    },
    {
      title: "Limits to know",
      cards: [
        { title: "You may lose the last moment", body: "Saving happens each second, so the final second or so before a crash may be missing." },
        { title: "Clearing data removes it", body: "If you clear the extension's storage or uninstall it before recovering, the saved pieces go with it." },
        { title: "Free space matters", body: "Recordings are limited by the free space on your device. Keep several gigabytes free for long recordings." },
      ],
    },
  ],
  faq: [
    ["Can I recover a screen recording after Chrome crashes?", "With GoFully, usually yes. It saves every second on your device and offers to recover the recording the next time you open the recorder or the Video Studio."],
    ["What if I closed the recording window by accident?", "The same recovery applies. Reopen the recorder or the Video Studio and accept the recovery offer."],
    ["Can I recover a recording I discarded?", "No. Discard deletes it, and GoFully asks you to confirm first."],
    ["Where is the recording stored while I record?", "In the extension's storage on your device. It is not uploaded."],
    ["Will I lose the last few seconds?", "Possibly the last second or so, since saving happens every second."],
  ],
  next: [
    { label: "Record your screen in Chrome", href: "/guides/how-to-record-your-screen-in-chrome" },
    { label: "Trim and edit a screen recording", href: "/guides/how-to-trim-and-edit-a-screen-recording" },
    { label: "Free recorder with no watermark", href: "/guides/free-screen-recorder-for-chrome-no-watermark" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
