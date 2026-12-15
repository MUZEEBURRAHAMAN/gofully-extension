import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-show-keyboard-shortcuts-and-clicks-in-a-screen-recording",
  metaTitle: "How to Show Keyboard Shortcuts and Clicks in a Screen Recording",
  metaDescription: "Add click ripples, a cursor highlight and on-screen keyboard shortcut captions like Cmd+K to a screen recording in Chrome. Free, and it never records what you type.",
  title: "How to Show Keyboard Shortcuts and Clicks in a Screen Recording",
  eyebrow: "Video Studio",
  lede: "Viewers cannot see what you pressed. Click ripples and shortcut captions show them, and the tool never records your typing.",
  crumb: "Show shortcuts and clicks in a recording",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Record a browser tab with GoFully. It notes your clicks, the pointer path and keyboard shortcuts in that tab. In the Video Studio, turn on click ripples, a cursor highlight and shortcut captions such as ⌘K. Typed characters are never recorded, and nothing is noted in password fields.",
  image: { src: "/landing/record-5.webp", alt: "The Video Studio zoomed in on a click, with the Clicks and keys controls" },
  steps: [
    { title: "Record a browser tab", body: "In GoFully's Video tab choose Record screen, and share a tab in Chrome's window. Click and shortcut tracking works for tab recordings." },
    { title: "Use the app as normal", body: "Click, press shortcuts like Cmd+K or Ctrl+S, and use keys such as Enter or Esc. GoFully notes them for the editor." },
    { title: "Open Clicks and keys in the Video Studio", body: "Stop the recording to open the Video Studio, and find the Clicks and keys controls." },
    { title: "Turn on what you need", body: "Click ripples show where you clicked, a cursor highlight helps viewers follow the pointer, and shortcut captions show the keys you pressed." },
    { title: "Add Auto zoom if you like", body: "Auto zoom turns your clicks into zooms that follow the cursor. You can edit or delete any of them." },
    { title: "Export", body: "Choose MP4 or WebM and export. The effects are part of the picture, so they play anywhere." },
  ],
  sections: [
    {
      title: "What is and is not recorded",
      cards: [
        { title: "Recorded", body: "Clicks, the pointer path, and shortcuts that use Cmd, Ctrl or Alt, plus a few named keys such as Enter, Esc, Tab and the arrows." },
        { title: "Never recorded", body: "Typed characters. Letters you type into a form, a message or a search box are not saved." },
        { title: "Nothing in password fields", body: "While the focus is in a password field, nothing at all is noted." },
        { title: "Stays on your device", body: "It is only used by the Video Studio, and it stops when the recorder disconnects." },
      ],
    },
    {
      title: "Good to know",
      cards: [
        { title: "Tab recordings only", body: "Whole-screen and window recordings do not get click tracking, because GoFully can only watch the tab you chose to share." },
        { title: "Positions are shares of the window", body: "Click positions are saved as a fraction of the page view, not as page content." },
      ],
    },
  ],
  faq: [
    ["How do I show keystrokes in a screen recording?", "Record a tab with GoFully and turn on shortcut captions in the Video Studio. It shows shortcuts such as Cmd+K and named keys, not typed letters."],
    ["Does it record what I type?", "No. Typed characters are never recorded, and nothing is noted while you are in a password field."],
    ["How do I add click effects to a screen recording?", "Record a tab, then turn on click ripples and a cursor highlight in the Video Studio's Clicks and keys controls."],
    ["Why are there no click effects on my whole-screen recording?", "Click tracking works only in the tab you share. Record a tab to get ripples, captions and Auto zoom."],
    ["Does it work on Mac and Windows?", "Yes. Captions use the key symbols for your system, such as ⌘ on a Mac and Ctrl on Windows."],
  ],
  next: [
    { label: "Make a product demo with Auto zoom", href: "/guides/how-to-make-a-product-demo-video" },
    { label: "Trim and edit a screen recording", href: "/guides/how-to-trim-and-edit-a-screen-recording" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
