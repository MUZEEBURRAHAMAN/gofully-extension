import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-write-a-bug-report-with-screenshots",
  metaTitle: "How to Write a Bug Report With Screenshots and Annotations",
  metaDescription: "Write a bug report developers can act on: a clear title, steps, expected and actual results, and annotated screenshots with private data hidden. A free Chrome workflow.",
  title: "How to Write a Bug Report With Screenshots and Annotations (a Template Developers Like)",
  eyebrow: "QA and support",
  lede: "A good bug report lets someone reproduce the problem without asking you anything. The screenshot does half the work if it is marked up and free of private data.",
  crumb: "Write a bug report with screenshots",
  readTime: "5 min read",
  published: "2026-12-15",
  answer: "A useful bug report has a specific title, numbered steps, what you expected, what happened, and the environment. Add a screenshot with an arrow on the problem. In GoFully, capture the page, hide private data with Redact page, mark the issue with arrows and step numbers in the editor, then copy the image into your ticket.",
  image: { src: "/landing/region-1.webp", alt: "The GoFully popup over a long article, with Full page, Visible area, Selected area, Scrolling area, Element, Draw on page and Capture text" },
  steps: [
    { title: "Write a title that says what and where", body: "Name the page and the failure: “Checkout: Pay button does nothing after applying a coupon”. Avoid “Checkout broken”." },
    { title: "List the steps to reproduce", body: "Number each step from a clean start, such as “1. Add any item. 2. Apply code SAVE10. 3. Click Pay.” Someone else should be able to follow them without guessing." },
    { title: "State expected and actual results", body: "One line for each: “Expected: the payment page opens. Actual: nothing happens and no error shows.”" },
    { title: "Capture the problem", body: "Use Selected area or Element for one component, Visible area for what is on screen, or Full page when the layout bug runs down the page. Press the shortcut shown in the GoFully popup." },
    { title: "Hide private data first", body: "Choose Redact page before you capture to cover emails, card numbers, phone numbers and API keys on the live page. In the editor, blur or black out anything else." },
    { title: "Mark it up", body: "Open the editor and draw an arrow at the problem, add a short callout, and use numbered step badges if the issue happens in order. Crop to what matters." },
    { title: "Add the environment", body: "Browser and version, operating system, screen size, the account type, the date and time, and the page address. Say if it happens every time or sometimes." },
    { title: "Attach it", body: "Copy the image to your clipboard and paste it into the ticket, or save a PNG. For a multi-step bug, record a short video of it instead, or build a step-by-step guide from several captures." },
  ],
  sections: [
    {
      title: "Bug report template",
      cards: [
        { title: "Copy this into your ticket", body: "Title: [page]: [what fails]. Steps: 1… 2… 3… Expected: … Actual: … Environment: browser, OS, screen size, account, time. Frequency: always or sometimes. Screenshot: attached, with the problem marked." },
      ],
    },
    {
      title: "Screenshot habits that save a round of questions",
      cards: [
        { title: "Show enough context", body: "A crop of one button is hard to place. Include the page title or address bar so the reader knows where you are." },
        { title: "Point, do not circle everything", body: "One arrow or box on the actual problem. Too many marks hide it." },
        { title: "Capture the error text", body: "If an error message appears, include it in the image. If it is too small to read, GoFully can also copy the words out of the image." },
        { title: "Never share secrets", body: "Tokens, session IDs and customer details do not belong in a ticket. Cover them before you capture, not after." },
      ],
    },
  ],
  faq: [
    ["What should a bug report include?", "A specific title, numbered steps to reproduce, the expected result, the actual result, the environment (browser, OS, screen size) and a screenshot or short recording with the problem marked."],
    ["How do I annotate a screenshot for a bug report?", "Open the capture in GoFully's editor and add an arrow, a box or a callout on the problem, plus numbered step badges if the order matters."],
    ["How do I hide sensitive data in a bug report screenshot?", "Use Redact page before capturing to cover emails, card numbers, phone numbers and API keys on the live page, and blur or black out anything else in the editor."],
    ["Screenshot or video for a bug?", "A screenshot suits a visual or layout bug that is visible at one moment. A short recording suits a bug that depends on a sequence of clicks or on timing."],
    ["Can I capture the whole page for a layout bug?", "Yes. Full page captures the page from top to bottom as one image."],
    ["Does it connect to Jira or GitHub?", "No. GoFully gives you an image or a file to paste or attach wherever your tickets live. It has no integrations."],
  ],
  next: [
    { label: "The screenshot workflow for developers and QA", href: "/guides/screenshot-tool-for-developers-and-qa" },
    { label: "Blur or redact sensitive info", href: "/guides/how-to-blur-sensitive-info-in-screenshots" },
    { label: "Build a step-by-step guide", href: "/guides/how-to-make-a-step-by-step-guide-from-screenshots" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
