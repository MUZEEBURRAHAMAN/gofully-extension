import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-record-your-screen-and-webcam-together",
  metaTitle: "How to Record Your Screen and Webcam Together in Chrome",
  metaDescription: "Record your screen and webcam at the same time in Chrome, then place your camera as a bubble, circle, side by side or full screen. Free, no watermark, no account.",
  title: "How to Record Your Screen and Webcam Together in Chrome (Free)",
  eyebrow: "Screen recording",
  lede: "A face in the corner makes a walkthrough feel personal. The trick is to record screen and camera as separate tracks, so you can place yourself afterwards.",
  crumb: "Record screen and webcam together",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Open GoFully, switch to Video and choose Screen + camera. Pick your camera and microphone, press Start recording and choose what to share. GoFully records your screen and camera as two tracks. Afterwards, in the Video Studio, choose a bubble, a circle, side by side or full screen, then export an MP4.",
  image: { src: "/landing/record-2.webp", alt: "The GoFully New recording window with Screen, Screen + camera or Camera, a microphone picker, mic cleanup, a sound switch and a countdown" },
  steps: [
    { title: "Open the Video tab", body: "Click the GoFully icon, switch from Image to Video and choose Screen + camera." },
    { title: "Set up camera and sound", body: "Pick your camera and microphone. Noise suppression and Echo cancellation are on by default. Chrome asks you to allow camera and microphone access." },
    { title: "Start recording", body: "Choose a countdown, press Start recording, then pick the tab, window or screen to share." },
    { title: "Talk and show", body: "Controls sit at the bottom of the screen: Pause, Restart, Discard and Stop and edit. A floating control keeps Pause and Stop in reach while you work in other tabs." },
    { title: "Place your camera", body: "In the Video Studio, choose a bubble, a circle, side by side or full screen. You can change the layout for part of the video, such as full screen for the intro and a bubble for the demo." },
    { title: "Polish and export", body: "Trim, add zooms, text or blur, choose a background, then export MP4 or WebM at 720p, 1080p or the original size, at 30 or 60 fps." },
  ],
  sections: [
    {
      title: "Tips for a good camera shot",
      cards: [
        { title: "Light your face from the front", body: "A window or lamp in front of you beats one behind you, which turns you into a silhouette." },
        { title: "Look at the lens when you introduce yourself", body: "Then look at the screen to demonstrate, and the viewer follows you." },
        { title: "Use headphones", body: "They stop your speakers feeding back into the microphone." },
        { title: "Close what you do not want seen", body: "Hide other tabs and notifications. Use Blur on page to cover private details on a recorded tab." },
      ],
    },
    {
      title: "Camera only, or screen only",
      cards: [
        { title: "Camera only", body: "Just you, talking. Good for a quick update or an intro." },
        { title: "Screen only", body: "Choose Record screen when you want no camera at all." },
      ],
    },
  ],
  faq: [
    ["How do I record my screen and webcam at the same time in Chrome?", "Use GoFully's Video tab and choose Screen + camera. It records both and lets you place your camera in the editor afterwards."],
    ["Can I move or resize the camera bubble afterwards?", "Yes. Your screen and camera are separate tracks, so you choose the layout in the Video Studio after recording, and can change it for part of the video."],
    ["Is there a time limit or watermark?", "No. GoFully adds no watermark and sets no limit on length."],
    ["Are my camera and microphone used all the time?", "Only while you record. Chrome asks for access each time, and recordings stay on your device."],
    ["Can I record just my camera?", "Yes. Choose Camera only."],
    ["Does it work for tutorials and demos?", "Yes. Record a tab to get Auto zoom on your clicks, then keep your camera as a bubble for a personal touch."],
  ],
  next: [
    { label: "Record your screen in Chrome", href: "/guides/how-to-record-your-screen-in-chrome" },
    { label: "Make a product demo with Auto zoom", href: "/guides/how-to-make-a-product-demo-video" },
    { label: "Free recorder with no watermark", href: "/guides/free-screen-recorder-for-chrome-no-watermark" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
