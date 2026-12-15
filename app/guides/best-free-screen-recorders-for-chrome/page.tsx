import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "best-free-screen-recorders-for-chrome",
  metaTitle: "Best Free Screen Recorders for Chrome (2026)",
  metaDescription: "A fair comparison of free screen recorders for Chrome in 2026: GoFully, Loom and Screencastify. Limits, watermarks, accounts, editing and where videos are stored.",
  title: "Best Free Screen Recorders for Chrome in 2026 (Limits, Watermarks, Accounts)",
  eyebrow: "Comparison",
  lede: "The right free recorder depends on whether you need to share a link or keep a file. Here is how three popular choices compare, using the limits on their free plans.",
  crumb: "Best free screen recorders for Chrome",
  readTime: "5 min read",
  published: "2026-12-15",
  answer: "For a free recorder with no watermark, no time limit and no account, GoFully is the one that keeps everything on your device. Loom is best for share links and comments but caps free videos at 5 minutes. Screencastify suits classrooms, but its free plan has a watermark and 10 videos.",
  image: { src: "/landing/record-3.webp", alt: "The GoFully Video Studio with a zoom, a text callout and the timeline lanes" },
  steps: [
    { title: "Decide how you will share", body: "If viewers need a link, comments and view counts, pick a hosted tool such as Loom. If you only need a video file to send, upload or keep, a local recorder is simpler." },
    { title: "Check the free limits", body: "Look at the length cap, the video count and whether the free plan adds a watermark. These change, so read the pricing page before you rely on a tool." },
    { title: "Check where videos are stored", body: "A cloud recorder keeps your videos on its servers. A local one keeps them on your device. For private work, that matters." },
    { title: "Try a 30 second test", body: "Record a short clip with each, export it and see what the file looks like. It takes minutes and settles most doubts." },
  ],
  sections: [
    {
      title: "The three, in one line each",
      cards: [
        { title: "GoFully", body: "Free Chrome extension. Records a tab, window or screen with camera and mic, edits with auto zoom, text and blur, and exports MP4 or WebM on your device. No account, watermark or limit set. It has no share links." },
        { title: "Loom", body: "Best known for instant share links, comments and viewer analytics. The free Starter plan holds 25 videos of up to 5 minutes each and needs an account. Videos live in Loom's cloud." },
        { title: "Screencastify", body: "Popular in schools, with classroom features. The free plan allows 10 videos and adds a watermark, and it needs a sign-in." },
      ],
    },
  ],
  table: {
    title: "Side by side (free plans)",
    head: ["", "GoFully", "Loom", "Screencastify"],
    rows: [
      ["Price", "Free", "Free Starter plan", "Free plan"],
      ["Length limit", "None set", "5 minutes", "See their site"],
      ["Video count", "None set", "25", "10"],
      ["Watermark", "No", "See their site", "Yes"],
      ["Account", "Not needed", "Required", "Required"],
      ["Videos stored", "On your device", "Loom's cloud", "Screencastify and Google Drive"],
      ["Share link and comments", "No", "Yes", "See their site"],
      ["Auto zoom on clicks", "Yes", "Not offered", "Not stated"],
      ["Also takes screenshots", "Yes, full page, OCR and redaction", "No", "No"],
    ],
    note: "GoFully is our product. We took the other two from their free-plan terms as we last checked them, and plans change, so confirm before you decide.",
  },
  faq: [
    ["What is the best free screen recorder for Chrome?", "It depends on how you share. GoFully is best if you want no watermark, no time limit and no account. Loom is best if you need share links and comments."],
    ["Which free screen recorders have no watermark?", "GoFully adds none. Screencastify's free plan adds one. Check Loom's current plan page for its terms."],
    ["Is there a free recorder with no time limit?", "GoFully sets no limit on length. Loom's free plan caps videos at 5 minutes."],
    ["Do I need an account to record?", "Not with GoFully. Loom and Screencastify ask you to sign in."],
    ["Are my recordings private?", "With GoFully they stay on your device. A cloud recorder stores them on its servers, which is useful for sharing but a different privacy trade-off."],
  ],
  next: [
    { label: "GoFully vs Loom", href: "/alternatives/loom" },
    { label: "GoFully vs Screencastify", href: "/alternatives/screencastify" },
    { label: "Free recorder with no watermark", href: "/guides/free-screen-recorder-for-chrome-no-watermark" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
