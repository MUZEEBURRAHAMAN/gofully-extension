import type { Metadata } from "next";
import { PageJsonLd } from "@/components/page-jsonld";
import Image from "next/image";
import "@fontsource-variable/source-serif-4";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { CtaBand } from "@/components/site/content";
import { ReleaseStack } from "@/components/about/release-stack";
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

export default function AboutPage() {
  return (
    <div className={s.page}>
      <PageJsonLd path="/about" name="About GoFully" type="AboutPage" description="Why GoFully exists: full-page screenshots, screen recording and editing in one free Chrome extension, with no account, no uploads and no watermark." trail={[]} />
      <SiteNav />

      <main id="main" className={s.frame}>
        {/* Hero */}
        <section className={s.hero} aria-labelledby="about-title">
          <p className={s.eyebrow}>About GoFully</p>
          <h1 id="about-title" className={s.h1}>The screen studio that stays on your device.</h1>
        </section>

        {/* The letter, then the statement: one tall section over a wash of colour that runs the full width */}
        <section className={s.story} aria-label="Why GoFully exists">
          <div className={s.wash} aria-hidden="true" />
          <article className={s.letter}>
            <section>
              <h2 className={s.label}><span>01</span> Why GoFully exists</h2>
              <p>
                Taking a good screenshot of a web page should be easy. In practice it meant one extension that cut the page off
                halfway, another that wanted an account, an editor in a third tab, and an upload to someone else’s server before
                you could blur an email address. Recording a walkthrough added a fourth tool and a monthly plan. At every step,
                your screen, and whatever was on it, went somewhere else.
              </p>
            </section>
            <section>
              <h2 className={s.label}><span>02</span> What we’re building</h2>
              <p>
                GoFully puts the whole job in one extension: capture the page, hide what’s private, record the walkthrough, edit
                it and save the file. All of it runs in your browser. There is no account, no upload and no watermark, because
                the parts that would need a server simply don’t exist. Each release adds a tool you would otherwise pay for
                separately, and keeps that promise.
              </p>
            </section>
            <footer className={s.sign}>
              <Image src="/about/signature.png" alt="Signature of Muzeeb Urrahaman" width={779} height={117} className={s.signature} />
              <span className={s.signName}>Muzeeb Urrahaman</span>
              <a href="https://github.com/MUZEEBURRAHAMAN" target="_blank" rel="noreferrer" className={s.signRole}>Founder and maker, GoFully</a>
            </footer>
          </article>
          <Manifesto text="Your screen shows your work, your customers and your passwords. The tool that captures it should keep all of it on your device." />
        </section>

        {/* Built on, found on */}
        <section className={s.credits} aria-labelledby="credits-title">
          <h2 id="credits-title" className={s.creditsTitle}>Built on open source, listed by the community</h2>
          <div className={s.creditsGrid}>
            <ul className={s.tiles}>
              {BUILT_ON.map((b) => (
                <li key={b.name}>
                  <a href={b.href} target="_blank" rel="noreferrer">
                    <span className={s.tileMark}>{b.name}</span>
                    <span className={s.who}><strong>{b.name}</strong><span>{b.role}</span></span>
                  </a>
                </li>
              ))}
            </ul>
            <ul className={s.list}>
              {FOUND_ON.map((f) => {
                const inner = <span className={s.who}><strong>{f.name}</strong><span>{f.role}</span></span>;
                return (
                  <li key={f.name}>
                    {f.href.startsWith("/") ? <Link href={f.href}>{inner}</Link> : <a href={f.href} target="_blank" rel="noreferrer">{inner}</a>}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Releases */}
        <section className={s.releases} aria-labelledby="releases-title">
          <h2 id="releases-title" className={s.srOnly}>Releases</h2>
          <ReleaseStack />
          <p className={s.solo}>Built by one person, shaped by the people who use it.</p>
          <Link href="/support" className={s.pill}>Suggest a feature</Link>
        </section>
      </main>

      <CtaBand title="Capture and record better, starting now." from="about-cta" />
      <SiteFooterIndustry activeHref="/about" />
    </div>
  );
}
