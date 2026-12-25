import { ProductShot } from "@/components/site/product-shot";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHeader, CtaBand } from "@/components/site/content";

export const metadata: Metadata = {
  title: "Product Roadmap & Changelog",
  description:
    "Explore the development roadmap and release history of GoFully: upcoming features, full-page scrolling engine enhancements, on-device OCR, and export additions.",
  alternates: { canonical: "https://gofully.app/roadmap" },
  openGraph: { images: ["/og-image.png"],
    title: "Product Roadmap & Changelog",
    description: "Follow what's shipping next and the full development journey of GoFully.",
    url: "https://gofully.app/roadmap",
    siteName: "GoFully",
  },
  twitter: { images: ["/og-image.png"],
    card: "summary_large_image",
    title: "Product Roadmap & Changelog",
    description: "What's shipping next and recent releases for the GoFully extension.",
  },
};

type Status = "latest" | "next" | "upcoming" | "later" | "shipped" | "origin";
type Group = { title?: string; items: React.ReactNode[]; shots?: { src: string; alt: string; w: number; h: number; fit?: "cover" | "contain" }[] };
type Shot = { src: string; alt: string; w: number; h: number };
/** A headline change: a heading, a short paragraph and a picture of it (the changelog pattern). */
type Highlight = { title: string; body: string; shot?: Shot };
type Release = { id: string; tag: string; status: Status; date?: string; title: string; summary: string; highlights?: Highlight[]; groups: Group[]; note?: React.ReactNode };

const STATUS: Record<Status, { label: string; tone: string }> = {
  latest: { label: "Latest", tone: "new" },
  next: { label: "In testing", tone: "new" },
  upcoming: { label: "Upcoming", tone: "blue" },
  later: { label: "Not scheduled", tone: "neutral" },
  shipped: { label: "Shipped", tone: "neutral" },
  origin: { label: "Where it started", tone: "neutral" },
};

const RELEASES: Release[] = [
  {
    id: "later",
    tag: "Later",
    status: "later",
    title: "Bigger bets, not scheduled yet",
    summary: "On the list, but further out.",
    groups: [
      {
        items: [
          <><strong>Multi-tab batch capture</strong> — capture several open tabs in one action, export as one file.</>,
          <><strong>Structured table extraction</strong> — detect tables in a capture and export as CSV, not just flat text.</>,
          <><strong>Capture and text in one file</strong> — export a capture together with its OCR’d text as Markdown.</>,
        ],
      },
    ],
    note: (
      <>
        <strong>Have a request?</strong> This list is still forming. <Link href="/support">Tell us what you’d use next</Link>.
      </>
    ),
  },
  {
    id: "v1-3-1",
    tag: "v1.3.1",
    status: "latest",
    date: "December 2026",
    title: "Sharper exports and fixes",
    summary: "A round of fixes for exporting, Beautify and the tools that work on the page. No new permissions.",
    groups: [
      {
        title: "Export and editor",
        items: [
          "Exports keep the picture’s own resolution by default, so they stay sharp.",
          "Beautify and Collage work on very tall full-page captures.",
          "The editor opens with the whole width of a capture in view.",
          "Copy buttons show Copied once the picture is on your clipboard.",
        ],
      },
      {
        title: "On the page",
        items: [
          "The capture card’s buttons work while Redact page, Measure or Capture element is open.",
          "Draw on page starts clean each time, and saving a capture ends Draw on page and Redact page. Drawings saved by earlier versions are removed.",
        ],
      },
    ],
  },
  {
    id: "v1-3-0",
    tag: "v1.3.0",
    status: "shipped",
    date: "December 2026",
    title: "Screen recording and the Video Studio",
    summary: "Record your screen, your camera or both, then edit the recording into a polished video and export an MP4, all on your device. No account, no watermark, no length limit and no new permissions.",
    highlights: [
      { title: "Record", body: "Record a tab, a window or your whole screen, with your camera and microphone. Noise suppression and echo cancellation clean up your voice, and the recorder opens as a small window that turns into Pause and Stop.", shot: { src: "/landing/record-2.webp", alt: "The New recording window centred over a web page", w: 2560, h: 1680 } },
      { title: "The Video Studio", body: "Trim, split and speed up clips, zoom in, add text, images and blur boxes, place your camera and pick a background. Sound has its own lane, and eye switches turn sound or picture off.", shot: { src: "/landing/record-3.webp", alt: "The Video Studio with a zoom, a text callout and the timeline lanes", w: 2560, h: 1680 } },
      { title: "Auto zoom and clicks", body: "Record a tab and GoFully notes your clicks and shortcuts there. Auto zoom adds zooms that follow your cursor, with click ripples and shortcut captions. Typed characters are never recorded.", shot: { src: "/landing/record-5.webp", alt: "A zoom on a click next to the Clicks and keys controls", w: 2560, h: 1680 } },
      { title: "Export", body: "Name the file, pick MP4 or WebM, the resolution and frame rate, and see a preview and the size first. Export usually takes a fraction of the recording's length.", shot: { src: "/landing/record-4.webp", alt: "The Export dialog with a preview, the file name and settings", w: 2560, h: 1680 } },
    ],
    groups: [
      {
        title: "Recording",
        items: [
          "Screen, Screen + camera or Camera only, from the popup's new Video tab.",
          "Microphone with noise suppression and echo cancellation, tab and system sound, and a 3, 5 or 10 second countdown.",
          "A small Start bar window, centred, that turns into Pause, Restart, Discard and Stop at the bottom of the screen, plus a floating control window.",
          "Crash-safe: each second is saved on your device as you record, and a lost recording is offered back next time.",
          "When you record a tab: Draw on page and Blur on page, and clicks and shortcuts noted for the Video Studio (never typed characters, nothing in password fields).",
        ],
      },
      {
        title: "Video Studio",
        items: [
          "Trim, split, delete and speed up clips (0.5× to 4×), with fades between clips.",
          "Zooms you aim yourself, or Auto zoom from your clicks, following the cursor.",
          "Camera as a bubble, a circle, split or full screen, with layout changes for part of the video.",
          "Text callouts in four styles with animations, images and logos, and blur or pixelate boxes that stay put when you zoom.",
          "Click ripples, a cursor highlight and shortcut captions from tab recordings.",
          "Twelve backgrounds or your own image, padding, corners, shadow, 16:9, 9:16, 1:1 and 4:5, saved styles and a look for every new recording.",
          "Sound on its own lane with a waveform, and eye switches for sound and picture.",
          "Export MP4 or WebM at 720p, 1080p or original size, 30 or 60 fps, with a preview, the file name and a size estimate first. Fast export renders on your device, several times faster than real time.",
          "A short tour the first time you open it, and How it works to replay it. In English, German, Spanish, French and Portuguese.",
        ],
      },
      {
        title: "Measure and the store",
        items: [
          "Measure shows borders and corners, checks numbers against a 4 or 8 px grid, captures the measurements (Capture specs), and Shift-drag measures every element in an area.",
          "The store name and description now come in 25 languages.",
        ],
      },
    ],
  },
  {
    id: "v1-1-3",
    tag: "v1.1.3",
    status: "shipped",
    date: "November 2026",
    title: "Redact, measure and draw on the live page, and a full redesign",
    summary: "New tools that work on the live page, a new after-capture stack, a stronger editor and a new look, with no new permissions.",
    highlights: [
      { title: "Redact page", body: "Hide emails, card numbers, phone numbers, ID numbers and API keys on the live page before you capture. Click anything else to hide it too, and Done puts the page back.", shot: { src: "/landing/redact-page-3.webp", alt: "Emails, a card number and an API key covered on a live billing page", w: 2560, h: 1680 } },
      { title: "Measure", body: "Hover any element to see what it is, its size, padding, margin and text style. Click one to see the gap to another, drag for a free ruler, and pick any colour on screen.", shot: { src: "/landing/measure-3.webp", alt: "Two cards measured with the 20 px gap between them", w: 2560, h: 1680 } },
      { title: "Delayed capture", body: "Wait 3, 5 or 10 seconds before a full-page or visible capture, so you can open a menu or hover a tooltip first. The countdown never shows up in the image.", shot: { src: "/landing/delay-3.webp", alt: "A countdown on the page while the Export menu is open", w: 2560, h: 1680 } },
      { title: "Capture Element", body: "Hover any card, table or section, use the arrow keys to pick its parent or child, and click to capture just that part.", shot: { src: "/landing/element-4.webp", alt: "A payment card captured as an element, copied to the clipboard", w: 2560, h: 1680 } },
      { title: "Draw on page", body: "Pen, highlighter, arrows, shapes, text and sticky notes right on a website, then capture it with your marks in place. Marks are saved for each page on your device.", shot: { src: "/landing/draw-4.webp", alt: "Arrows and a note drawn on a live article, captured with the marks", w: 2560, h: 1680 } },
      { title: "The capture stack", body: "Recent captures stay in a small stack on the page. Copy, save, edit or pin any of them, or drag one straight onto your desktop.", shot: { src: "/landing/stack-1.webp", alt: "The capture stack on the page with actions for each capture", w: 2560, h: 1680 } },
      { title: "Beautify", body: "Put a capture on a gradient, your own image or a generated wallpaper, add a border, a watermark or a 3D mockup, and save it all as a preset you can share.", shot: { src: "/landing/beautify-4.webp", alt: "A capture on a blue gradient, saved as the preset Launch post", w: 2560, h: 1680 } },
      { title: "A full redesign", body: "Every surface rebuilt on one design system: Navy and Sky, Inter with Instrument Serif, squircle corners and one icon set across the popup, the editor, settings and the website.", shot: { src: "/roadmap/popup-before-after.webp", alt: "The popup before, in 1.1.2, and after, in 1.1.3", w: 1361, h: 1130 } },
    ],
    groups: [
      {
        title: "Work on the live page",
        items: [
          "Draw on Page: pen, highlighter, arrows, shapes, text and sticky notes right on a website, then capture it with your marks in place. Marks are saved for each page address on your device.",
          "Redact page: hide emails, card numbers, phone numbers, ID numbers and API keys on the live page before you capture, at any length. Click anything else to hide it too. Done puts the page back.",
          "Measure: hover any element for a card that says what it is, its size, padding, margin and text style. Click one to see the gap to another, drag for a free ruler, and pick any color on screen.",
          "Capture Element: hover, use the arrow keys to pick a parent or child, and click.",
          "Delay: wait 3, 5 or 10 seconds before a full-page or visible capture, so you can open a menu or hover a tooltip first.",
        ],
      },
      {
        title: "After a capture",
        items: [
          "Recent captures stay in a small stack on the page. Copy, save, edit or pin any of them, or drag one onto your desktop or into a folder. The stack tucks away when you’re not using it.",
          "Choose what happens after a capture in Settings: show the card, copy, save as PNG or PDF, open the editor, or pin it on the page.",
          "QR codes and barcodes in a capture are read on your device and listed on its card. In the editor, Find codes lists every code in a long capture. Only web links get an Open button.",
          "Pin a capture over any page as a reference.",
          "Search past captures by the words inside them, the page title or the address. Switch it off in Settings.",
        ],
      },
      {
        title: "Editor, privacy and sharing",
        items: [
          "Auto-redact finds emails, card numbers, phone numbers, ID numbers, IP addresses and API keys, and covers them with boxes you review before export.",
          "Beautify: your own image as a background, a built-in set of generated wallpapers, border and text watermark, nine-point alignment, perspective mockups and progressive blur. Save, import and export presets as files you can share.",
          "Crop now carries your annotations into the cropped image so they stay editable, and undo and redo restore the image size too.",
          "Step-by-step guides: gather up to 30 captures, write a line under each, then export a PDF or a Markdown ZIP with its images.",
        ],
      },
      {
        title: "Capture engine",
        items: [
          "Landing-page mode for pages animated by scripts: GoFully photographs every half screen, keeps the middle of each photo and waits for the page to settle, so scroll effects no longer leave broken tiles. Automatic by default, or choose it in Settings.",
          "Scroll-driven animations and fade-in effects are put in their finished state before each photo, pinned sections are put back in the right place, and the page’s own behavior is restored afterwards.",
          "The editor zooms to 1000% and lets you scroll to every part of a tall page, from the very top to the very bottom.",
        ],
      },
      {
        title: "Redesign",
        items: [
          "One design system across the extension and the website: the same colors, type, spacing and icon set on the popup, editor, settings, help and guides, and on every page of the site. The extension keeps its light and dark themes.",
          "Settings and Help use the full width of the window, and the loading card is a small, quiet one.",
          "A confirmation before saving asks whether to include your annotations, and never drops a blur or redaction without telling you.",
        ],
      },
      {
        title: "Security and reliability",
        items: [
          "Extension pages can’t fetch from the internet, load remote images or scripts, or embed frames. Websites can read only the font and the shutter sound from the extension.",
          "Images passed between parts of the extension are checked to be plain raster images, and page text is never turned into markup.",
          "The release package is checked against a locked list of permissions and files before it can be built, and a test fails if anything outside the list sneaks in.",
          "No known vulnerabilities in any dependency, and hundreds of automated tests cover the extension, including tests that feed in hostile page content.",
          "Keyboard shortcuts always show a confirmation or a clear message when a capture can’t run, and Settings lists the shortcuts Chrome has bound and flags any that another extension took.",
          "The OCR engine starts reliably in more browser setups.",
        ],
      },
    ],
  },
  {
    id: "v1-1-2",
    tag: "v1.1.2",
    status: "shipped",
    date: "September 2026",
    title: "Capture reliability, history, and a better homepage",
    summary: "Competitive improvements across the extension and website — more reliable captures, a redesigned export flow, and a complete homepage overhaul.",
    groups: [
      {
        title: "Capture engine",
        items: [
          "One Image Quality setting (Low/Medium/High/Maximum) now controls both JPG and WebP exports, replacing the old JPG-only quality slider.",
          "Video auto-pause during capture — playing videos no longer corrupt stitched frames.",
          "Cookie banner and modal auto-dismiss before capture starts.",
          "Seam verification in scroll-stitch — detects and re-captures misaligned frame boundaries.",
          "Full-page capture now re-checks for sticky/fixed headers after every scroll step, fixing header duplication on sites where a header only becomes fixed after scrolling (a common WordPress/Shopify/Bootstrap pattern).",
          "Fixed a race where the in-page “Capturing page…” badge could occasionally get baked into the screenshot itself, across full-page, visible-area, and selected-area capture.",
          "Fixed the editor export crashing at 500%+ zoom — canvas.toDataURL() was multiplying from the already-zoomed display size instead of the base image.",
        ],
      },
      {
        title: "Editor & workflow",
        items: [
          "Screenshot history with thumbnail grid — browse and reopen past captures from the popup, stored locally on-device.",
          "Browser frame in Beautify now shows the real captured page URL with lock icon.",
          "Unsaved changes protection — warns before closing the editor with unfinished work.",
          "Editor toolbar now adapts to laptop/tablet widths — color swatches collapse into a popover instead of overflowing.",
          "Annotation color is now session-only and no longer carries over between unrelated captures.",
          "JPG added alongside PNG/WebP/PDF as a one-click quick-export option on the Visible Area and Selected Area result cards, not just the full editor.",
          "Popup and settings version number now reads live from the extension manifest instead of a hardcoded string that had drifted out of date.",
          "Rectangle and Ellipse tools consolidated into a single Shape button with a dropdown — now six shapes (Rectangle, Square, Circle, Ellipse, Triangle, Polygon), not two.",
          "Editor zoom raised from 500% to 1000% for pixel-precise annotation on large captures.",
          "Fixed the “Include Annotations” export toggle’s invisible hit-area covering the whole export panel and intercepting clicks on Save/PDF/WebP.",
        ],
      },
      {
        title: "Personalization & Beautify",
        items: [
          "Interface language and light/dark theme options in Settings.",
          "OCR language selection — recognize text in Spanish, French, German, Portuguese, or Simplified Chinese, still fully on-device.",
          "Highlighter tool, for drawing attention instead of hiding it.",
          "Save your own Beautify background, frame, and padding as a reusable preset.",
          "Multi-image collage layouts — arrange captures side-by-side or stacked in one composition.",
          "A gradient and pattern background library for Beautify.",
          "More device frames, including phone and Windows-style.",
          "Optional URL and timestamp stamp on capture.",
          "“Copy as JSON” quick action after OCR, alongside plain text.",
        ],
      },
      {
        title: "Website",
        items: [
          "New “Capture History” feature section on the homepage — highlighting local, on-device screenshot history with nothing ever uploaded.",
          "Rich structured data (JSON-LD) across all pages for better search visibility.",
          "Custom 404 page with helpful navigation.",
          "Social proof bar on homepage — CWS rating, trust signals.",
          "Competitor comparison table — 13 features across 4 extensions.",
          "User reviews section with testimonials.",
          "Strengthened final CTA with trust checkmarks.",
          "Three new SEO guides: full-page PDF export, screenshot beautification, and privacy-first tools.",
        ],
      },
    ],
  },
  {
    id: "v1-1-1",
    tag: "v1.1.1",
    status: "shipped",
    date: "September 2026",
    title: "A complete redesign, top to bottom",
    summary: "Every screen rebuilt on one consistent design system, refreshed onboarding, and export bugs that had been broken for a while.",
    groups: [
      {
        title: "Redesign",
        items: [
          "Editor, popup, and every screen rebuilt on one consistent design system — zero-radius corners, CleanShot-style interactivity, unified icons and spacing.",
          "New logo integrated everywhere it appears — popup, editor, toolbar icon, favicons, and the extensions page.",
          "An accessibility pass across the whole extension — fixed contrast, heading structure, and motion issues.",
        ],
      },
      {
        title: "Onboarding & polish",
        items: [
          "Fixed tooltip contrast and consistency, plus a shake bug on the help page.",
          "Fixed an onboarding overlap that could hide part of the first-run flow.",
          "Done and Cancel buttons no longer scroll off-screen during scrolling capture.",
        ],
      },
      {
        title: "Beautify & export",
        items: [
          "Beautify and crop are now correctly included in exports — previously dropped in some cases.",
          "4K UHD is now the default export and copy quality, in both the editor and the popup’s quick-copy.",
          "Fixed blurry exports caused by an image-caching bug.",
          "Fixed the export quality dropdown (Native / 1080p HD / 4K UHD) having no effect on the actual output.",
        ],
      },
      {
        title: "Bug fixes",
        items: [
          "Fixed full-page capture only grabbing the viewport on pages with nested scroll containers.",
          "Fixed capture sound being missing or broken across capture modes.",
          "Fixed uninstall-feedback links pointing at the wrong URL.",
          "Removed dead legacy marketing files that were being bundled into the extension package.",
        ],
      },
    ],
  },
  {
    id: "v1-0-0",
    tag: "v1.0.0",
    status: "shipped",
    date: "August 2026",
    title: "Capture, read, and mark it up — all on-device",
    summary: "The first release shipped the whole workflow at once: capture a page, pull text out of it, mark it up, and export — with zero server round-trip at any step.",
    groups: [
      {
        title: "Full-page capture",
        items: [
          "Full page, region, or scrolling-feed capture modes.",
          "Automatically manages sticky nav bars and pre-triggers lazy-loaded media; stitches long pages with zero overlap.",
        ],
        shots: [{ src: "/features/feature-1.webp", alt: "Full-page capture of a long webpage", w: 1536, h: 1024 }],
      },
      {
        title: "Read what’s on screen",
        items: ["A local WebAssembly model reads text and code out of any image and copies it straight to the clipboard."],
        shots: [{ src: "/features/feature-2.webp", alt: "On-device OCR text extraction result", w: 1536, h: 1024 }],
      },
      {
        title: "Mark it up, keep it private",
        items: [
          "Arrows, shapes, and callouts, plus one-click blur and pixelate for sensitive info.",
          "Export to clipboard, PNG, or a paginated PDF, straight from the result bar.",
        ],
        shots: [
          { src: "/features/feature-3.webp", alt: "Annotated screenshot with arrows and callouts", w: 1536, h: 1024 },
          { src: "/features/feature-4.webp", alt: "Export result card with copy, PNG, and PDF options", w: 923, h: 686, fit: "contain" },
        ],
      },
    ],
  },
  {
    id: "origin",
    tag: "Origin",
    status: "origin",
    title: "Cloud tools upload before you can even edit",
    summary:
      "Every other screenshot tool sends the capture to a server first — your screen, in someone else’s cloud, before you’ve even cropped it. GoFully started as a bet that the whole workflow could run locally instead.",
    groups: [],
  },
];

function ReleaseEntry({ r }: { r: Release }) {
  const s = STATUS[r.status];
  const hasHighlights = !!r.highlights?.length;
  return (
    <li className={`gf-cl-item gf-cl-item--${r.status}`} id={r.id}>
      <aside className="gf-cl-meta" aria-label={`${r.tag} details`}>
        <span className="gf-cl-tag">{r.tag}</span>
        {r.date && <span className="gf-cl-date">{r.date}</span>}
        <span className={`gf-badge gf-badge--sm gf-badge--${s.tone}`}>{s.label}</span>
      </aside>
      <article className="gf-cl-body">
        <header>
          <h2 className="gf-cl-title">{r.title}</h2>
          <p className="gf-cl-sum">{r.summary}</p>
        </header>
        {r.highlights?.map((h) => (
          <section key={h.title} className="gf-cl-feat">
            <h3>{h.title}</h3>
            <p>{h.body}</p>
            {h.shot && (
              <figure className="gf-cl-shot">
                <ProductShot src={h.shot.src} alt={h.shot.alt} />
              </figure>
            )}
          </section>
        ))}
        {r.groups.length > 0 && (
          <div className={hasHighlights ? "gf-cl-more" : "gf-cl-groups"}>
            {hasHighlights && <h3>Everything else in {r.tag}</h3>}
            {r.groups.map((g, i) => (
              <section key={i} className="gf-cl-group">
                {g.title && (hasHighlights ? <h4>{g.title}</h4> : <h3>{g.title}</h3>)}
                <ul className="gf-list">
                  {g.items.map((it, j) => (
                    <li key={j}>{it}</li>
                  ))}
                </ul>
                {g.shots && (
                  <div className={`gf-cl-shots gf-cl-shots--${g.shots.length}`}>
                    {g.shots.map((sh) => (
                      <figure key={sh.src} className="gf-cl-shot">
                        <ProductShot src={sh.src} alt={sh.alt} />
                      </figure>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
        {r.note && <div className="gf-callout gf-rm-note"><p>{r.note}</p></div>}
      </article>
    </li>
  );
}

export default function RoadmapPage() {
  return (
    <div className="gf-industry min-h-screen">
      <SiteNav />

      <main id="main">

      <div className="gf-crumbs">
        <Breadcrumbs items={[{ label: "Roadmap" }]} />
      </div>

      <PageHeader
        eyebrow="Roadmap"
        title="What’s new in GoFully"
        lede="Every release with the screens that changed, and what’s coming next."
      >
        <nav className="gf-rm-jump" aria-label="Jump to release">
          {RELEASES.map((r) => (
            <a key={r.id} href={`#${r.id}`} className={`gf-rm-chip gf-rm-chip--${r.status}`}>
              {r.tag}
            </a>
          ))}
        </nav>
      </PageHeader>

      <div className="gf-cl">
        <ol className="gf-cl-list">
          {RELEASES.map((r) => (
            <ReleaseEntry key={r.id} r={r} />
          ))}
        </ol>
      </div>

      </main>

      <CtaBand from="roadmap" title="Try it on your next screenshot" sub="Free, offline, and ready in one click — no account, no setup." />

      <SiteFooterIndustry activeHref="/roadmap" />
    </div>
  );
}
