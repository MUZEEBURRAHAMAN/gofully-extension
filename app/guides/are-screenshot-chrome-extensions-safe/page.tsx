import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "are-screenshot-chrome-extensions-safe",
  metaTitle: "Are Screenshot Chrome Extensions Safe? Permissions Explained",
  metaDescription: "Are screenshot and screen recorder Chrome extensions safe? What each permission means, what to check before you install, and what GoFully asks for and why.",
  title: "Are Screenshot and Screen Recorder Chrome Extensions Safe? What the Permissions Mean",
  eyebrow: "Privacy and security",
  lede: "A screenshot tool sees what is on your screen, so it is fair to ask what it does with it. Here is how to judge any extension, and what GoFully asks for.",
  crumb: "Are screenshot extensions safe?",
  readTime: "6 min read",
  published: "2026-12-15",
  answer: "It depends on the extension. A safe one asks only for permissions it needs, explains each one, states what it does with your data, and keeps captures on your device. Before installing, check the publisher, the permission list, the privacy policy and the reviews. GoFully keeps captures and recordings on your device and uses no analytics.",
  image: { src: "/landing/region-1.webp", alt: "The GoFully popup over a long article, with a footer line saying it runs on your device" },
  steps: [
    { title: "Check who made it", body: "Open the Web Store page and look at the publisher, the support contact and the website. An anonymous publisher with no site is a warning sign." },
    { title: "Read the permissions", body: "On the Web Store page and at chrome://extensions under Details, see what it can access. Ask whether each permission fits what the tool does." },
    { title: "Read the privacy policy", body: "Look for where captures go. “Stays on your device” and “uploaded to our servers” are very different." },
    { title: "Check the reviews and recent updates", body: "Many recent reviews that sound alike, or no updates for years, are worth a second thought." },
    { title: "Prefer tools that work offline", body: "If a screenshot tool works with no internet connection, your captures cannot be going anywhere." },
    { title: "Restrict site access if you can", body: "In the extension's Details page you can set it to run only when you click it, or only on certain sites." },
  ],
  sections: [
    {
      title: "What GoFully asks for, and why",
      cards: [
        { title: "activeTab", body: "Lets GoFully read the current tab only when you click capture, not in the background." },
        { title: "tabs", body: "Coordinates a capture on the tab you started it on and reads its title and address for export. When you record a tab, it lists your open tabs once to find the one you shared." },
        { title: "scripting", body: "Runs the helper scripts that measure the page, handle sticky headers and stitch a full-page capture, only on the tab you are capturing. When you record a tab, a small script there notes clicks, the pointer path and shortcuts, never typed characters and nothing in password fields." },
        { title: "offscreen", body: "Runs image stitching and on-device text recognition in a background page, still on your machine." },
        { title: "downloads and storage", body: "Save exports to your Downloads folder, and keep your settings, history and recordings on your device. Nothing is synced to a server." },
        { title: "All sites", body: "Page tools and tab recording need to run on whatever site you are viewing when you start them. It is started by you per page, not a background scan." },
      ],
    },
    {
      title: "What GoFully does not do",
      cards: [
        { title: "No uploads", body: "Screenshots and recordings are not sent to any server." },
        { title: "No account", body: "There is nothing to sign in to." },
        { title: "No analytics or ads", body: "There are no analytics, usage tracking, ads or third-party trackers in the extension." },
      ],
    },
    {
      title: "How to see for yourself",
      cards: [
        { title: "Read the policies", body: "The privacy policy and security pages on this site list every permission and what is stored." },
        { title: "Check the source", body: "GoFully's code is on GitHub, so anyone can read what it does." },
        { title: "Test it offline", body: "Turn off your internet connection and capture a page. It still works, because nothing needs a server." },
      ],
    },
  ],
  faq: [
    ["Are screenshot extensions safe?", "Some are, some are not. Look for a named publisher, permissions that fit the job, a clear privacy policy that says captures stay on your device, and recent updates."],
    ["Can a screenshot extension see my passwords?", "An extension with access to a page can in principle see what is on it. That is why you should choose tools that explain their permissions and keep data on your device. GoFully's tab recorder notes nothing in password fields and never records typed characters."],
    ["Does GoFully upload my screenshots?", "No. Captures, OCR, redaction and recordings are made on your device and are not sent anywhere."],
    ["Why does GoFully ask for access to all sites?", "Because you can capture or record any site. The tools start only when you start them on a page, not in the background."],
    ["How do I check an extension's permissions?", "Open the extension's Web Store page, or go to chrome://extensions, click Details and look at the permissions and site access."],
    ["Is it open source?", "The GoFully code is on GitHub, linked from the About page."],
  ],
  next: [
    { label: "Privacy-first screenshot tools", href: "/guides/privacy-first-screenshot-tools" },
    { label: "Security and permissions", href: "/security" },
    { label: "Privacy policy", href: "/privacy" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
