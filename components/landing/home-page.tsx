import { NewBadge } from "@/components/site/new-badge";
import Link from "next/link";
import { AddToChrome } from "@/components/site/chrome-button";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { CtaBand } from "@/components/site/content";
import { ProductWindow } from "./product-window";
import s from "./home.module.css";
import { Icon } from "@/components/site/icon";
import type { IconName } from "@/ui/ds/icons";
import { ArticlePage, BillingPage, Browser, DrawLayer, MeasurePage, PopupImage, PopupVideo, RedactBadge, StudioMock } from "./mocks";
import { CWS_URL } from "@/components/site/chrome-button";

// Home page, 1.3. Plan and wireframe: docs/website-v1.3-content.md and the "GoFully landing wireframe" canvas.
// One idea per screen, the real product as the picture. Every claim is traced to the extension.
// The pictures are the extension redrawn in HTML at its real size (./mocks.tsx), so they stay sharp at every width.

const JOBS: Array<{ id: string; icon: IconName; title: string; body: string }> = [
  { id: "capture", icon: "full-page", title: "Capture", body: "Full page, an area, an element or a scrolling panel" },
  { id: "record", icon: "record", title: "Record", body: "A tab, a window or the screen, with camera and mic" },
  { id: "edit", icon: "scissors", title: "Edit", body: "Trim, zoom on clicks, add text, export MP4" },
  { id: "redact", icon: "blur", title: "Redact", body: "Cover emails, cards and keys before you share" },
  { id: "measure", icon: "ruler", title: "Measure", body: "Sizes, gaps and colors on any live page" },
];

const ALL: Array<{ icon: IconName; title: string; body: string }> = [
  { icon: "full-page", title: "Full page", body: "Scrolls and stitches the whole page" },
  { icon: "region", title: "Selected area", body: "Drag a box around what matters" },
  { icon: "element", title: "Element", body: "Click one part of the page" },
  { icon: "scrolling", title: "Scrolling panel", body: "Captures a panel that scrolls on its own" },
  { icon: "draw", title: "Draw on page", body: "Mark up the live site, then capture" },
  { icon: "text-ocr", title: "Capture text", body: "Copy words out of any picture" },
  { icon: "auto-redact", title: "Auto-redact", body: "Finds emails, cards and keys for you" },
  { icon: "screen-camera", title: "Screen + camera", body: "You in a bubble over the recording" },
  { icon: "zoom-in", title: "Auto zoom", body: "Zooms in where you clicked" },
  { icon: "pdf", title: "PDF export", body: "Save a long page as one PDF" },
  { icon: "ruler", title: "Measure", body: "Sizes, padding and gaps in CSS pixels" },
  { icon: "lock", title: "On your device", body: "No account, no uploads, no watermark" },
];

const STEPS = [
  { n: "1", title: "Add it to Chrome", body: "One click from the Chrome Web Store. No account, nothing to sign.", keys: [["Alt", "S"]], hint: "opens GoFully" },
  { n: "2", title: "Capture or record", body: "Pick a mode in the popup, or skip it with a shortcut.", keys: [["Ctrl", "Shift", "F"], ["Ctrl", "Shift", "A"]], hint: "full page · area (⌘ on Mac)" },
  { n: "3", title: "Edit and save", body: "Mark up, blur or trim, then copy it or save the file.", formats: ["PNG", "JPG", "WebP", "PDF", "MP4", "WebM"] },
];

const ROLES: Array<{ who: string; body: string; uses: string[]; href: string; pic: "measure" | "draw" | "redact" | "studio" }> = [
  { who: "Designers", body: "Check spacing and colors on the live build, and keep whole-page references.", uses: ["Measure", "Grid check", "Full page"], href: "/use-cases/designers", pic: "measure" },
  { who: "Developers and QA", body: "Capture the exact element, record the bug with clicks shown, and point at it.", uses: ["Element", "Record", "Draw"], href: "/use-cases/developers-and-qa", pic: "draw" },
  { who: "Support", body: "Hide customer details before you share, and send a quick how-to video.", uses: ["Redact page", "Record", "Steps"], href: "/use-cases/support", pic: "redact" },
  { who: "Product and marketing", body: "Turn a walkthrough into a polished demo with zoom, captions and a backdrop.", uses: ["Auto zoom", "Backgrounds", "MP4"], href: "/use-cases/product-and-marketing", pic: "studio" },
];

const FAQ: Array<[string, string]> = [
  ["What is GoFully?", "A free Chrome extension for full-page screenshots and screen recording, with an editor for both."],
  ["Is it really free?", "Yes. Every feature, no paid plan, no watermark."],
  ["Do you upload my screenshots or videos?", "No. Everything stays on your device. GoFully has no account system and no server that receives them."],
  ["Is there a time limit on recordings?", "GoFully sets none. Free space on your device is the only limit."],
  ["Which browsers does it work in?", "Chrome and browsers built on it: Edge, Brave, Arc and Opera."],
  ["How is it different from GoFullPage or Loom?", "Screenshots and recording in one extension, edited on your device, with no account. See the full comparisons."],
];

function RolePic({ pic }: { pic: "measure" | "draw" | "redact" | "studio" }) {
  if (pic === "studio") return <div aria-hidden="true" className={`${s.rolePic} ${s.tintLilac}`}><StudioMock compact /></div>;
  if (pic === "redact") return <div aria-hidden="true" className={`${s.rolePic} ${s.tintGreen}`}><Browser host="app.okafor.studio" path="/billing"><BillingPage /></Browser></div>;
  if (pic === "draw") return <div aria-hidden="true" className={`${s.rolePic} ${s.tintPeach}`}><Browser host="northwind.example" path="/night-skies"><ArticlePage /><DrawLayer /></Browser></div>;
  return <div aria-hidden="true" className={`${s.rolePic} ${s.tintBlue}`}><Browser host="pricing.example" path="/plans"><MeasurePage /></Browser></div>;
}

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

        {/* Five jobs */}
        <section className={s.statement} aria-labelledby="jobs-title">
          <div className={s.wrap}>
            <h2 id="jobs-title" className={s.big}>Screenshots and demos,<br />without the five-app routine</h2>
            <ul className={s.jobs}>
              {JOBS.map((j) => (
                <li key={j.id}>
                  <a href={`#${j.id}`} className={s.job}>
                    <span className={s.jobIco}><Icon name={j.icon} size={24} /></span>
                    <b>{j.title}</b>
                    <span>{j.body}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Bento */}
        <section id="features" className={s.bentoSec} aria-labelledby="bento-title">
          <div className={s.wrap}>
            <h2 id="bento-title" className={s.h2Lg}>Capture it. Explain it.<br />Keep it on your device.</h2>
            <div className={s.bento}>
              <article id="capture" className={`${s.cell} ${s.tintLilac}`}>
                <div className={s.cellText}>
                  <h3><NewBadge href="/features/full-page-screenshot" above />Capture anything</h3>
                  <p>The whole page, one element, a scrolling panel or a region. GoFully scrolls, stitches and stops sticky headers repeating.</p>
                  <Link href="/features/full-page-screenshot" className={s.more}>See every capture mode →</Link>
                </div>
                <div className={s.cellPic} aria-hidden="true"><PopupImage /></div>
              </article>

              <article id="redact" className={`${s.cell} ${s.tintGreen}`}>
                <div className={s.cellText}>
                  <h3><NewBadge href="/features/redact" above />Hide private details</h3>
                  <p>Cover emails, card numbers and keys on the live page before you capture or record.</p>
                  <Link href="/features/redact" className={s.more}>See redaction →</Link>
                </div>
                <div className={`${s.cellPic} ${s.cellPicWide} ${s.cellTall}`} aria-hidden="true">
                  <Browser host="app.okafor.studio" path="/billing"><BillingPage /></Browser>
                  <div className={s.floatBadge}><RedactBadge /></div>
                </div>
              </article>

              <article id="record" className={`${s.cell} ${s.cellWide} ${s.tintBlue}`}>
                <div className={s.cellText}>
                  <h3><NewBadge href="/features/screen-recorder" above />Record your screen</h3>
                  <p>A tab, a window or the whole screen, with your camera and mic.</p>
                  <ul className={s.ticks}>
                    <li><Icon name="check" size={16} />Screen, screen and camera, or camera alone</li>
                    <li><Icon name="check" size={16} />Microphone and tab audio, with a countdown</li>
                    <li><Icon name="check" size={16} />Saved every second, so a crash doesn’t lose the take</li>
                    <li><Icon name="check" size={16} />No time limit set by GoFully</li>
                  </ul>
                  <Link href="/features/screen-recorder" className={s.more}>See screen recording →</Link>
                </div>
                <div className={s.cellPic} aria-hidden="true"><PopupVideo /></div>
              </article>

              <article id="edit" className={`${s.cell} ${s.cellWide} ${s.tintPlain}`}>
                <div className={s.cellText}>
                  <h3><NewBadge href="/features/video-editor" above />Edit it into a demo</h3>
                  <p>Trim, speed up, zoom in on your clicks, add text and blur. Then export an MP4 or WebM in seconds.</p>
                  <ul className={s.chips} aria-label="Video Studio tools">
                    {["Auto zoom", "Text", "Blur", "Camera layouts", "Backgrounds"].map((c) => <li key={c} className={s.chipSm}>{c}</li>)}
                  </ul>
                  <Link href="/features/video-editor" className={s.more}>See the Video Studio →</Link>
                </div>
                <div className={`${s.cellPic} ${s.cellPicWide}`} aria-hidden="true"><StudioMock /></div>
              </article>

              <article id="annotate" className={`${s.cell} ${s.tintPeach}`}>
                <div className={s.cellText}>
                  <h3><NewBadge href="/features/annotate" above />Mark it up</h3>
                  <p>Draw straight on the live page, or open the capture in the editor for arrows, text, shapes and blur.</p>
                  <Link href="/features/annotate" className={s.more}>See annotation →</Link>
                </div>
                <div className={`${s.cellPic} ${s.cellPicWide}`} aria-hidden="true">
                  <Browser host="northwind.example" path="/night-skies"><ArticlePage /><DrawLayer /></Browser>
                </div>
              </article>

              <article id="measure" className={`${s.cell} ${s.tintBlue}`}>
                <div className={s.cellText}>
                  <h3><NewBadge href="/features/measure" above />Measure any page</h3>
                  <p>Sizes, padding, gaps and colors in CSS pixels, on any site. No dev tools needed.</p>
                  <Link href="/features/measure" className={s.more}>See Measure →</Link>
                </div>
                <div className={`${s.cellPic} ${s.cellPicWide}`} aria-hidden="true">
                  <Browser host="pricing.example" path="/plans"><MeasurePage /></Browser>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Everything included */}
        <section className={s.allSec} aria-labelledby="all-title">
          <div className={s.wrap}>
            <h2 id="all-title" className={s.h2Lg}>Everything is included.<br />Nothing to unlock.</h2>
            <ul className={s.pills}>
              {ALL.map((f) => (
                <li key={f.title} className={s.pill}>
                  <span className={s.pillIco}><Icon name={f.icon} size={20} /></span>
                  <span><b>{f.title}</b><small>{f.body}</small></span>
                </li>
              ))}
            </ul>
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
                  <RolePic pic={r.pic} />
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
