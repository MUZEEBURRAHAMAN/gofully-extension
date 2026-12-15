import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "free-screen-recorder-for-chrome-no-watermark",
  metaTitle: "Free Screen Recorder for Chrome: No Watermark, No Limit",
  metaDescription: "A free screen recorder for Chrome with no watermark, no time limit and no account. Record a tab, window or screen with camera and mic, edit it, and export an MP4.",
  title: "Free Screen Recorder for Chrome With No Watermark and No Time Limit",
  eyebrow: "Screen recording",
  lede: "Many free recorders add a watermark or stop after a few minutes. GoFully does neither, and it keeps your recordings on your device.",
  crumb: "Free screen recorder, no watermark",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "GoFully is a free Chrome extension that records a tab, a window or your whole screen, with your camera and microphone. It adds no watermark, sets no time limit and needs no account. Recordings stay on your device, and you can edit and export an MP4 or WebM.",
  image: { src: "/landing/record-2.webp", alt: "The GoFully New recording window: Screen, Screen + camera or Camera, microphone, mic cleanup, sound and countdown" },
  steps: [
    { title: "Install GoFully", body: "Add it from the Chrome Web Store. No sign-up." },
    { title: "Open the Video tab", body: "Click the GoFully icon, switch from Image to Video and choose Record screen, Screen + camera or Camera only." },
    { title: "Pick your sound and start", body: "Choose a microphone, keep noise suppression on, pick a countdown and press Start recording. Chrome asks which tab, window or screen to share." },
    { title: "Stop and edit", body: "Press Stop and edit. The Video Studio opens, where you can trim, add zooms, text and blur, and place your camera." },
    { title: "Export", body: "Choose MP4 or WebM, 720p, 1080p or original size, and 30 or 60 fps. The file is made on your device and saved to Downloads, with no watermark." },
  ],
  sections: [
    {
      title: "What free means here",
      cards: [
        { title: "No watermark", body: "Your video is exported as you edited it, with nothing added to the corner." },
        { title: "No time limit", body: "GoFully sets no limit on how long a recording is or how many you make. Your free disk space is the only limit." },
        { title: "No account", body: "There is nothing to sign up for or log in to. It works as soon as it is installed." },
        { title: "Nothing uploaded", body: "Recordings are stored in the extension on your device. There is no cloud copy unless you share the file yourself." },
        { title: "Crash-safe", body: "The recording is saved every second, so a crash or a closed window does not lose the take." },
      ],
    },
  ],
  table: {
    title: "Free plans compared",
    head: ["", "GoFully", "Loom (Starter)", "Screencastify (free)"],
    rows: [
      ["Time limit", "None set", "5 minutes per video", "See their site"],
      ["Video count", "None set", "25 videos", "10 videos"],
      ["Watermark", "No", "See their site", "Yes"],
      ["Account needed", "No", "Yes", "Yes"],
      ["Where videos live", "Your device", "Loom's cloud", "Screencastify and Google Drive"],
    ],
    note: "Competitor limits are from their free plans as we last checked them. Plans change, so confirm on each site. Loom and Screencastify also offer sharing links and team tools that GoFully does not.",
  },
  faq: [
    ["Is there a free screen recorder for Chrome with no watermark?", "Yes. GoFully records a tab, window or screen, adds no watermark, and has no time limit or account."],
    ["Is there a time limit on recordings?", "GoFully sets none. The only limit is the free space on your device."],
    ["Can I record my camera and microphone too?", "Yes. Choose Screen + camera, or Camera only. You can place your camera as a bubble, a circle, side by side or full screen in the editor."],
    ["Can I record the sound from a tab?", "Yes, for a tab, keep Tab and system audio on and tick Chrome's option to share the tab's audio."],
    ["What can I export?", "MP4 or WebM at 720p, 1080p or the original size, at 30 or 60 frames per second."],
    ["Can I share a link like Loom?", "No. GoFully saves a file on your device, which you can send or upload anywhere. It does not host videos."],
  ],
  next: [
    { label: "Record your screen in Chrome, step by step", href: "/guides/how-to-record-your-screen-in-chrome" },
    { label: "GoFully vs Loom", href: "/alternatives/loom" },
    { label: "GoFully vs Screencastify", href: "/alternatives/screencastify" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
