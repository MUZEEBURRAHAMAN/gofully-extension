import { NewBadge } from "@/components/site/new-badge";
import Image from "next/image";
import Link from "next/link";
import { AddToChrome } from "@/components/site/chrome-button";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { CtaBand } from "@/components/site/content";
import { ProductWindow } from "./product-window";
import s from "./home.module.css";
import { closeShot } from "@/components/site/hero-shot";
import { CWS_URL } from "@/components/site/chrome-button";

// Home page, 1.3. Plan and wireframe: docs/website-v1.3-content.md and the "GoFully landing wireframe" canvas.
// One idea per screen, the real product as the picture. Every claim is traced to the extension.
// Screenshots come from public/landing/win (scripts/landing-shots/crop-windows.mjs): the browser window alone,
// for the hero; feature rows use the close-ups in public/landing/close.

/** A close-up of the real extension on a tinted stage. */
function Shot({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  return (
    <div className={s.shot}>
      <Image src={closeShot(src)} alt={alt} width={1600} height={1000} sizes={sizes} quality={90} className={s.shotWin} />
    </div>
  );
}

const FEATURES: Array<{ id: string; title: string; body: string; chips: string[]; href: string; img: string; alt: string; more: string }> = [
  {
    id: "capture",
    title: "Capture anything",
    body: "The whole page, one element, a scrolling panel or a region. GoFully scrolls, stitches and stops sticky headers repeating.",
    chips: ["Full page", "Visible area", "Region", "Element", "Scrolling panel"],
    href: "/features/full-page-screenshot",
    img: "/landing/win/full-page-2.webp", alt: "The GoFully popup listing its capture modes over a long article",
    more: "See every capture mode",
  },
  {
    id: "record",
    title: "Record your screen",
    body: "A tab, a window or the whole screen, with your camera and mic. Saved every second, so a crash doesn’t lose the take.",
    chips: ["Screen", "Screen + camera", "Camera"],
    href: "/features/screen-recorder",
    img: "/landing/win/record-1.webp", alt: "The GoFully popup on its Video tab: record screen, screen and camera, or camera only",
    more: "See screen recording",
  },
  {
    id: "edit",
    title: "Edit it into a demo",
    body: "Trim, speed up, zoom in on your clicks, add text and blur. Then export an MP4 or WebM in seconds.",
    chips: ["Auto zoom", "Text", "Blur", "Camera layouts", "Backgrounds"],
    href: "/features/video-editor",
    img: "/landing/win/record-5.webp", alt: "The Video Studio zoomed in on a click, with the Clicks and keys controls",
    more: "See the Video Studio",
  },
  {
    id: "annotate",
    title: "Mark it up",
    body: "Draw straight on the live page, or open the capture in the editor for arrows, text, shapes and blur.",
    chips: ["Pen", "Highlighter", "Arrow", "Text", "Shapes"],
    href: "/features/annotate",
    img: "/landing/win/draw-3.webp", alt: "A circle, an arrow and a note drawn on a live article",
    more: "See annotation",
  },
  {
    id: "redact",
    title: "Hide private details",
    body: "Cover emails, card numbers and keys on the live page before you capture or record.",
    chips: ["Redact page", "Auto-redact", "Blur"],
    href: "/features/redact",
    img: "/landing/win/redact-page-3.webp", alt: "Private details covered on a live billing page",
    more: "See redaction",
  },
  {
    id: "measure",
    title: "Measure any page",
    body: "Sizes, padding, gaps and colors in CSS pixels, on any site. No dev tools needed.",
    chips: ["Size", "Gap", "Color", "Grid check"],
    href: "/features/measure",
    img: "/landing/win/measure-4.webp", alt: "Elements measured on a live page with their sizes and gaps",
    more: "See Measure",
  },
];

const STEPS = [
  { n: "1", title: "Add it to Chrome", body: "One click from the Chrome Web Store. No account, nothing to sign.", keys: [["Alt", "S"]], hint: "opens GoFully" },
  { n: "2", title: "Capture or record", body: "Pick a mode in the popup, or skip it with a shortcut.", keys: [["Ctrl", "Shift", "F"], ["Ctrl", "Shift", "A"]], hint: "full page · area (⌘ on Mac)" },
  { n: "3", title: "Edit and save", body: "Mark up, blur or trim, then copy it or save the file.", formats: ["PNG", "JPG", "WebP", "PDF", "MP4", "WebM"] },
];

const ROLES: Array<{ who: string; body: string; uses: string[]; href: string; img: string; alt: string }> = [
  { who: "Designers", body: "Check spacing and colors on the live build, and keep whole-page references.", uses: ["Measure", "Grid check", "Full page"], href: "/use-cases/designers", img: "/landing/win/measure-3.webp", alt: "Two cards measured on a live page" },
  { who: "Developers and QA", body: "Capture the exact element, record the bug with clicks shown, and point at it.", uses: ["Element", "Record", "Draw"], href: "/use-cases/developers-and-qa", img: "/landing/win/element-2.webp", alt: "One card selected on a page, with its size shown" },
  { who: "Support", body: "Hide customer details before you share, and send a quick how-to video.", uses: ["Redact page", "Record", "Steps"], href: "/use-cases/support", img: "/landing/win/redact-page-2.webp", alt: "A customer page with private details covered" },
  { who: "Product and marketing", body: "Turn a walkthrough into a polished demo with zoom, captions and a backdrop.", uses: ["Auto zoom", "Backgrounds", "MP4"], href: "/use-cases/product-and-marketing", img: "/landing/win/record-3.webp", alt: "A demo being edited in the Video Studio" },
];

const FAQ: Array<[string, string]> = [
  ["What is GoFully?", "A free Chrome extension for full-page screenshots and screen recording, with an editor for both."],
  ["Is it really free?", "Yes. Every feature, no paid plan, no watermark."],
  ["Do you upload my screenshots or videos?", "No. Everything stays on your device. GoFully has no account system and no server that receives them."],
  ["Is there a time limit on recordings?", "GoFully sets none. Free space on your device is the only limit."],
  ["Which browsers does it work in?", "Chrome and browsers built on it: Edge, Brave, Arc and Opera."],
  ["How is it different from GoFullPage or Loom?", "Screenshots and recording in one extension, edited on your device, with no account. See the full comparisons."],
];

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className={s.keys}>
      {keys.map((k, i) => <kbd key={i}>{k}</kbd>)}
    </span>
  );
}

export function HomePage() {
  return (
    <div className={s.page}>
      <SiteNav />

      <main id="main">
        {/* Hero */}
        <section className={s.hero} aria-labelledby="hero-title">
          <div className={s.wrap}>
            <h1 id="hero-title" className={s.h1}>
              Capture and record your screen.
              <span className={s.h1Grey}> Edited and saved on your device.</span>
            </h1>
            <div className={s.heroCta}>
              <AddToChrome size="lg" from="home-hero" />
              <span className={s.muted}>No account · No watermark · Chrome, Edge and Brave</span>
            </div>
            <ProductWindow />
          </div>
        </section>

        {/* Proof: the rating only, until real review quotes are added */}
        <section className={s.proof} aria-label="Rating">
          <p>
            <span className={s.stars} aria-hidden="true">★★★★★</span>
            <a href={`${CWS_URL}/reviews`} target="_blank" rel="noreferrer">4.9 on the Chrome Web Store · read the reviews</a>
          </p>
        </section>

        {/* Statement */}
        <section className={s.statement} aria-label="What GoFully replaces">
          <div className={s.wrapNarrow}>
            <p className={s.big}>Screenshots and demos, without the five-app routine.</p>
            <p className={s.bigGrey}>
              <a href="#capture">Capture</a> the page, <a href="#redact">hide</a> what’s private, <a href="#record">record</a> the walkthrough and <a href="#edit">save</a> it, all in your browser.
            </p>
          </div>
        </section>

        {/* Feature rows */}
        <section id="features" className={s.features} aria-label="Features">
          <div className={s.wrap}>
            {FEATURES.map((f, i) => (
              <article key={f.title} id={f.id} className={`${s.row} ${i % 2 ? s.rowFlip : ""}`}>
                <Shot src={f.img} alt={f.alt} sizes="(max-width: 900px) 100vw, 720px" />
                <div className={s.rowText}>
                  <h2 className={s.h2}><NewBadge href={f.href} above />{f.title}</h2>
                  <p>{f.body}</p>
                  <ul className={s.chips} aria-label={`${f.title} options`}>
                    {f.chips.map((c) => <li key={c} className={s.chipSm}>{c}</li>)}
                  </ul>
                  <Link href={f.href} className={s.more}>{f.more} →</Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className={s.steps} aria-labelledby="steps-title">
          <div className={s.wrap}>
            <h2 id="steps-title" className={s.h2Lg}>From click to file in three steps</h2>
            <ol className={s.stepList}>
              {STEPS.map((st) => (
                <li key={st.n} className={s.step}>
                  <span className={s.stepN} aria-hidden="true">{st.n}</span>
                  <h3>{st.title}</h3>
                  <p>{st.body}</p>
                  <div className={s.stepFoot}>
                    {st.keys && (
                      <>
                        <span className={s.keyRow}>{st.keys.map((k, i) => <Keys key={i} keys={k} />)}</span>
                        <span className={s.keyHint}>{st.hint}</span>
                      </>
                    )}
                    {st.formats && (
                      <span className={s.formats}>{st.formats.map((f) => <span key={f}>{f}</span>)}</span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Who it's for */}
        <section className={s.roles} aria-labelledby="roles-title">
          <div className={s.wrap}>
            <div className={s.sectionHead}>
              <h2 id="roles-title" className={s.h2Lg}>Made for the way your team works</h2>
              <Link href="/use-cases" className={s.headNote}>All use cases →</Link>
            </div>
            <div className={s.roleGrid}>
              {ROLES.map((r) => (
                <Link key={r.who} href={r.href} className={s.role}>
                  <Shot src={r.img} alt={r.alt} sizes="(max-width: 900px) 100vw, 580px" />
                  <div className={s.roleText}>
                    <h3>{r.who}</h3>
                    <p>{r.body}</p>
                    <span className={s.roleUses}>{r.uses.join(" · ")}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className={s.faq} aria-labelledby="faq-title">
          <div className={s.wrapNarrow}>
            <h2 id="faq-title" className={s.h2Lg}>Frequently asked questions</h2>
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}<span aria-hidden="true">+</span></summary>
                <p>{a}</p>
              </details>
            ))}
            <Link href="/faq" className={s.more}>All questions →</Link>
          </div>
        </section>

      </main>

      <CtaBand title="Capture and record better, starting now." sub="Free, no account, and ready in the time it takes to read this line." from="home-final" />
      <SiteFooterIndustry />
    </div>
  );
}
