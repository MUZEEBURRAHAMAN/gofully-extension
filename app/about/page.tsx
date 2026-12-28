import type { Metadata } from "next";
import { PageJsonLd } from "@/components/page-jsonld";
import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { EndCall, pageClass, SceneHero } from "@/components/landing/v4/inner";
import { Manifesto } from "@/components/about/manifesto";
import s from "@/components/about/about.module.css";

export const metadata: Metadata = {
  title: "About GoFully",
  description:
    "Why GoFully exists: full-page screenshots, screen recording and editing in one free Chrome extension, with no account, no uploads and no watermark.",
  alternates: { canonical: "https://gofully.app/about" },
  openGraph: { images: ["/og-image.png"],
    title: "About GoFully",
    description: "Screenshots and screen recording in one free extension that keeps everything on your device.",
    url: "https://gofully.app/about",
    siteName: "GoFully",
  },
};

const REPO_URL = "https://github.com/MUZEEBURRAHAMAN/gofully-extension";

// Open-source work GoFully is built on (see package.json), named with what it does in GoFully.
const BUILT_ON = [
  { name: "Mediabunny", role: "MP4 and WebM export", href: "https://mediabunny.dev" },
  { name: "Tesseract.js", role: "Reading text from images", href: "https://tesseract.projectnaptha.com" },
  { name: "jsPDF", role: "PDF export", href: "https://github.com/parallax/jsPDF" },
  { name: "Next.js", role: "This website", href: "https://nextjs.org" },
];

// Where GoFully lives and where it is listed (the same badges as the footer).
const FOUND_ON = [
  { name: "Chrome Web Store", role: "Install, 4.9 rating", href: "https://chromewebstore.google.com/detail/gofully-full-page-screens/akfbmhmdlbmljklgajkgoekobofhhofc" },
  { name: "GitHub", role: "Source and issues", href: REPO_URL },
  { name: "Product Hunt", role: "Launch", href: "https://www.producthunt.com/products/gofully" },
  { name: "AlternativeTo", role: "Listing", href: "https://alternativeto.net/software/gofully/about/" },
  { name: "SaaSFame", role: "Listing", href: "https://saasfame.com/item/gofully-gofully-extensionvercelapp" },
  { name: "TinyShelf", role: "Listing", href: "https://www.tinyshelf.co/?ref=gofully.app" },
  { name: "ufind.best", role: "Listing", href: "https://ufind.best/products/gofully" },
  { name: "Dofollow.Tools", role: "Listing", href: "https://dofollow.tools" },
  { name: "Roadmap", role: "What ships next", href: "/roadmap" },
  { name: "Support", role: "Ideas and bug reports", href: "/support" },
];

// Dates from /roadmap.
const RELEASES = [
  { tag: "1.3", date: "December 2026", title: "Screen recording and the Video Studio" },
  { tag: "1.1.3", date: "November 2026", title: "Redact, measure and draw on the live page" },
  { tag: "1.1.2", date: "September 2026", title: "Steadier captures and a history" },
  { tag: "1.1.1", date: "September 2026", title: "A redesign, top to bottom" },
  { tag: "1.0", date: "August 2026", title: "Capture, read and mark it up" },
];

export default function AboutPage() {
  return (
    <div className={pageClass()}>
      <PageJsonLd path="/about" name="About GoFully" type="AboutPage" description="Why GoFully exists: full-page screenshots, screen recording and editing in one free Chrome extension, with no account, no uploads and no watermark." trail={[]} />
      <SiteNav />
      <main id="main">
        {/* The title, then the letter as a sheet of paper in the sky */}
        <SceneHero id="about-title" crumbs={[{ label: "About" }]} title="The screen studio that stays on your device.">
          <article className={s.letter}>
            <h2>Why GoFully exists</h2>
            <p>
              Taking a good screenshot of a web page should be easy. In practice it meant one extension that cut the page off
              halfway, another that wanted an account, an editor in a third tab, and an upload to someone else’s server before
              you could blur an email address. Recording a walkthrough added a fourth tool and a monthly plan. At every step,
              your screen, and whatever was on it, went somewhere else.
            </p>
            <h2>What we’re building</h2>
            <p>
              GoFully puts the whole job in one extension: capture the page, hide what’s private, record the walkthrough, edit
              it and save the file. All of it runs in your browser. There is no account, no upload and no watermark, because
              the parts that would need a server simply don’t exist. Each release adds a tool you would otherwise pay for
              separately, and keeps that promise.
            </p>
            <footer>
              <Image src="/about/signature.png" alt="Signature of Muzeeb Urrahaman" width={779} height={117} />
              <b>Muzeeb Urrahaman</b>
              <a href="https://github.com/MUZEEBURRAHAMAN" target="_blank" rel="noreferrer">Founder and maker, GoFully</a>
            </footer>
          </article>
        </SceneHero>

        <Manifesto text="Your screen shows your work, your customers and your passwords. The tool that captures it should keep all of it on your device." />

        <section className={s.releases} aria-labelledby="releases-title">
          <div>
            <div>
              <h2 id="releases-title">Built by one person, shaped by the people who use it</h2>
              <p><Link href="/support">Suggest a feature</Link> <Link href="/roadmap">See the roadmap</Link></p>
            </div>
            <ol>
              {RELEASES.map((r) => <li key={r.tag}><b>{r.tag}</b><span>{r.title}</span><time>{r.date}</time></li>)}
            </ol>
          </div>
        </section>

        <section className={s.credits} aria-labelledby="credits-title">
          <div>
            <h2 id="credits-title">Built on open source, listed by the community</h2>
            <div>
              {[{ h: "Built on", l: BUILT_ON }, { h: "Find us on", l: FOUND_ON }].map((g) => (
                <div key={g.h}>
                  <h3>{g.h}</h3>
                  <ul>
                    {g.l.map((x) => (
                      <li key={x.name}>
                        {x.href.startsWith("/") ? <Link href={x.href}>{x.name}</Link> : <a href={x.href} target="_blank" rel="noreferrer">{x.name}</a>}
                        <span>{x.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <EndCall title="Keep your screen yours." sub="Free, with no account. Add GoFully and capture your first page in one click." from="about-cta" />
      </main>
      <SiteFooterIndustry activeHref="/about" />
    </div>
  );
}
