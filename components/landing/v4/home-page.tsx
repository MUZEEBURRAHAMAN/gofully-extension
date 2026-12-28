import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { AddToChrome, CWS_URL } from "@/components/site/chrome-button";
import { Icon } from "@/components/site/icon";
import { TryTools } from "@/components/landing/v2/try-tools";
import base from "@/components/landing/v2/v2.module.css";
import type { IconName } from "@/ui/ds/icons";
import { HeroScene } from "./hero-scene";
import { Stage } from "./stage";
import { CAPTURE, EDIT, RECORD } from "./views";
import h from "./home.module.css";

// One chapter per job, each with its own color and scenery (scripts/landing-shots/scenes.py).
// Every screen is the real extension on a made-up report (hero.mjs, tools.mjs). Every claim is traced to the
// extension or to components/compare/data.ts.

type Item = [IconName, string, string, string?];

const CAPTURE_MORE: Item[] = [
  ["scrolling", "Long pages, joined cleanly.", "GoFully scrolls and stitches for you, and stops sticky headers repeating.", "/features/full-page-screenshot"],
  ["timer", "Menus that won’t stay open.", "Set a delay, open the menu, wait for the shot.", "/guides/how-to-screenshot-a-hover-menu-or-dropdown"],
  ["search", "Every capture, findable.", "Search old screenshots by the words inside them.", "/guides/how-to-search-for-text-inside-old-screenshots"],
];
const EDIT_MORE: Item[] = [
  ["region", "Crop to an exact shape.", "16:9, 1:1, A4 or a post for X.", "/guides/how-to-crop-a-screenshot-to-an-exact-aspect-ratio"],
  ["list", "Build a step-by-step guide.", "Collect captures, then export a PDF or Markdown.", "/guides/how-to-make-a-step-by-step-guide-from-screenshots"],
  ["pin", "Pin a capture on top.", "Keep it in view while you work on the page.", "/guides/how-to-pin-a-screenshot-on-top-of-a-web-page"],
];
const RECORD_MORE: Item[] = [
  ["screen-camera", "You, in the corner.", "Your camera as a bubble, a circle or side by side.", "/features/screen-recorder"],
  ["shield", "A crash won’t lose the take.", "Every second is saved as you record.", "/features/screen-recorder"],
  ["video", "A real MP4, no watermark.", "720p up to the original size, with no time limit set by GoFully.", "/features/video-editor"],
];
const PRIVATE: Item[] = [
  ["offline", "No server receives them", "Capturing, recording, editing and reading text all happen inside your browser."],
  ["lock", "No account to make", "Add it to Chrome and use it. There is nothing to sign up for."],
  ["check", "No paid plan", "Every feature is free, and nothing you save carries a watermark."],
];
const COMPARE: Array<[string, string, string, string]> = [
  ["Full page screenshots", "Yes", "Yes", "No"],
  ["Screen recording", "Yes, no time limit set", "Not offered", "5 minutes per video on the free plan"],
  ["Copy text from a picture", "Yes, 6 languages", "Not offered", "No"],
  ["Account", "Not needed", "Not needed for capture", "Required"],
  ["Price", "Free, all features", "Free capture, paid editing", "Free Starter plan, paid plans above it"],
];
const FAQ: Array<[string, string]> = [
  ["Is it really free?", "Yes. Every feature, with no paid plan and no watermark."],
  ["Do you upload my screenshots or videos?", "No. They stay on your device. GoFully has no account system and no server that receives them."],
  ["Is there a time limit on recordings?", "GoFully sets none. Free space on your device is the only limit."],
  ["Which browsers does it work in?", "Chrome and browsers built on it: Edge, Brave, Arc and Opera."],
];

function Chapter({ id, tone, icon, label, title, children, stage, more }: { id: string; tone: string; icon: IconName; label: string; title: string; children: React.ReactNode; stage: React.ReactNode; more?: Item[] }) {
  return (
    <section id={id} className={`${h.chapter} ${h[tone]}`} aria-labelledby={`${id}-title`}>
      <div className={h.head}>
        <span className={h.tag}><i><Icon name={icon} size={14} /></i>{label}</span>
        <h2 id={`${id}-title`}>{title}</h2>
        <p>{children}</p>
      </div>
      {stage}
      {more && <ul className={h.more}>{more.map(([ic, t, b, href]) => <li key={t}><i><Icon name={ic} size={18} /></i><p><Link href={href!}>{t}</Link> {b}</p></li>)}</ul>}
    </section>
  );
}

export function HomePageV4() {
  return (
    <div className={`${base.page} ${base.light} ${h.page}`}>
      <SiteNav />
      <main id="main">
        <section className={h.hero} aria-labelledby="hero-title">
          <Image src="/landing/scenes/hero.webp" fill priority sizes="100vw" alt="" className={h.sky} />
          <div className={h.clouds} aria-hidden="true"><i /><i /><i /></div>
          <nav className={h.jump} aria-label="What GoFully does">
            <a href="#capture"><Icon name="full-page" size={17} />Capture</a><a href="#edit"><Icon name="edit" size={17} />Edit</a><a href="#hide"><Icon name="auto-redact" size={17} />Hide</a><a href="#record"><Icon name="record" size={17} />Record</a>
          </nav>
          <h1 id="hero-title">Screenshot the whole page in one click.</h1>
          <p className={h.lede}>A free Chrome extension for full page screenshots and screen recording. Mark up, hide private details and save, all on your own computer.</p>
          <div className={h.cta}><AddToChrome size="lg" from="home-hero" /><Link href="/demo" className={h.second}>Try the live demo</Link></div>
          <p className={h.trust}>No account. No watermark. <a href={`${CWS_URL}/reviews`} target="_blank" rel="noreferrer">Rated 4.9 on the Chrome Web Store</a></p>
          <HeroScene />
        </section>

        <Chapter id="capture" tone="blue" icon="full-page" label="Capture" title="The whole page, or just the part you need." more={CAPTURE_MORE} stage={<Stage scene="blue" label="Ways to capture" views={CAPTURE} />}>
          Take a page from top to bottom, or <b>pick out one piece</b> without cropping it afterwards.
        </Chapter>

        <Chapter id="edit" tone="amber" icon="edit" label="Edit" title="Show people exactly where to look." more={EDIT_MORE} stage={<Stage scene="amber" label="Ways to edit" views={EDIT} />}>
          Your capture opens in the editor, ready to <b>mark up, style and save</b> as PNG, JPG, WebP or PDF.
        </Chapter>

        <Chapter id="hide" tone="green" icon="auto-redact" label="Hide" title="Cover what’s private before you share." stage={
          <div className={h.stage}><div className={`${h.land} ${h.live}`}><Image src="/landing/scenes/green.webp" fill sizes="(max-width: 1240px) 100vw, 1200px" alt="" /><div className={h.note}><TryTools /></div></div></div>
        }>
          Try it on this message. <b>Click any word to cover it,</b> or let GoFully find the email, card and phone number.
        </Chapter>

        <Chapter id="record" tone="violet" icon="record" label="Record" title="When a picture isn’t enough, record it." more={RECORD_MORE} stage={<Stage scene="violet" label="What the Video Studio does" views={RECORD} />}>
          Record a tab, a window or your whole screen, then <b>edit it in the Video Studio</b>, inside the same extension.
        </Chapter>

        <section className={`${h.chapter} ${h.blue}`} aria-labelledby="private-title">
          <div className={h.head}>
            <span className={h.tag}><i><Icon name="shield" size={14} /></i>Private</span>
            <h2 id="private-title">Your captures never leave your computer.</h2>
            <p>We couldn’t look at your screenshots if we wanted to. <Link href="/security">Read how it works</Link></p>
          </div>
          <ul className={h.facts}>{PRIVATE.map(([ic, t, b]) => <li key={t}><i><Icon name={ic} size={22} /></i><h3>{t}</h3><p>{b}</p></li>)}</ul>
        </section>

        <section className={h.chapter} aria-labelledby="compare-title">
          <div className={h.head}>
            <h2 id="compare-title">One free extension instead of two.</h2>
            <p>GoFullPage takes screenshots. Loom records videos. GoFully does both.</p>
          </div>
          <div className={h.table} tabIndex={0} role="region" aria-labelledby="compare-title">
            <table>
              <thead><tr><td /><th scope="col">GoFully</th><th scope="col">GoFullPage</th><th scope="col">Loom</th></tr></thead>
              <tbody>{COMPARE.map(([f, ...v]) => <tr key={f}><th scope="row">{f}</th>{v.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className={h.swipe} aria-hidden="true">Swipe the table sideways to see all of it →</p>
          <p className={h.small}>Pick Loom if you need share links, comments and view counts: GoFully gives you the file instead. Based on public pages as of December 2026. <Link href="/alternatives">See the full comparisons</Link></p>
        </section>

        <section className={`${h.chapter} ${h.faq}`} aria-labelledby="faq-title">
          <div><h2 id="faq-title">Questions, answered.</h2><p>Something else? <Link href="/support">Ask us</Link>, or see <Link href="/faq">all questions</Link>.</p></div>
          <div>{FAQ.map(([q, a]) => <details key={q}><summary>{q}<i><Icon name="add" size={18} /></i></summary><p>{a}</p></details>)}</div>
        </section>

        <section className={`${h.chapter} ${h.last}`} aria-labelledby="end-title">
          <h2 id="end-title">Ready for your next screenshot?</h2>
          <p>Free, with no account and no watermark.</p>
          <AddToChrome size="lg" from="home-cta" />
        </section>
      </main>
      <SiteFooterIndustry />
    </div>
  );
}
