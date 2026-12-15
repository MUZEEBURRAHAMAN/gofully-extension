import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "which-to-record-a-tab-a-window-or-the-whole-screen",
  metaTitle: "Record a Tab, a Window or the Whole Screen? How to Choose",
  metaDescription: "Should you record a browser tab, one window or your entire screen? What each option captures, which gets click effects and Auto zoom, and when to pick each.",
  title: "Record a Tab, a Window or the Whole Screen? How to Choose in Chrome",
  eyebrow: "Screen recording",
  lede: "Chrome asks what to share, and the choice changes what ends up in the video and what you can do with it afterwards.",
  crumb: "Tab, window or whole screen",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Record a tab when your demo happens in the browser: you get that tab's sound, click ripples, shortcut captions and Auto zoom. Record a window to show one desktop app. Record the whole screen when you move between several apps. Tab recordings are the cleanest because nothing else can appear.",
  image: { src: "/landing/record-2.webp", alt: "The GoFully New recording window with Screen, Screen + camera or Camera, a microphone picker, mic cleanup, a sound switch and a countdown" },
  steps: [
    { title: "Decide where the action happens", body: "All in one website or web app: a tab. In one desktop app: a window. Across several apps: the whole screen." },
    { title: "Open the Video tab in GoFully", body: "Choose Record screen, pick your sound and press Start recording." },
    { title: "Choose in Chrome's share window", body: "Chrome offers Chrome Tab, Window and Entire Screen. Pick the one you decided on." },
    { title: "Record, then edit", body: "Stop and edit opens the Video Studio, where tab recordings also offer click and key effects." },
  ],
  table: {
    title: "What each option gives you",
    head: ["", "Tab", "Window", "Entire screen"],
    rows: [
      ["Best for", "Web demos and walkthroughs", "One desktop app", "Switching between apps"],
      ["Click ripples, shortcut captions, Auto zoom", "Yes", "No", "No"],
      ["Sound", "The tab's sound, when you share it", "Depends on the system", "Depends on the system"],
      ["Other tabs and notifications", "Not shown", "Not shown", "Can appear"],
      ["Blur on page while recording", "Yes", "No", "No"],
    ],
    note: "Window and screen sound options depend on Chrome and your operating system. System audio for a whole-screen share is offered on Windows and ChromeOS but not on macOS.",
  },
  sections: [
    {
      title: "Tips",
      cards: [
        { title: "Prefer a tab when you can", body: "It cannot leak other tabs, bookmarks or notifications, and it unlocks the best editing effects." },
        { title: "Close what you do not need for a whole-screen recording", body: "Quit chat apps and turn on Do Not Disturb." },
        { title: "Do a 10 second test", body: "Check the picture and sound before the real take." },
      ],
    },
  ],
  faq: [
    ["Should I record a tab or the entire screen?", "Record a tab for browser demos, to get clean video, tab sound and Auto zoom. Record the entire screen only when you must switch between apps."],
    ["Why are there no click effects on my recording?", "Click and shortcut tracking works only in a recorded tab."],
    ["Can I record a window?", "Yes. Choose Window in Chrome's share window. You will not get the tab-only effects."],
    ["Which option protects my privacy best?", "A tab, since nothing outside it is recorded."],
    ["Can I change the choice after I start?", "No. Stop and start a new recording to share something different."],
  ],
  next: [
    { label: "Record a Chrome tab with audio", href: "/guides/how-to-record-a-chrome-tab-with-audio" },
    { label: "Show clicks and shortcuts in a recording", href: "/guides/how-to-show-keyboard-shortcuts-and-clicks-in-a-screen-recording" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
