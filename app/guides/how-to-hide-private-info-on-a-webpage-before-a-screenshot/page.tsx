import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-hide-private-info-on-a-webpage-before-a-screenshot",
  metaTitle: "How to Hide Private Info on a Webpage Before a Screenshot",
  metaDescription: "Cover emails, card numbers, phone numbers and API keys on a live page before you capture it, including full-page captures. Redact page in GoFully, free, nothing uploaded.",
  title: "How to Hide Private Info on a Webpage Before You Take a Screenshot",
  eyebrow: "Privacy",
  lede: "Blurring after the fact works, but it is easy to miss something. Covering the page first means the private parts never reach the image.",
  crumb: "Hide private info before a screenshot",
  readTime: "4 min read",
  published: "2026-12-15",
  answer: "Open GoFully and click Redact page. It covers emails, card numbers, phone numbers, ID numbers, IBANs, IP addresses and API keys in page text and form fields. Click anything else to hide it, choose Black boxes or Blur, then capture the visible area or the full page. Click Done and the page is restored.",
  image: { src: "/landing/redact-page-1.webp", alt: "The GoFully popup on a customer page, with Redact page and Measure beside Draw on page, Capture text, Scrolling area and Element" },
  steps: [
    { title: "Open the page", body: "Go to the page with the private details." },
    { title: "Click Redact page", body: "GoFully covers common patterns: emails, card numbers, phone numbers, ID numbers, IBANs, IP addresses and API keys, in the page text and in form fields." },
    { title: "Read the bar at the bottom", body: "It lists what was hidden, for example how many emails and card numbers." },
    { title: "Hide anything else", body: "Click any text or element to cover it. Click a cover to show what is under it. To hide part of a sentence, select it and press H." },
    { title: "Choose Black boxes or Blur", body: "Black boxes hide text completely. Blur can sometimes be read back on short words, so use black boxes for anything sensitive." },
    { title: "Capture", body: "Click Capture visible or Capture full page. Full-page captures work at any length, because the covers are part of the page." },
    { title: "Click Done", body: "Press Done or Esc. The page goes back exactly as it was." },
  ],
  sections: [
    {
      title: "What it finds and what it does not",
      cards: [
        { title: "Finds common patterns", body: "Emails, card numbers, phone numbers, ID numbers, IBANs, IP addresses and API keys." },
        { title: "Does not find names or addresses", body: "Click them to hide them yourself. Always look over the result before you share it." },
        { title: "Covers text that loads later", body: "Text that appears while Redact page is on, such as the next page of a feed, is covered as it arrives." },
        { title: "Runs on the page itself", body: "The matching happens in your browser and nothing is sent anywhere." },
      ],
    },
  ],
  faq: [
    ["How do I hide personal information before taking a screenshot?", "Use Redact page in GoFully. It covers emails, card numbers, phone numbers, ID numbers, IBANs, IP addresses and API keys on the live page, then you capture."],
    ["Does it work on a full page screenshot?", "Yes. The covers are part of the page while you capture, so a full-page capture of any length includes them."],
    ["Does it find names and addresses?", "No. Names and addresses are not found automatically. Click them to hide them."],
    ["Is blur safe for sensitive text?", "Blur can sometimes be read back on short words. Choose black boxes for anything sensitive."],
    ["Does it change the real page?", "No. The covers are temporary, and the page goes back exactly as it was when you click Done."],
  ],
  next: [
    { label: "Auto-redact sensitive info in a screenshot", href: "/guides/how-to-auto-redact-sensitive-info" },
    { label: "Blur or redact in screenshots", href: "/guides/how-to-blur-sensitive-info-in-screenshots" },
    { label: "Redact feature", href: "/features/redact" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
