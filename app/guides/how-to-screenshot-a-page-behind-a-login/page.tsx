import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-screenshot-a-page-behind-a-login",
  metaTitle: "How to Screenshot a Page Behind a Login (Dashboards, Admin, Intranets)",
  metaDescription: "Online screenshot tools cannot see pages that need a sign-in. A browser extension captures what you see, including dashboards and intranets, without sending the page anywhere.",
  title: "How to Screenshot a Page Behind a Login (Dashboards, Admin Panels and Intranets)",
  eyebrow: "Capture tutorial",
  lede: "A website screenshot service fetches the page from its own servers, so it cannot get past your sign-in. An extension works from inside your own browser.",
  crumb: "Screenshot a page behind a login",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Sign in as normal, open the page and capture it with a browser extension such as GoFully. It captures what your browser shows, so private dashboards, admin panels and intranet pages work. The capture is made on your device and is not sent to any server. Cover sensitive details first.",
  image: { src: "/landing/redact-page-1.webp", alt: "The GoFully popup on a customer dashboard, with Redact page beside Measure, Draw on page, Capture text, Scrolling area and Element" },
  steps: [
    { title: "Sign in and open the page", body: "Log in normally and go to the page you want." },
    { title: "Hide sensitive details", body: "Use Redact page to cover emails, card numbers, phone numbers and keys before you capture." },
    { title: "Capture", body: "Choose Full page, Visible area, Selected area or Element. For a panel that scrolls on its own, use Scrolling area." },
    { title: "Edit if needed", body: "Add arrows, text or extra blur in the editor." },
    { title: "Share carefully", body: "Check the image once before you send it. Dashboards often show more than you intend." },
  ],
  sections: [
    {
      title: "Why online tools fail here",
      cards: [
        { title: "They load the page themselves", body: "A web-based screenshot service opens the address from its own server. It is not signed in as you, so it sees the login page." },
        { title: "Sending a private page out is a risk", body: "Giving your login or page contents to a third party is something to avoid for company or customer data." },
        { title: "An extension sees what you see", body: "It captures inside your own signed-in browser tab, on your device." },
      ],
    },
    {
      title: "Check your company's rules",
      cards: [
        { title: "Some data should not be captured", body: "Customer records, health or financial data may have rules about screenshots. Check before you capture and share." },
      ],
    },
  ],
  faq: [
    ["Can I screenshot a page that needs a login?", "Yes, with a browser extension such as GoFully. It captures what your signed-in browser shows."],
    ["Why can't online screenshot tools capture my dashboard?", "They fetch the page from their own servers and are not signed in as you."],
    ["Is my page uploaded?", "No. GoFully captures on your device and uploads nothing."],
    ["How do I hide customer data first?", "Use Redact page to cover common private details, and click anything else to hide it."],
    ["Does it work for pages inside a company network?", "Yes, because it runs in your browser, which already has access."],
  ],
  next: [
    { label: "Hide private info before a screenshot", href: "/guides/how-to-hide-private-info-on-a-webpage-before-a-screenshot" },
    { label: "Are screenshot extensions safe?", href: "/guides/are-screenshot-chrome-extensions-safe" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
