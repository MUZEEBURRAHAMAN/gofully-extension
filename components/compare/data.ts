// Comparison pages: one entry per page under /alternatives. Facts come from each product's public pages on the date in
// `foot`; rows where the other product does better stay in. Update `foot` when a fact is checked again.

export type Compare = {
  slug: string;
  name: string;
  short: string; // what the other product is
  pick: string; // one line for the index
  lede: string;
  pickThem: string[];
  pickUs: string[];
  rows: Array<[feature: string, us: string, them: string, usGood: 0 | 1, themGood: 0 | 1]>;
  faqs: Array<{ q: string; a: string }>;
  foot: string;
  source?: { label: string; href: string };
};

export const COMPARE: Compare[] = [
  {
    slug: "gofullpage",
    name: "GoFullPage",
    short: "Quick full page captures, with editing in a paid plan.",
    pick: "Pick GoFully if you also want to edit, redact or record without paying.",
    lede: "Both capture a full page in one click. The difference is what happens next: GoFully lets you edit, redact, read text and record for free, with no account.",
    pickThem: [
      "You only need full page capture and want the tool that millions already use.",
      "You want its choice of PDF paper sizes, or add emojis in its Premium editor.",
      "You use it on a work computer where it is already approved.",
    ],
    pickUs: [
      "You mark up, crop or redact captures and don’t want to pay for that.",
      "You also need text from images, or to measure spacing and colors on a page.",
      "You want to record your screen and edit the video in the same extension.",
    ],
    rows: [
      ["Full page scrolling capture", "Yes", "Yes", 1, 1],
      ["Visible area and selected region", "Yes", "Full page is the focus", 1, 0],
      ["Screen recording and video editing", "Free", "Not offered", 1, 0],
      ["Text recognition (OCR)", "Yes, on-device, 6 languages", "Not offered", 1, 0],
      ["Crop and annotate", "Free", "In the Premium editor", 1, 0],
      ["Redact private details", "Free, on the page or in the editor", "Blur in the Premium editor", 1, 0],
      ["Backgrounds and mockups", "Free", "Not offered", 1, 0],
      ["Export formats", "PNG, JPG, WebP, PDF", "PNG, JPG, PDF", 1, 1],
      ["Account", "Not needed", "Not needed for capture", 1, 1],
      ["Price", "Free, all features", "Free capture, paid editing", 1, 0],
    ],
    faqs: [
      { q: "Is GoFully the same as GoFullPage?", a: "No. They are separate extensions from separate developers, with similar names." },
      { q: "Can I install both?", a: "Yes. They work independently. If both use the same keyboard shortcut, change one at chrome://extensions/shortcuts." },
      { q: "Do my screenshots get uploaded?", a: "GoFully captures, edits and reads text on your device and uploads nothing. For GoFullPage, check its own privacy policy." },
      { q: "What does GoFully cost?", a: "Nothing. Every feature is free, with no account and no paid plan." },
    ],
    foot: "Comparison based on GoFullPage’s public website and Chrome Web Store listing as of December 2026. Blur in its Premium editor is as described in third-party reviews. GoFullPage is a product of Full Page, LLC and is not affiliated with GoFully.",
  },
  {
    slug: "loom",
    name: "Loom",
    short: "Videos you send as a link, with comments and view counts.",
    pick: "Pick GoFully if you want the video file on your own device.",
    lede: "Loom is made for sending a video as a link from its cloud. GoFully is made for producing the video itself on your device, and it takes full page screenshots too.",
    pickThem: [
      "You want a share link the moment you stop recording, with comments, reactions and view counts.",
      "Your team keeps a shared video library and manages seats in one workspace.",
      "You need transcripts and AI summaries on every video (Loom's Business + AI plan).",
    ],
    pickUs: [
      "You record for longer than five minutes, or make more than 25 videos.",
      "You want zooms on your clicks, text and blur, then an MP4 you own.",
      "Your recordings should not be kept in someone else’s cloud.",
    ],
    rows: [
      ["Record a tab, window or screen", "Yes", "Yes", 1, 1],
      ["Camera bubble", "Bubble, circle, split or camera only", "Yes", 1, 1],
      ["Free plan length", "No limit set", "5 minutes per video", 1, 0],
      ["Free plan video count", "No limit set", "25 videos per person", 1, 0],
      ["Account required", "No", "Yes", 1, 0],
      ["Where videos are kept", "On your device", "Loom's cloud", 1, 0],
      ["Auto zoom on clicks", "Yes, follows the cursor", "Not offered", 1, 0],
      ["Text, logo and blur overlays", "Yes", "Limited", 1, 0],
      ["Download an MP4", "Yes, 720p to original size", "Yes, depends on plan", 1, 1],
      ["Share link, comments, viewer analytics", "No: you share the file", "Yes", 0, 1],
      ["Full page screenshots, OCR, redaction", "Yes, built in", "No", 1, 0],
      ["Price", "Free", "Free Starter; Business about $15/user/month billed yearly", 1, 0],
    ],
    faqs: [
      { q: "Can GoFully give me a share link like Loom?", a: "No. You export an MP4 and send it however you like. If instant links matter most, Loom is the better choice." },
      { q: "Is there a time limit on GoFully recordings?", a: "GoFully sets none. Free space on your device is the only limit." },
      { q: "Does GoFully record my camera?", a: "Yes, as a bubble, a circle, side by side or on its own." },
    ],
    foot: "Loom facts from its public pricing and plan pages, as reported in December 2026. Plans change, so check Loom’s pricing page before you decide. Loom is a trademark of its respective owner.",
    source: { href: "https://www.loom.com/pricing", label: "Loom’s pricing page" },
  },
  {
    slug: "awesome-screenshot",
    name: "Awesome Screenshot",
    short: "Capture and recording, built around an account and its cloud.",
    pick: "Pick GoFully if you want no account and nothing uploaded.",
    lede: "Awesome Screenshot captures and records too, with an account, cloud storage and paid plans around it. GoFully does the work on your device, free, with nothing to sign up for.",
    pickThem: [
      "You want captures and recordings stored in the cloud and shared by link.",
      "Your team already works in an Awesome Screenshot workspace.",
      "You don’t mind signing in to use the full set of tools.",
    ],
    pickUs: [
      "You would rather not make an account to take a screenshot.",
      "Your captures show customer data, dashboards or keys, and must stay on your computer.",
      "You want PDF export, redaction and text from images without a subscription.",
    ],
    rows: [
      ["Full page scrolling capture", "Yes", "Yes", 1, 1],
      ["Screen recording", "Free, saved on your device", "Yes, uploaded to its cloud by default", 1, 1],
      ["Video editing", "Zooms, text, blur, camera layouts", "Basic trimming", 1, 0],
      ["Text from images", "Yes, on your device", "Paid, in its cloud", 1, 0],
      ["Blur and redact", "Free", "Limited on the free plan", 1, 0],
      ["Backgrounds and window frames", "Free", "Not offered", 1, 0],
      ["Multi-page PDF", "Free", "Needs a subscription", 1, 0],
      ["Account required", "No", "Yes", 1, 0],
      ["Uploads to a cloud", "Never", "On by default", 1, 0],
      ["Limits on captures", "None", "Limited on the free plan", 1, 0],
      ["Price", "Free", "Free plan; paid from about $6 a month", 1, 0],
    ],
    faqs: [
      { q: "Does GoFully need an account?", a: "No. GoFully has no account system. Add it to Chrome and it works." },
      { q: "Can GoFully record my screen too?", a: "Yes. It records a tab, a window or the whole screen, with zooms, text and blur in the editor, and exports MP4 or WebM." },
      { q: "Does GoFully have share links?", a: "No. You copy the image or save the file and send it yourself, which is why nothing is uploaded." },
    ],
    foot: "Comparison based on Awesome Screenshot’s public pricing and Chrome Web Store listing as of September 2026. Awesome Screenshot is a trademark of its respective owner.",
  },
  {
    slug: "fireshot",
    name: "FireShot",
    short: "A long-standing capture tool with strong PDF export in Pro.",
    pick: "Pick GoFully if you want multi-page PDF and an editor for free.",
    lede: "FireShot is a long-standing browser extension, but its Pro plan adds multi-page PDF, scrolling panels and its full editor, at $39.95 a year or $99.95 for a lifetime license. GoFully includes those for free.",
    pickThem: [
      "You need to capture every open tab, or a list of web addresses, into one PDF.",
      "You want clickable links and headers or footers in the PDF, with Pro.",
      "You upload captures to FTP or your own server from the tool.",
    ],
    pickUs: [
      "You want multi-page PDF, scrolling panels and an editor without paying.",
      "You need text out of images, not only out of web pages.",
      "You redact private details, or record and edit your screen.",
    ],
    rows: [
      ["Full page, visible area and selection", "Free", "Free", 1, 1],
      ["Single-page PDF", "Free", "Free", 1, 1],
      ["Multi-page PDF", "Free", "Pro", 1, 0],
      ["Text from your captures", "On-device OCR, free", "Searchable PDF text is Pro", 1, 0],
      ["Scrolling panels and page elements", "Free", "Pro", 1, 0],
      ["Editor and annotations", "Free", "Full editor is Pro (Windows)", 1, 0],
      ["All open tabs to one PDF", "Not offered", "Pro", 0, 1],
      ["Screen recording and video editing", "Free", "Not listed", 1, 0],
      ["Price", "Free", "Free Lite; Pro $39.95 a year or $99.95 lifetime", 1, 0],
    ],
    faqs: [
      { q: "Is FireShot free?", a: "FireShot Lite is free. FireShot Pro is $39.95 a year or $99.95 for a lifetime license, according to its purchase page in December 2026." },
      { q: "Is there a free way to make a multi-page PDF of a web page?", a: "Yes. GoFully exports a capture as a paginated A4 or Letter PDF for free." },
      { q: "Does GoFully work on Mac?", a: "Yes. It is a Chrome extension, so the same features, including the editor, work on Mac, Windows, Linux and ChromeOS." },
      { q: "Can GoFully capture all my tabs at once?", a: "No, not today. If you need that, FireShot Pro offers it." },
    ],
    foot: "Comparison based on FireShot’s purchase page, comparison table and Chrome Web Store listing as of December 2026. FireShot is a trademark of its respective owner.",
  },
  {
    slug: "nimbus",
    name: "Nimbus Capture",
    short: "Capture and recording, now part of the FuseBase workspace.",
    pick: "Pick GoFully if you want long recordings and no workspace to join.",
    lede: "Nimbus Capture is now part of FuseBase, a workspace platform with cloud sharing and paid plans. GoFully does capture and recording on your device, with no account.",
    pickThem: [
      "You want to send a link to a capture instead of a file.",
      "Your team already keeps documents and clients in FuseBase.",
      "You need one shared place for everyone’s recordings.",
    ],
    pickUs: [
      "Captures must not leave your computer.",
      "You record for longer than a few minutes and don’t want a paid plan.",
      "You would rather not create an account to take a screenshot.",
    ],
    rows: [
      ["Full page capture", "Free", "Yes", 1, 1],
      ["Screen recording", "Free, no length limit", "Free plan is limited to about 5 minutes", 1, 0],
      ["Video editing", "Zooms, text, blur, camera layouts", "Basic editing; some tools are paid", 1, 0],
      ["Cloud sharing by link", "Not offered", "Yes, through FuseBase", 0, 1],
      ["Team workspace", "Not offered", "Yes, through FuseBase", 0, 1],
      ["Where captures are kept", "On your device", "On your device or in FuseBase", 1, 1],
      ["Account", "Not needed", "Needed for cloud features", 1, 0],
      ["Price", "Free", "Free tier and paid plans", 1, 0],
    ],
    faqs: [
      { q: "What happened to Nimbus Screenshot?", a: "Nimbus renamed its products to FuseBase. Its capture tool is now offered under that name." },
      { q: "Can I move my Nimbus captures to GoFully?", a: "There is no importer. You can open a saved image in the GoFully editor, for example as part of a collage." },
      { q: "Does GoFully have share links?", a: "No. You copy the image or save the file and send it yourself, which is why nothing is uploaded." },
      { q: "How long can GoFully record?", a: "GoFully sets no limit. Free space on your device is the only one." },
    ],
    foot: "Comparison based on Nimbus Capture / FuseBase’s public website and Chrome Web Store listing as of December 2026. Recording limits are as described in third-party reviews. Nimbus is a trademark of its respective owner.",
  },
  {
    slug: "screencastify",
    name: "Screencastify",
    short: "A recorder made for Google Drive and the classroom.",
    pick: "Pick GoFully if you want no watermark and no video count.",
    lede: "Screencastify is a recorder built around Google Drive and the classroom. GoFully records too, then lets you edit on your device, with no watermark and no account.",
    pickThem: [
      "You teach, and want recordings to land in Google Classroom with assignments and questions in the video.",
      "Your school already manages Screencastify licences and Google Drive storage for everyone.",
    ],
    pickUs: [
      "You make more than 10 videos and don’t want a watermark on them.",
      "You want to add zooms, text and blur before you share.",
      "You would rather not sign in or connect a Drive.",
    ],
    rows: [
      ["Record a tab, window or screen", "Yes", "Yes", 1, 1],
      ["Camera recording", "Yes, with layouts", "Yes", 1, 1],
      ["Free plan video count", "No limit set", "10 videos", 1, 0],
      ["Watermark on free videos", "No", "Yes", 1, 0],
      ["Account required", "No", "Yes", 1, 0],
      ["Where videos are kept", "On your device", "Screencastify and Google Drive", 1, 0],
      ["Text, image and blur overlays", "Yes", "Limited", 1, 0],
      ["Classroom tools (assignments, quizzes)", "No", "Yes", 0, 1],
      ["Full page screenshots, OCR, redaction", "Yes, built in", "No", 1, 0],
      ["Price", "Free", "Free plan; Starter about $7/user/month billed yearly", 1, 0],
    ],
    faqs: [
      { q: "Does GoFully work for teachers?", a: "Yes, for recording lessons with your camera and voice. It has no assignments or quizzes, so choose Screencastify if you need those." },
      { q: "Does GoFully add a watermark?", a: "No. Exports have no watermark." },
      { q: "Can I put a GoFully video in Google Drive?", a: "Yes. Export the MP4 and upload the file yourself." },
    ],
    foot: "Screencastify facts from its public pricing page, as reported in December 2026. Plans change, so check Screencastify’s pricing page before you decide. Screencastify is a trademark of its respective owner.",
    source: { href: "https://www.screencastify.com/pricing", label: "Screencastify’s pricing page" },
  },
];

// The index table: what usually decides it. Loom and Screencastify only record, so the capture rows read "No".
export const MATRIX: Array<[feature: string, us: string, ...them: string[]]> = [
  ["Full page capture", "Yes", "Yes", "No", "Yes", "Yes", "Yes", "No"],
  ["Screen recording", "Yes", "No", "Yes", "Yes", "No", "Yes", "Yes"],
  ["Editing without paying", "Yes", "Paid", "Limited", "Limited", "Paid", "Limited", "Limited"],
  ["Works without an account", "Yes", "Yes", "No", "No", "Yes", "Yes, except cloud features", "No"],
  ["Where recordings are kept", "On your device", "Doesn’t record", "Loom’s cloud", "Its cloud by default", "Doesn’t record", "Your device or FuseBase", "Screencastify and Google Drive"],
  ["Paid plan", "None", "Yes", "Yes", "Yes", "Yes", "Yes", "Yes"],
  ["What it has that GoFully doesn’t", "", "More PDF paper sizes", "Share links, comments, view counts", "A cloud library for teams", "All open tabs in one PDF", "Share links and a team workspace", "Assignments and quizzes"],
];
