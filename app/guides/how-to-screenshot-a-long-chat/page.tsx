import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-screenshot-a-long-chat",
  metaTitle: "How to Screenshot a Long Chat (ChatGPT, Slack, WhatsApp Web)",
  metaDescription: "Capture a whole long conversation as one image in Chrome: ChatGPT, Slack, WhatsApp Web and more. Scroll-capture the chat panel, hide private details first. Free.",
  title: "How to Screenshot a Long Chat (ChatGPT, Slack, WhatsApp Web) as One Image",
  eyebrow: "Capture tutorial",
  lede: "A long conversation does not fit on one screen, and most chat apps scroll inside a panel, so a normal full page screenshot misses it. Here is how to capture the whole thread.",
  crumb: "Screenshot a long chat",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Chat apps scroll inside a panel, not the page. In Chrome, open GoFully and choose Scrolling area, then click the message panel. GoFully scrolls it and stitches the whole conversation into one image. Hide names and numbers first with Redact page, then copy or save the image.",
  image: { src: "/landing/element-1.webp", alt: "The GoFully popup with Scrolling area, described as a panel that scrolls, next to Full page, Element and Selected area" },
  steps: [
    { title: "Open the chat in Chrome", body: "ChatGPT, Slack, WhatsApp Web, Discord, Teams or a support inbox all work, as long as you open them in the browser." },
    { title: "Hide what should stay private", body: "Open GoFully, choose Redact page, and it covers emails, phone numbers, card numbers and API keys on the live page. Click any name or message you also want covered. Done restores the page." },
    { title: "Choose Scrolling area", body: "Click the GoFully icon and pick Scrolling area. Then click the message panel, the part that scrolls on its own." },
    { title: "Let it scroll", body: "GoFully moves through the conversation and stitches it into one tall image. If you only need part of it, scroll to where you want to start first." },
    { title: "Copy, save or mark up", body: "Copy it to the clipboard, save it as PNG, JPG, WebP or PDF, or open the editor to circle the important message or blur one more detail." },
  ],
  sections: [
    {
      title: "Good to know",
      cards: [
        { title: "Full page vs Scrolling area", body: "Full page scrolls the whole web page. Scrolling area scrolls one panel inside it, which is how chat windows work." },
        { title: "One message only", body: "Use Element to capture a single message, card or table cleanly, cropped exactly to its edges." },
        { title: "Private by default", body: "Capture, redaction and stitching all happen on your device. The conversation is not uploaded." },
        { title: "Ask before sharing others' messages", body: "A chat can hold other people's words and details. Cover names and anything personal before you share, and check your workplace's rules." },
      ],
    },
  ],
  faq: [
    ["How do I screenshot a long ChatGPT conversation?", "Open the chat in Chrome, choose Scrolling area in GoFully and click the conversation. It scrolls the panel and joins everything into one image you can copy or save."],
    ["How do I screenshot a whole WhatsApp Web chat?", "Use WhatsApp Web in Chrome, scroll to where you want to begin, then use Scrolling area on the message panel. Cover phone numbers and names first with Redact page."],
    ["Why does a normal full page screenshot cut my chat off?", "Chat apps keep the page still and scroll a panel inside it. A full page capture only sees the page, so it needs a tool that can scroll that inner panel."],
    ["Can I blur names before I share?", "Yes. Redact page covers common private details on the page before you capture, and the editor has blur, pixelate and black boxes for anything else."],
    ["Is it free?", "Yes, with no account, no watermark and no uploads."],
  ],
  next: [
    { label: "Capture a single element", href: "/guides/how-to-capture-a-single-element" },
    { label: "Blur or redact before you share", href: "/guides/how-to-blur-sensitive-info-in-screenshots" },
    { label: "Take a scrolling screenshot on Mac", href: "/guides/how-to-take-a-scrolling-screenshot-on-mac" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
