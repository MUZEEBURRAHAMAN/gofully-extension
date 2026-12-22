// Feature pages: one entry per page under /features. Every claim here is traced to the extension:
// the popup's modes (src/popup/popup.html), the release notes (app/roadmap/page.tsx) and the guides.
// Each img names a scene drawn by components/site/product-shot.tsx; real-shot.ts maps it to the real screenshot for search engines.

export type FeatureRow = { title: string; body: string; points: string[]; img: string; alt: string };
export type Feature = {
  slug: string;
  name: string; // short, for menus and cards
  note: string; // one line, for menus and cards
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  titleGrey: string;
  sub: string;
  demo: string; // /demo?feature=…
  hero: { img: string; alt: string };
  rows: FeatureRow[];
  details: Array<{ title: string; body: string }>;
  steps: Array<{ title: string; body: string; keys?: string[] }>;
  faq: Array<[string, string]>;
  guide: { label: string; href: string };
};

export const FEATURES: Feature[] = [
  {
    slug: "full-page-screenshot",
    name: "Full page screenshot",
    note: "The whole page as one image",
    metaTitle: "Full Page Screenshot for Chrome, Free",
    metaDescription: "Capture a whole web page as one image in one click. GoFully scrolls, stitches and stops sticky headers repeating. Save PNG, JPG, WebP or PDF. Free.",
    eyebrow: "Full page screenshot",
    title: "The whole page,",
    titleGrey: " in one image.",
    sub: "GoFully scrolls the page for you, stitches every screen together and stops sticky headers repeating. Or capture just the part you need.",
    demo: "/demo?feature=full-page",
    hero: { img: "/landing/win/full-page-3.webp", alt: "GoFully capturing a long article, with a card counting the screens" },
    rows: [
      {
        title: "Every way to capture, one click away",
        body: "Open the popup and pick what you need. Each mode has its own shortcut, so you can skip the popup once you know them.",
        points: ["Full page and Visible area", "Selected area and Element", "Scrolling area, for panels that scroll on their own"],
        img: "/landing/win/full-page-2.webp", alt: "The GoFully popup listing its capture modes over a long article",
      },
      {
        title: "Pick exactly one element",
        body: "Hover a card, a chart or a table and click. Use the arrow keys to step out to its parent or in to a child.",
        points: ["Sized to the element, no cropping after", "Arrow keys to move up and down the page structure", "Works on anything you can point at"],
        img: "/landing/win/element-2.webp", alt: "One card on a page selected for capture, with its size shown",
      },
      {
        title: "Catch menus and tooltips",
        body: "Set a 3, 5 or 10 second delay, open the menu or hover the tooltip, and GoFully takes the picture when the countdown ends.",
        points: ["Delay for full page and visible captures", "A countdown you can see", "Menus stay open in the capture"],
        img: "/landing/win/delay-3.webp", alt: "A countdown on the page while an Export menu is open",
      },
    ],
    details: [
      { title: "Sticky headers handled", body: "Fixed bars appear once, at the top, instead of on every screen." },
      { title: "Landing-page mode", body: "Pages animated by scripts settle before each photo, so scroll effects don’t leave broken tiles." },
      { title: "Four file types", body: "Save PNG, JPG, WebP or PDF, or copy the image straight to the clipboard." },
      { title: "Capture stack", body: "Recent captures wait in the corner, ready to copy, save, edit or pin." },
      { title: "Codes read for you", body: "QR codes and barcodes in a capture are read on your device and listed on its card." },
      { title: "Your choice after a capture", body: "Show the card, copy, save, open the editor or pin it on the page." },
    ],
    steps: [
      { title: "Open the page", body: "Any page you can scroll, as long as you like." },
      { title: "Capture it", body: "Click Full page in the popup, or press the shortcut.", keys: ["Ctrl", "Shift", "F"] },
      { title: "Copy or save", body: "Copy it, save a file, or open it in the editor to mark it up." },
    ],
    faq: [
      ["How do I take a full page screenshot in Chrome?", "Add GoFully, open the page and click Full page in the popup, or press Ctrl+Shift+F (⌘+Shift+F on a Mac). GoFully scrolls and stitches the page into one image."],
      ["Does it repeat sticky headers?", "No. Fixed headers and bars are shown once, at the top of the image, instead of on every screen."],
      ["Which file types can I save?", "PNG, JPG, WebP or PDF. You can also copy the image to the clipboard."],
      ["Can I capture just part of a page?", "Yes. Use Visible area, Selected area, Element, or Scrolling area for a panel that scrolls on its own."],
    ],
    guide: { label: "How to take a full page screenshot in Chrome", href: "/guides/how-to-take-full-page-screenshot-chrome" },
  },
  {
    slug: "screen-recorder",
    name: "Screen recorder",
    note: "Screen, camera, or both",
    metaTitle: "Free Screen Recorder for Chrome",
    metaDescription: "Record a tab, a window or your whole screen with your camera and mic. Crash-safe, no watermark, no time limit set by GoFully, and nothing is uploaded.",
    eyebrow: "Screen recorder",
    title: "Record your screen,",
    titleGrey: " your camera or both.",
    sub: "Pick a tab, a window or the whole screen, add your camera and microphone, and press Start. Every second is saved on your device as you go.",
    demo: "/demo?feature=record",
    hero: { img: "/landing/win/record-2.webp", alt: "The New recording window over a web page: screen, camera, microphone and countdown" },
    rows: [
      {
        title: "Three ways to record",
        body: "Open the popup, switch to Video and choose. Your browser asks what to share each time.",
        points: ["Record screen: a tab, a window or the whole screen", "Screen + camera: you in a bubble", "Camera only: just you, talking"],
        img: "/landing/win/record-1.webp", alt: "The GoFully popup on its Video tab with its three recording options",
      },
    ],
    details: [
      { title: "Clean sound", body: "Noise suppression, echo cancellation, tab and system sound, and a 3, 5 or 10 second countdown." },
      { title: "Crash-safe", body: "Each second is saved as you record. A lost recording is offered back next time." },
      { title: "Draw while you record", body: "Record a tab to draw on the page or blur part of it as you go." },
      { title: "Clicks noted, typing never", body: "Clicks and shortcuts are noted for zooms. Typed characters and password fields never are." },
      { title: "No watermark, no time limit", body: "GoFully sets no limit. Free space on your device is the only one." },
      { title: "Straight into the Studio", body: "Stop opens the recording in the Video Studio, ready to edit." },
    ],
    steps: [
      { title: "Open the Video tab", body: "Click the GoFully icon and switch to Video." },
      { title: "Pick and start", body: "Choose screen, camera or both, your mic and a countdown." },
      { title: "Stop and edit", body: "Stop opens the Video Studio. Trim, zoom and export." },
    ],
    faq: [
      ["Is the screen recorder free?", "Yes. It’s free, with no watermark and no recording limit set by GoFully. Long recordings are limited only by free space on your device."],
      ["Where are my recordings stored?", "In the extension’s own storage on your device. They’re never uploaded. Delete one in My recordings to remove it."],
      ["What if the browser crashes while I record?", "Each second is saved as you go. Next time you open the recorder or the Video Studio, you’re offered the recording to recover."],
      ["Does GoFully record what I type?", "No. Only shortcuts with ⌘, Ctrl or Alt and named keys like Enter are noted, never typed characters, and nothing in password fields."],
    ],
    guide: { label: "How to record your screen in Chrome", href: "/guides/how-to-record-your-screen-in-chrome" },
  },
  {
    slug: "video-editor",
    name: "Video Studio",
    note: "Zoom, text, blur, MP4",
    metaTitle: "Free Video Editor for Screen Recordings",
    metaDescription: "Edit screen recordings into demos in GoFully's Video Studio: trim, speed up, auto zoom on clicks, text, blur and camera layouts. Export MP4 or WebM.",
    eyebrow: "Video Studio",
    title: "Edit it into a demo",
    titleGrey: " worth sharing.",
    sub: "Trim and speed up, zoom in where it matters, add text, your logo or a blur box. Then export an MP4, made on your device.",
    demo: "/demo?feature=record",
    hero: { img: "/landing/win/record-4.webp", alt: "The Video Studio export dialog, with a preview, file name and format" },
    rows: [
      {
        title: "Zooms that follow your clicks",
        body: "Record a browser tab and GoFully notes where you clicked. One click on Auto zoom adds zooms that follow your cursor. Edit or delete any of them.",
        points: ["Auto zoom, or zooms you aim yourself", "Click ripples and a cursor highlight", "Shortcut captions like ⌘K"],
        img: "/landing/win/record-5.webp", alt: "The Video Studio zoomed in on a click, with the Clicks and keys controls",
      },
      {
        title: "A timeline with a lane for everything",
        body: "Zooms, text, images and blur each get their own lane, and sound has its own, with switches to turn sound or picture off.",
        points: ["Trim, split, delete, 0.5× to 4× speed", "Text callouts, images and logos", "Blur or pixelate boxes that stay put when you zoom"],
        img: "/landing/win/record-3.webp", alt: "The Video Studio timeline with zoom, text and sound lanes",
      },
    ],
    details: [
      { title: "Camera layouts", body: "A bubble, a circle, split or full screen, changed for part of the video if you like." },
      { title: "Backgrounds", body: "Twelve backgrounds or your own image, with padding, corners and shadow." },
      { title: "Every shape", body: "16:9, 9:16, 1:1 or 4:5, for slides, phones and social posts." },
      { title: "Fades and styles", body: "Fades between clips, saved styles, and a look for every new recording." },
      { title: "Fast export", body: "MP4 or WebM, 720p, 1080p or original, 30 or 60 fps, several times faster than real time." },
      { title: "Name it first", body: "A preview, the file name and a size estimate before you export." },
    ],
    steps: [
      { title: "Record", body: "Stop a recording and it opens in the Video Studio." },
      { title: "Edit", body: "Auto zoom, text, blur, a camera layout and a background." },
      { title: "Export", body: "Pick MP4 or WebM, the size and frame rate, and save." },
    ],
    faq: [
      ["How does Auto zoom work?", "When you record a tab, GoFully notes your clicks and the pointer path in that tab. Auto zoom turns the clicks into zooms that follow your cursor; you can edit or delete each one."],
      ["Which formats can I export?", "MP4 or WebM, at 720p, 1080p or the original size, at 30 or 60 fps."],
      ["Can I blur something in a recording?", "Yes. Add a blur or pixelate box; it stays over what it hides when you zoom."],
      ["Is there a watermark?", "No. Exports have no watermark and no length limit, and nothing is uploaded."],
    ],
    guide: { label: "How to make a product demo video", href: "/guides/how-to-make-a-product-demo-video" },
  },
  {
    slug: "redact",
    name: "Redact page",
    note: "Hide private details first",
    metaTitle: "Redact and Blur Screenshots",
    metaDescription: "Hide emails, card numbers, phone numbers, ID numbers and API keys on the live page before you capture, or auto-redact them in the editor. All on your device.",
    eyebrow: "Redact page",
    title: "Hide what’s private",
    titleGrey: " before you share.",
    sub: "Cover emails, card numbers and keys on the live page before you capture or record, or let the editor find them for you.",
    demo: "/demo?feature=redact-page",
    hero: { img: "/landing/win/redact-page-2.webp", alt: "A billing page with the email, card number and API key covered" },
    rows: [
      {
        title: "Redact the live page",
        body: "Redact page hides private details on the page itself, at any length. Click anything else to hide it too. Done puts the page back.",
        points: ["Emails, card, phone and ID numbers", "API keys", "Click to hide anything else"],
        img: "/landing/win/redact-page-3.webp", alt: "Private details covered on a live billing page, with the Redact page bar",
      },
    ],
    details: [
      { title: "Auto-redact in the editor", body: "Finds emails, card, phone and ID numbers, IP addresses and API keys, and covers them with boxes you review." },
      { title: "Blur or pixelate", body: "Draw a box over anything in a screenshot or a recording." },
      { title: "Before you capture", body: "Hide details on the page, then capture or record it clean." },
      { title: "Never dropped quietly", body: "Saving asks before leaving out a blur or a redaction." },
      { title: "In recordings too", body: "Blur boxes in the Video Studio stay put when you zoom." },
      { title: "On your device", body: "Finding and covering happens in your browser. Nothing is uploaded." },
    ],
    steps: [
      { title: "Open Redact page", body: "Pick Redact page in the popup." },
      { title: "Check what’s hidden", body: "Click anything else you want covered." },
      { title: "Capture", body: "Capture visible or full page, then Done puts the page back." },
    ],
    faq: [
      ["What does Redact page hide?", "Emails, card numbers, phone numbers, ID numbers and API keys on the live page. Click anything else to hide it too."],
      ["Can GoFully find private details in a screenshot?", "Yes. Auto-redact in the editor finds emails, card, phone and ID numbers, IP addresses and API keys and covers them with boxes you review before export."],
      ["Can I blur part of a video?", "Yes. Add a blur or pixelate box in the Video Studio."],
      ["Is anything uploaded?", "No. Redaction runs in your browser."],
    ],
    guide: { label: "How to auto-redact sensitive info", href: "/guides/how-to-auto-redact-sensitive-info" },
  },
  {
    slug: "annotate",
    name: "Annotate",
    note: "Arrows, notes and highlights",
    metaTitle: "Annotate Screenshots and Draw on Websites",
    metaDescription: "Draw on a live website with pen, highlighter, arrows, shapes, text and sticky notes, or mark up captures in the editor. Beautify and build step-by-step guides.",
    eyebrow: "Annotate",
    title: "Mark it up,",
    titleGrey: " right on the page.",
    sub: "Draw on any website and capture it with your marks in place, or open the capture in the editor for arrows, text, shapes and blur.",
    demo: "/demo?feature=draw",
    hero: { img: "/landing/win/draw-3.webp", alt: "A circle, an arrow and a note drawn on a live article" },
    rows: [
      {
        title: "Draw on the live page",
        body: "Pen, highlighter, arrows, shapes, text and sticky notes, straight on a website. Capture the page with your marks in place.",
        points: ["Pen and highlighter", "Arrows, shapes and text", "Sticky notes"],
        img: "/landing/win/draw-1.webp", alt: "The Draw on page toolbar over a live article",
      },
    ],
    details: [
      { title: "A full editor", body: "Arrows, text, shapes, highlighter, blur and crop that keeps your marks editable." },
      { title: "Beautify", body: "Backgrounds, frames, mockups and presets you can save and share." },
      { title: "Step-by-step guides", body: "Gather up to 30 captures, write a line under each, export PDF or Markdown." },
      { title: "Pin it", body: "Pin a capture over any page as a reference." },
      { title: "Zoom in close", body: "The editor zooms to 1000% and scrolls the whole of a tall page." },
      { title: "Starts clean", body: "Marks are cleared when you leave the mode or download the capture." },
    ],
    steps: [
      { title: "Open Draw on page", body: "Pick Draw on page in the popup." },
      { title: "Mark it up", body: "Circle, point, highlight and add a note." },
      { title: "Capture it", body: "Capture visible or full page with your marks in place." },
    ],
    faq: [
      ["Can I draw on a website without taking a screenshot first?", "Yes. Draw on page puts a toolbar on the live page; capture it when you’re done."],
      ["Are my drawings saved?", "In the captures you take. The marks on the live page are cleared when you leave the mode."],
      ["Can I make a step-by-step guide?", "Yes. Gather up to 30 captures, add a line under each and export a PDF or a Markdown ZIP."],
      ["Can I add a background to a screenshot?", "Yes. Beautify adds a background, frame, mockup or watermark."],
    ],
    guide: { label: "How to draw on a live website", href: "/guides/how-to-draw-on-a-live-website" },
  },
  {
    slug: "measure",
    name: "Measure",
    note: "Sizes, gaps and colors",
    metaTitle: "Measure Sizes and Spacing on Any Web Page",
    metaDescription: "Hover any element to see its size, padding, margin and text style. Measure gaps, pick colors and check a 4 or 8 px grid, on any website. Free.",
    eyebrow: "Measure",
    title: "Sizes, gaps and colors",
    titleGrey: " on any site.",
    sub: "Hover any element to see what it is, its size, padding, margin and text style. Click two to see the gap between them.",
    demo: "/demo?feature=measure",
    hero: { img: "/landing/win/measure-3.webp", alt: "Two cards measured on a live page, with the gap between them" },
    rows: [
      {
        title: "Measure without dev tools",
        body: "Click one element, then another, to see the distance between them. Drag for a free ruler, and pick any color on screen.",
        points: ["Size, padding and margin", "Gaps between any two elements", "A free ruler and a color picker"],
        img: "/landing/win/measure-4.webp", alt: "Elements measured on a live page with their sizes and gaps",
      },
    ],
    details: [
      { title: "In CSS pixels", body: "The numbers match what a designer or developer would set." },
      { title: "Grid check", body: "Checks numbers against a 4 or 8 px grid and flags the odd ones out." },
      { title: "Borders and corners", body: "See border widths and corner radius at a glance." },
      { title: "Text style", body: "Font, size and weight for any text you hover." },
      { title: "Measure an area", body: "Shift-drag to measure every element inside it." },
      { title: "Capture specs", body: "Capture the page with the measurements drawn on." },
    ],
    steps: [
      { title: "Open Measure", body: "Pick Measure in the popup." },
      { title: "Hover and click", body: "Hover for sizes, click two elements for the gap." },
      { title: "Capture specs", body: "Save the page with the measurements on it." },
    ],
    faq: [
      ["Do I need developer tools?", "No. Measure works on the live page from the GoFully popup."],
      ["What does the grid check do?", "It checks spacing against a 4 or 8 px grid and points out values that are off it."],
      ["Can I pick colors?", "Yes. Pick any color on screen."],
      ["Can I share the measurements?", "Yes. Capture specs saves the page with the measurements drawn on."],
    ],
    guide: { label: "What’s new in 1.3, including Measure", href: "/roadmap#v1-3-0" },
  },
  {
    slug: "text-from-images",
    name: "Text from images",
    note: "Copy words out of any picture",
    metaTitle: "Copy Text From Images in Chrome",
    metaDescription: "Select any part of a page or image and copy the text out of it, on your device, in English, Spanish, French, German, Portuguese and Simplified Chinese.",
    eyebrow: "Text from images",
    title: "Copy the words",
    titleGrey: " out of any picture.",
    sub: "Select part of a page or an image and GoFully reads the text on your device. Nothing is sent anywhere.",
    demo: "/demo?feature=text",
    hero: { img: "/landing/win/text-3.webp", alt: "Text being read from part of a page, on the device" },
    rows: [
      {
        title: "Read text that won’t select",
        body: "Text in images, charts, screenshots and locked web apps. Drag over it with Capture text and copy the result.",
        points: ["Works offline, in your browser", "Six languages", "Copy with one click"],
        img: "/landing/win/text-4.webp", alt: "The text captured from part of a page, ready to copy",
      },
    ],
    details: [
      { title: "Six languages", body: "English, Spanish, French, German, Portuguese and Simplified Chinese." },
      { title: "On your device", body: "Text reading runs in your browser. Nothing is uploaded." },
      { title: "Search past captures", body: "Find a capture by the words inside it, its page title or address." },
      { title: "Codes too", body: "QR codes and barcodes in a capture are read and listed." },
      { title: "Any part of the page", body: "Drag over exactly the area you need." },
      { title: "Switch it off", body: "Turn off searching past captures in Settings." },
    ],
    steps: [
      { title: "Open Capture text", body: "Pick Capture text in the popup." },
      { title: "Drag over the text", body: "Select the part of the page with the words." },
      { title: "Copy", body: "Copy the text that GoFully read." },
    ],
    faq: [
      ["Which languages can GoFully read?", "English, Spanish, French, German, Portuguese and Simplified Chinese."],
      ["Does it work offline?", "Yes. Text is read in your browser, on your device."],
      ["Can I search my captures by their text?", "Yes. Search past captures by the words inside them, the page title or the address. You can switch it off in Settings."],
      ["Is my text uploaded?", "No. Nothing is sent to a server."],
    ],
    guide: { label: "How to extract text you can’t select", href: "/guides/how-to-extract-unselectable-text" },
  },
];

export const featureBySlug = (slug: string) => FEATURES.find((f) => f.slug === slug);
