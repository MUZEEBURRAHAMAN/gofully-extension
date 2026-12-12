"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { HeroShot } from "@/components/site/hero-shot";
import { Icon } from "@/components/site/icon";
import s from "./home.module.css";

/** The hero showcase: the real extension, one tab per job. It moves on by itself until the visitor pauses it or
 *  picks a tab, and waits while the pointer or keyboard is on it (WCAG 2.2.2). */
const TABS = [
  { id: "full-page", icon: "full-page" as const, label: "Full page", src: "/landing/win/full-page-2.webp", alt: "The GoFully popup open over a long article, listing its capture modes", caption: "Scrolls and stitches the whole page into one image." },
  { id: "record", icon: "record" as const, label: "Record", src: "/landing/win/record-2.webp", alt: "The New recording window: screen, camera, microphone and countdown", caption: "Record a tab, a window or your screen, with camera and mic." },
  { id: "edit-video", icon: "scissors" as const, label: "Edit video", src: "/landing/win/record-3.webp", alt: "The Video Studio with a zoom on a click and a text callout on the timeline", caption: "Zoom in on clicks, add text and blur, export an MP4." },
  { id: "redact", icon: "blur" as const, label: "Redact", src: "/landing/win/redact-page-2.webp", alt: "A billing page with the email, card number and API key covered", caption: "Cover emails, card numbers and keys before you capture." },
  { id: "measure", icon: "ruler" as const, label: "Measure", src: "/landing/win/measure-3.webp", alt: "Two cards measured on a live page, with the gap between them", caption: "Sizes, gaps and colors in CSS pixels, on any site." },
];
const STEP_MS = 5000;

export function ProductWindow() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false); // pointer over the picture, or keyboard in the tabs
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // No tour for people who prefer less motion; pause it while the showcase is off screen.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setAuto(false); setReduced(true); }
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || paused || held) return;
    const t = setTimeout(() => setI((n) => (n + 1) % TABS.length), STEP_MS);
    return () => clearTimeout(t);
  }, [i, auto, paused, held]);

  const tab = TABS[i];
  const running = auto && !paused && !held;

  // Arrow keys move between tabs, as the tab pattern expects; only the chosen tab is in the Tab order.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + TABS.length) % TABS.length;
    setI(n); setAuto(false);
    document.getElementById(`pw-tab-${TABS[n].id}`)?.focus();
  };
  return (
    <div ref={root} className={s.show}>
      <div className={s.frame}>
        <div className={s.bar}>
          <div className={s.tabs} role="tablist" aria-label="What GoFully does" onKeyDown={onKey} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
            {TABS.map((t, n) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`pw-tab-${t.id}`}
                aria-selected={n === i}
                aria-controls="pw-panel"
                tabIndex={n === i ? 0 : -1}
                className={`${s.tab} ${n === i ? s.tabOn : ""}`}
                onClick={() => { setI(n); setAuto(false); }}
              >
                <Icon name={t.icon} size={18} />
                {t.label}
                {n === i && (
                  <span key={`${t.id}-${running}`} className={`${s.tabBar} ${running ? s.tabBarRun : ""}`} style={{ animationDuration: `${STEP_MS}ms` }} aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </div>
        <div className={s.stage} id="pw-panel" role="tabpanel" aria-labelledby={`pw-tab-${tab.id}`} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
          <div className={s.stageWin}>
            {TABS.map((t, n) => (
              <HeroShot
                key={t.id}
                src={t.src}
                alt={n === i ? t.alt : ""}
                hidden={n !== i}
                priority={n === 0}
                className={`${s.winImg} ${n === i ? s.winOn : ""}`}
              />
            ))}
          </div>
        </div>
      </div>
      <div className={s.captionRow}>
        <p className={s.caption} aria-live={auto ? "off" : "polite"}>{tab.caption}</p>
        {!reduced && (
          <button type="button" className={s.pause} onClick={() => setAuto((a) => !a)} aria-label={auto ? "Pause the slideshow" : "Play the slideshow"}>
            {auto ? "Pause" : "Play"}
          </button>
        )}
      </div>
    </div>
  );
}
