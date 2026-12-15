import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-copy-a-screenshot-to-the-clipboard-in-chrome",
  metaTitle: "How to Copy a Screenshot to the Clipboard in Chrome (and Paste It)",
  metaDescription: "Copy a screenshot straight to your clipboard in Chrome and paste it into Slack, email, Jira, Figma or Notion. No file saved, no extra steps. Free with GoFully.",
  title: "How to Copy a Screenshot to the Clipboard in Chrome (and Paste It Anywhere)",
  eyebrow: "Capture tutorial",
  lede: "Most screenshots only need to go into a message. Skip the file in your Downloads folder and paste the image directly.",
  crumb: "Copy a screenshot to the clipboard",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Capture with GoFully, then click Copy on the capture card. The image goes to your clipboard as a PNG, ready to paste into Slack, Jira, Figma, Notion or an email. You can also set Settings so every capture is copied automatically, with no card and no file.",
  image: { src: "/landing/region-1.webp", alt: "The GoFully popup in Chrome, listing Full page, Visible area, Selected area, Scrolling area, Element, Draw on page and Capture text" },
  steps: [
    { title: "Capture", body: "Use any mode: Full page, Visible area, Selected area, Element or Scrolling area." },
    { title: "Click Copy", body: "The capture appears in a card in the top right of the page. Click Copy." },
    { title: "Paste", body: "Press Ctrl+V, or Cmd+V on a Mac, in Slack, Gmail, Jira, Figma, Notion or any app that accepts pasted images." },
    { title: "Skip the card next time", body: "Open Settings and choose what happens in After a capture. Pick Copy to the clipboard and every capture is copied the moment you take it." },
  ],
  sections: [
    {
      title: "Other things to do from the card",
      cards: [
        { title: "Save", body: "Save as PNG, JPG, WebP or PDF." },
        { title: "Edit", body: "Open the editor to add arrows, text and blur first. Copy the finished image from there." },
        { title: "Pin", body: "Pin the capture on the page as a floating reference." },
      ],
    },
    {
      title: "If paste does not work",
      cards: [
        { title: "Some apps only accept files", body: "If an app will not take a pasted image, save the capture and attach the file instead." },
        { title: "Check what is on the clipboard", body: "Copying text or another image afterwards replaces the screenshot. Paste straight after you copy." },
        { title: "Very large images", body: "A tall full page capture can be heavy for some apps. Save it as a file or a PDF if pasting fails." },
      ],
    },
  ],
  faq: [
    ["How do I copy a screenshot to the clipboard in Chrome?", "Capture with GoFully and click Copy on the capture card, then paste it where you need it."],
    ["Can every screenshot be copied automatically?", "Yes. In Settings, set After a capture to copy to the clipboard."],
    ["What format is the copied image?", "A PNG."],
    ["Does a file get saved?", "Not when you copy. Nothing is written to your Downloads folder unless you save."],
    ["Is the image sent anywhere when I copy?", "No. It goes to your clipboard on your device."],
  ],
  next: [
    { label: "Annotate a screenshot in Chrome", href: "/guides/how-to-annotate-a-screenshot-in-chrome" },
    { label: "Keyboard shortcuts for capture", href: "/guides/custom-keyboard-shortcuts-for-screen-capture" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
