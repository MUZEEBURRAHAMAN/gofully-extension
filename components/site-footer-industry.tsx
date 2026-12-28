"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

// Same on every page. Layout: the brand and link columns, "Ask AI about GoFully",
// the directory badges (they are backlinks: keep them), the legal line,
// and the artwork: one long page winding down a mountain.

const DMCA_ID = "77c114b5-c41b-44ac-9991-85a94ab2a971";
const REPO_URL = "https://github.com/MUZEEBURRAHAMAN/gofully-extension";
const SITE = "https://gofully.app";

const COLUMNS: Array<{ title: string; links: Array<{ label: string; href: string; external?: boolean }> }> = [
  { title: "Product", links: [
    { label: "All features", href: "/features" },
    { label: "Full page screenshot", href: "/features/full-page-screenshot" },
    { label: "Screen recorder", href: "/features/screen-recorder" },
    { label: "Video Studio", href: "/features/video-editor" },
    { label: "Use cases", href: "/use-cases" },
    { label: "Live demo", href: "/demo" },
    { label: "Security", href: "/security" },
    { label: "Roadmap", href: "/roadmap" },
  ] },
  { title: "Guides", links: [
    { label: "Full page screenshot", href: "/guides/how-to-take-full-page-screenshot-chrome" },
    { label: "Record your screen", href: "/guides/how-to-record-your-screen-in-chrome" },
    { label: "Blur sensitive info", href: "/guides/how-to-blur-sensitive-info-in-screenshots" },
    { label: "Extract text (OCR)", href: "/guides/how-to-extract-unselectable-text" },
    { label: "Beautify screenshots", href: "/guides/how-to-beautify-screenshots" },
    { label: "All guides", href: "/guides" },
  ] },
  { title: "Compare", links: [
    { label: "vs GoFullPage", href: "/alternatives/gofullpage" },
    { label: "vs Awesome Screenshot", href: "/alternatives/awesome-screenshot" },
    { label: "vs FireShot", href: "/alternatives/fireshot" },
    { label: "vs Nimbus", href: "/alternatives/nimbus" },
    { label: "vs Loom", href: "/alternatives/loom" },
    { label: "vs Screencastify", href: "/alternatives/screencastify" },
    { label: "All alternatives", href: "/alternatives" },
  ] },
  { title: "Company", links: [
    { label: "About", href: "/about" },
    { label: "Support", href: "/support" },
    { label: "FAQ", href: "/faq" },
    { label: "GitHub", href: REPO_URL, external: true },
  ] },
  { title: "Legal", links: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ] },
];

// "Ask about GoFully on": opens each assistant with the question already typed. No personal data in the URL.
const ASK = "What is GoFully (gofully.app), the free Chrome extension for full-page screenshots and screen recording? What can it do and how does it compare with other tools?";
const ASSISTANTS = [
  { label: "ChatGPT", href: `https://chatgpt.com/?q=${encodeURIComponent(ASK)}` },
  { label: "Claude", href: `https://claude.ai/new?q=${encodeURIComponent(ASK)}` },
  { label: "Perplexity", href: `https://www.perplexity.ai/search?q=${encodeURIComponent(ASK)}` },
  { label: "Grok", href: `https://grok.com/?q=${encodeURIComponent(ASK)}` },
];

const BADGES = [
  { href: "https://www.producthunt.com/products/gofully?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-gofully", src: "/badges/producthunt.svg", alt: "GoFully - The screenshot studio that stays on your device | Product Hunt", w: 250, h: 54 },
  { href: "https://dofollow.tools", src: "/badges/dofollow-tools.svg", alt: "Featured on Dofollow.Tools", w: 200, h: 54 },
  { href: "https://alternativeto.net/software/gofully/about/?utm_source=badge&utm_medium=referral", src: "/badges/alternativeto.svg", alt: "GoFully on AlternativeTo", w: 166, h: 54 },
  { href: "https://ufind.best/products/gofully", src: "/badges/ufind-best.svg", alt: "Featured on ufind.best", w: 150, h: 48 },
  { href: "https://saasfame.com/item/gofully-gofully-extensionvercelapp", src: "/badges/saasfame.svg", alt: "Featured on SaaSFame", w: 170, h: 54 },
  { href: "https://productfame.com/", src: "", alt: "Featured on ProductFame", w: 245, h: 54 },
  { href: "https://www.tinyshelf.co/?ref=gofully.app", src: "/badges/tinyshelf.svg", alt: "Featured on TinyShelf", w: 216, h: 64 },
];

export function SiteFooterIndustry({ activeHref }: { activeHref?: string; showRoadmap?: boolean }) {
  const [currentUrl, setCurrentUrl] = useState(`${SITE}/`);
  useEffect(() => { setCurrentUrl(window.location.href); }, []);

  return (
    <footer className="gf-foot">
      <div className="gf-foot-in">
        <div className="gf-foot-cols">
          <div className="gf-foot-brand">
            <Link href="/" aria-label="GoFully home">
              <Image src="/brand/gofully-symbol.png" alt="" width={28} height={28} />
              <span>GoFully</span>
            </Link>
            <p>Full page screenshots and screen recording for Chrome. Free, and your captures stay on your device.</p>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2>{c.title}</h2>
              {c.links.map((l) => l.external ? (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
              ) : (
                <Link key={l.href + l.label} href={l.href} className={l.href === activeHref ? "is-active" : ""}>{l.label}</Link>
              ))}
            </nav>
          ))}
        </div>

        <div className="gf-foot-ask">
          <span>Ask AI about GoFully</span>
          <div>
            {ASSISTANTS.map((a) => (
              <a key={a.label} href={a.href} target="_blank" rel="noopener noreferrer">{a.label}</a>
            ))}
          </div>
        </div>

        <div className="gf-foot-badges">
          <span>Featured on</span>
          {BADGES.map((b) => (
            <a key={b.href} href={b.href} target="_blank" rel="noopener noreferrer">
              {/* No image means a text link: nothing is loaded from the other site. */}
              {b.src ? <Image src={b.src} alt={b.alt} width={b.w} height={b.h} style={{ height: 28, width: "auto" }} /> : <span className="gf-foot-textbadge">{b.alt}</span>}
            </a>
          ))}
        </div>

        <div className="gf-foot-bottom">
          <div className="gf-foot-legal">
            <span>© {new Date().getFullYear()} GoFully. All rights reserved.</span>
            <span>Chrome is a trademark of Google LLC. GoFully is an independent extension and is not made or endorsed by Google.</span>
          </div>
          <div className="gf-foot-end">
            <a
              href={`https://www.dmca.com/Protection/Status.aspx?ID=${DMCA_ID}&refurl=${encodeURIComponent(currentUrl)}`}
              title="DMCA.com Protection Status"
              className="dmca-badge"
              target="_blank"
              rel="noreferrer"
            >
              <Image src="/badges/dmca_protected_sml_120c.png" alt="DMCA.com Protection Status" width={120} height={21} style={{ height: 20, width: "auto" }} />
            </a>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="gf-foot-social" aria-label="GoFully on GitHub">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>
            </a>
          </div>
        </div>
      </div>

      <Image src="/landing/v2/footer.webp" alt="" width={3548} height={1172} unoptimized className="gf-foot-art" />
    </footer>
  );
}
