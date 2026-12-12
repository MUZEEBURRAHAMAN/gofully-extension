"use client";

import { NewBadge } from "@/components/site/new-badge";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AddToChrome } from "@/components/site/chrome-button";
import { Icon } from "@/components/site/icon";

export type NavLink = { label: string; href: string };

// Single source of truth for the header nav: every page renders the same set, in the same order.
// "Features" opens the mega menu below instead of linking straight away.
const NAV_LINKS: NavLink[] = [
  { label: "Use cases", href: "/use-cases" },
  { label: "Live demo", href: "/demo" },
  { label: "Guides", href: "/guides" },
  { label: "Compare", href: "/alternatives" },
  { label: "About", href: "/about" },
];

type MenuItem = { label: string; note: string; href: string };
const FEATURE_GROUPS: Array<{ title: string; items: MenuItem[] }> = [
  { title: "Capture", items: [
    { label: "Full page", note: "The whole page as one image", href: "/features/full-page-screenshot" },
    { label: "Region and element", note: "Just the part you need", href: "/features/full-page-screenshot" },
    { label: "Text from images", note: "Copy words out of any picture", href: "/features/text-from-images" },
  ] },
  { title: "Record and edit", items: [
    { label: "Screen recorder", note: "Screen, camera, or both", href: "/features/screen-recorder" },
    { label: "Video Studio", note: "Zoom, text, blur, MP4", href: "/features/video-editor" },
  ] },
  { title: "Mark up and check", items: [
    { label: "Annotate", note: "Arrows, notes and highlights", href: "/features/annotate" },
    { label: "Redact page", note: "Hide private details first", href: "/features/redact" },
    { label: "Measure", note: "Sizes, gaps and colors", href: "/features/measure" },
  ] },
];

/** The Features mega menu: a title panel, three columns of tools, and what's new. */
function FeatureMenu({ onPick }: { onPick: () => void }) {
  return (
    <div className="gf-mega-in">
      <div className="gf-mega-lead">
        <p className="gf-mega-title">Explore features</p>
        <Link href="/features" onClick={onPick} className="gf-mega-all">
          View all <span className="gf-mega-dot" aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="gf-mega-cols">
        {FEATURE_GROUPS.map((g) => (
          <div key={g.title} className="gf-mega-col">
            <p className="gf-mega-head">{g.title}</p>
            <ul>
              {g.items.map((it) => (
                <li key={it.label}>
                  <Link href={it.href} onClick={onPick}>
                    <span>{it.label}<NewBadge href={it.href} /></span>
                    <small>{it.note}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="gf-mega-promo">
        <p className="gf-mega-eyebrow">New in version 1.3</p>
        <p className="gf-mega-big">Record your screen</p>
        <p className="gf-mega-copy">Screen, camera and mic, edited into a demo. Free, with no watermark.</p>
        <Link href="/roadmap#v1-3-0" onClick={onPick} className="gf-mega-all">
          See what’s new <span className="gf-mega-dot" aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}

/** Figma: Landing v2 › Nav. Sticky, blurs the page behind it once you scroll. */
export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [sheetFeatures, setSheetFeatures] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const megaRef = useRef<HTMLDivElement>(null);
  const featuresBtn = useRef<HTMLButtonElement>(null);
  const burgerBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Close the mega menu on Escape, on a click outside it, and when the page changes.
  useEffect(() => {
    if (!mega) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Focus must not stay on a link that is about to be hidden.
      if (megaRef.current?.contains(document.activeElement)) featuresBtn.current?.focus();
      setMega(false);
    };
    const click = (e: MouseEvent) => { if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMega(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("mousedown", click);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("mousedown", click); };
  }, [mega]);
  useEffect(() => { setMega(false); setOpen(false); }, [pathname]);

  // The phone menu: the page behind it does not scroll, Escape closes it, and it closes if the screen grows.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); burgerBtn.current?.focus(); } };
    const wide = window.matchMedia("(min-width: 900px)");
    const grow = () => { if (wide.matches) setOpen(false); };
    document.addEventListener("keydown", key);
    wide.addEventListener("change", grow);
    return () => { root.style.overflow = ""; document.removeEventListener("keydown", key); wide.removeEventListener("change", grow); };
  }, [open]);

  const show = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setMega(true); };
  const hide = () => { closeTimer.current = setTimeout(() => setMega(false), 160); };
  const pick = () => { setMega(false); setOpen(false); };

  return (
    <>
    <a href="#main" className="gf-skip">Skip to content</a>
    <header className={`gf-nav ${scrolled ? "is-scrolled" : ""} ${mega ? "is-mega" : ""}`}>
      <div className="gf-nav-in">
        <Link href="/" className="gf-nav-brand" onClick={pick} aria-label="GoFully home">
          <Image src="/brand/gofully-symbol.png" alt="" width={32} height={32} priority />
          <span>GoFully</span>
        </Link>

        <nav className="gf-nav-links" aria-label="Main">
          <div
            ref={megaRef}
            className="gf-mega-wrap"
            onMouseEnter={show}
            onMouseLeave={hide}
            onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setMega(false); }}
          >
            <button
              ref={featuresBtn}
              type="button"
              className={`gf-nav-trigger ${mega ? "is-open" : ""}`}
              aria-expanded={mega}
              aria-controls="gf-mega"
              // A mouse or tap click keeps it open (hover already opened it); Enter or Space toggles.
              onClick={(e) => setMega((v) => (e.detail === 0 ? !v : true))}
            >
              Features
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div id="gf-mega" className="gf-mega" hidden={!mega}>
              <FeatureMenu onPick={pick} />
            </div>
          </div>
          {NAV_LINKS.map((l) => (
            <Link key={l.label} href={l.href} className={pathname === l.href ? "is-active" : ""}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="gf-nav-end">
          <span className="gf-nav-cta"><AddToChrome size="md" label="Add to Chrome" from="nav" /></span>
          <button
            ref={burgerBtn}
            type="button"
            className="gf-nav-burger"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "list"} size={20} />
          </button>
        </div>
      </div>

      {open && (
        <div className="gf-nav-sheet">
          <button type="button" className="gf-sheet-group" aria-expanded={sheetFeatures} onClick={() => setSheetFeatures((v) => !v)}>
            Features <span aria-hidden="true">{sheetFeatures ? "−" : "+"}</span>
          </button>
          {sheetFeatures && (
            <div className="gf-sheet-sub">
              {FEATURE_GROUPS.map((g) => (
                <div key={g.title}>
                  <p>{g.title}</p>
                  {g.items.map((it) => <Link key={it.label} href={it.href} onClick={pick}>{it.label}<NewBadge href={it.href} /></Link>)}
                </div>
              ))}
            </div>
          )}
          {NAV_LINKS.map((l) => (
            <Link key={l.label} href={l.href} onClick={pick} className={pathname === l.href ? "is-active" : ""}>
              {l.label}
            </Link>
          ))}
          <div style={{ paddingTop: 12 }}><AddToChrome size="lg" from="nav-menu" /></div>
        </div>
      )}
    </header>
    </>
  );
}
