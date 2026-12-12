// Use-case pages: one entry per page under /use-cases. Each page shows the jobs a role does with GoFully and links
// to the feature pages for detail. Claims come from components/features/data.ts and the release notes; nothing new.

export type Job = { title: string; body: string; tools: Array<{ label: string; href: string }>; img: string; alt: string };
export type UseCase = {
  slug: string;
  who: string; // "Developers and QA"
  note: string;
  metaTitle: string;
  metaDescription: string;
  title: string;
  titleGrey: string;
  sub: string;
  hero: { img: string; alt: string };
  jobs: Job[];
  flow: Array<{ title: string; body: string }>;
  faq: Array<[string, string]>;
  guide?: { label: string; href: string };
};

const F = {
  full: { label: "Full page screenshot", href: "/features/full-page-screenshot" },
  rec: { label: "Screen recorder", href: "/features/screen-recorder" },
  edit: { label: "Video Studio", href: "/features/video-editor" },
  redact: { label: "Redact page", href: "/features/redact" },
  draw: { label: "Annotate", href: "/features/annotate" },
  measure: { label: "Measure", href: "/features/measure" },
  ocr: { label: "Text from images", href: "/features/text-from-images" },
};

export const USE_CASES: UseCase[] = [
  {
    slug: "developers-and-qa",
    who: "Developers and QA",
    note: "Bug reports anyone can follow",
    metaTitle: "Screenshot Tool for Developers and QA Teams",
    metaDescription: "Capture the exact element, record the bug with every click shown, and mark up what went wrong. Free, on your device, with no account.",
    title: "Bug reports",
    titleGrey: " anyone can follow.",
    sub: "Capture the exact element, record the steps with every click shown, and point at what broke. Then paste it straight into the ticket.",
    hero: { img: "/landing/win/element-2.webp", alt: "One card on a page selected for capture, with its size shown" },
    jobs: [
      {
        title: "Record the steps, with every click",
        body: "Record the tab while you reproduce the bug. Clicks show as ripples and shortcuts as captions, so whoever fixes it sees exactly what you did.",
        tools: [F.rec, F.edit],
        img: "/landing/win/record-5.webp", alt: "The Video Studio showing click ripples and the Clicks and keys controls",
      },
      {
        title: "Capture just the broken part",
        body: "Pick one element and step up to its parent with the arrow keys. Or capture the whole page when the layout is the problem.",
        tools: [F.full],
        img: "/landing/win/full-page-2.webp", alt: "The GoFully popup listing its capture modes",
      },
      {
        title: "Point at it",
        body: "Draw on the live page, then capture it with your arrows and notes in place. Hide test data and keys before it goes in a ticket.",
        tools: [F.draw, F.redact],
        img: "/landing/win/draw-3.webp", alt: "An arrow and a note drawn on a live page",
      },
    ],
    flow: [
      { title: "Reproduce", body: "Record the tab while you click through the bug." },
      { title: "Trim", body: "Cut the dead time and speed up the slow parts." },
      { title: "Share", body: "Export an MP4 or copy a screenshot into the ticket." },
    ],
    faq: [
      ["Does recording note what I type?", "No. Only shortcuts with ⌘, Ctrl or Alt and named keys like Enter are noted, never typed characters, and nothing in password fields."],
      ["Can I capture one component?", "Yes. Use Element: hover, use the arrow keys to pick a parent or child, and click."],
      ["Where do recordings go?", "They stay on your device until you export them. Nothing is uploaded."],
    ],
    guide: { label: "Screenshot tools for developers and QA", href: "/guides/screenshot-tool-for-developers-and-qa" },
  },
  {
    slug: "designers",
    who: "Designers",
    note: "Check the build against the design",
    metaTitle: "Measure and Capture Tool for Designers",
    metaDescription: "Measure sizes, gaps and colors on the live build, check a 4 or 8 px grid, and keep whole-page references. Free, on your device.",
    title: "Check the build",
    titleGrey: " against the design.",
    sub: "Measure spacing and colors on the live site, catch values that are off the grid, and keep whole pages as references.",
    hero: { img: "/landing/win/measure-3.webp", alt: "Two cards measured on a live page, with the gap between them" },
    jobs: [
      {
        title: "Measure the live build",
        body: "Hover any element for its size, padding, margin and text style. Click two for the gap between them, and pick any color on screen.",
        tools: [F.measure],
        img: "/landing/win/measure-4.webp", alt: "Elements measured on a live page with their sizes and gaps",
      },
      {
        title: "Keep whole-page references",
        body: "Capture a full page in one image, with sticky headers shown once, for moodboards, audits and before-and-after.",
        tools: [F.full],
        img: "/landing/win/full-page-3.webp", alt: "GoFully capturing a long page",
      },
      {
        title: "Mark up feedback",
        body: "Circle, point and add notes right on the page, then capture it. Add a background or frame before you share it.",
        tools: [F.draw],
        img: "/landing/win/draw-3.webp", alt: "Notes and arrows drawn on a live page",
      },
    ],
    flow: [
      { title: "Open the build", body: "Any page, staging or live." },
      { title: "Measure", body: "Check spacing, sizes and colors; run the grid check." },
      { title: "Capture specs", body: "Save the page with the measurements drawn on." },
    ],
    faq: [
      ["Are the numbers in CSS pixels?", "Yes. They match what a designer or developer would set."],
      ["What does the grid check do?", "It checks spacing against a 4 or 8 px grid and points out values that are off it."],
      ["Can I share the measurements?", "Yes. Capture specs saves the page with the measurements drawn on."],
    ],
    guide: { label: "How to beautify screenshots", href: "/guides/how-to-beautify-screenshots" },
  },
  {
    slug: "support",
    who: "Support teams",
    note: "Answers with pictures, minus private data",
    metaTitle: "Screenshots and Videos for Support Teams",
    metaDescription: "Hide customer emails, card numbers and keys before you capture, record a quick how-to video, and build step-by-step guides. Free, on your device.",
    title: "Show the answer,",
    titleGrey: " hide the customer.",
    sub: "Cover private details on the page before you capture, record a quick how-to, and turn a few screenshots into a step-by-step guide.",
    hero: { img: "/landing/win/redact-page-2.webp", alt: "A customer page with the email, card number and API key covered" },
    jobs: [
      {
        title: "Hide customer details first",
        body: "Redact page covers emails, card, phone and ID numbers and API keys on the live page. Click anything else to hide it too.",
        tools: [F.redact],
        img: "/landing/win/redact-page-3.webp", alt: "Private details covered on a live page with the Redact page bar",
      },
      {
        title: "Send a quick how-to video",
        body: "Record your screen with your voice, trim it, and send an MP4. No account for you or the customer.",
        tools: [F.rec, F.edit],
        img: "/landing/win/record-2.webp", alt: "The New recording window with microphone and countdown",
      },
      {
        title: "Reply faster",
        body: "Recent captures wait in a stack in the corner. Copy one straight into the reply.",
        tools: [F.full],
        img: "/landing/win/stack-1.webp", alt: "The capture card in the corner of a page, with copy and save buttons",
      },
    ],
    flow: [
      { title: "Redact", body: "Hide the customer’s details on the page." },
      { title: "Capture or record", body: "A screenshot for a quick answer, a video for a longer one." },
      { title: "Paste it in", body: "Copy it into the reply, or save a file." },
    ],
    faq: [
      ["Can I build a step-by-step guide?", "Yes. Gather up to 30 captures, write a line under each, then export a PDF or a Markdown ZIP."],
      ["Does the customer need an account to watch?", "No. You export a normal MP4 file and send it however you like."],
      ["Is customer data uploaded?", "No. Capturing, redacting and recording all happen in your browser."],
    ],
    guide: { label: "Make a step-by-step guide from screenshots", href: "/guides/how-to-make-a-step-by-step-guide-from-screenshots" },
  },
  {
    slug: "product-and-marketing",
    who: "Product and marketing",
    note: "Demos and visuals without a video team",
    metaTitle: "Product Demo Videos in Chrome",
    metaDescription: "Record a walkthrough and turn it into a polished demo: zooms that follow your clicks, text, your logo, camera layouts and backgrounds. Export MP4, no watermark.",
    title: "Product demos,",
    titleGrey: " without a video team.",
    sub: "Record a walkthrough, let Auto zoom follow your clicks, add a title and your logo, and export an MP4 for the launch, the changelog or a sales email.",
    hero: { img: "/landing/win/record-3.webp", alt: "A demo being edited in the Video Studio" },
    jobs: [
      {
        title: "Zooms that follow your clicks",
        body: "Record the tab and turn on Auto zoom. Every click gets a zoom that follows your cursor, with ripples and shortcut captions.",
        tools: [F.rec, F.edit],
        img: "/landing/win/record-5.webp", alt: "The Video Studio zoomed in on a click",
      },
      {
        title: "Put yourself in it",
        body: "Record your camera as a bubble, a circle or side by side, and switch layouts for part of the video.",
        tools: [F.rec],
        img: "/landing/win/record-1.webp", alt: "The popup with Screen + camera and Camera only options",
      },
      {
        title: "Every shape for every channel",
        body: "16:9 for the website, 9:16 for phones, 1:1 and 4:5 for social posts, on twelve backgrounds or your own.",
        tools: [F.edit],
        img: "/landing/win/record-3.webp", alt: "The Video Studio with background and canvas settings",
      },
    ],
    flow: [
      { title: "Record", body: "One take of the walkthrough, with your camera if you like." },
      { title: "Polish", body: "Auto zoom, a title, your logo and a background." },
      { title: "Export", body: "MP4 at 1080p or 60 fps, no watermark." },
    ],
    faq: [
      ["Is there a watermark on exports?", "No. Exports have no watermark and no length limit."],
      ["Can I make vertical videos?", "Yes. Choose 9:16, or 1:1 and 4:5 for social posts."],
      ["Can I add my logo?", "Yes. Add images and logos on their own timeline lane."],
    ],
    guide: { label: "How to make a product demo video", href: "/guides/how-to-make-a-product-demo-video" },
  },
  {
    slug: "teachers-and-students",
    who: "Teachers and students",
    note: "Lessons, notes and research",
    metaTitle: "Free Screen Recorder for Teachers",
    metaDescription: "Record a lesson with your camera, copy text out of slides and images, and save whole web pages for research. Free, with no account and nothing uploaded.",
    title: "Lessons, notes",
    titleGrey: " and research.",
    sub: "Record a lesson with your camera, copy text out of slides and images, and keep whole pages for your sources. Free, with no account to set up.",
    hero: { img: "/landing/win/record-2.webp", alt: "The New recording window with camera and microphone options" },
    jobs: [
      {
        title: "Record a lesson",
        body: "Record your screen with your camera in a bubble and your voice. No time limit set by GoFully, and no watermark.",
        tools: [F.rec, F.edit],
        img: "/landing/win/record-1.webp", alt: "The popup on its Video tab with Screen + camera",
      },
      {
        title: "Copy text out of images",
        body: "Drag over a slide, a chart or a scanned page and copy the words, in six languages, offline.",
        tools: [F.ocr],
        img: "/landing/win/text-3.webp", alt: "Text being read from part of a page",
      },
      {
        title: "Keep your sources",
        body: "Save a whole web page as one image or a PDF, and mark it up with notes and highlights.",
        tools: [F.full, F.draw],
        img: "/landing/win/full-page-2.webp", alt: "The popup over a long article, ready to capture the full page",
      },
    ],
    flow: [
      { title: "Capture", body: "A page, a slide or a lesson recording." },
      { title: "Mark up", body: "Highlights, arrows and notes." },
      { title: "Save", body: "PNG, PDF or MP4, on your device." },
    ],
    faq: [
      ["Do students need an account?", "No. GoFully has no account system; install it and it works."],
      ["Is there a time limit on recordings?", "GoFully sets none. Free space on your device is the only limit."],
      ["Which languages can it read in images?", "English, Spanish, French, German, Portuguese and Simplified Chinese."],
    ],
    guide: { label: "How to save a web page as a PDF", href: "/guides/how-to-save-webpage-as-pdf" },
  },
];

export const useCaseBySlug = (slug: string) => USE_CASES.find((u) => u.slug === slug);
