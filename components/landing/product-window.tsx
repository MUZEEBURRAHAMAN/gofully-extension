"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArticlePage, BillingPage, Browser, MeasurePage, PopupImage, PopupVideo, RedactBadge, StudioMock } from "./mocks";
import { Icon } from "@/components/site/icon";
import s from "./home.module.css";

/** The hero showcase: the extension redrawn at its real size (./mocks), one tab per job. It moves on by itself until the visitor pauses it or
 *  picks a tab, and waits while the pointer or keyboard is on it (WCAG 2.2.2). */
const TABS = [
  { id: "full-page", icon: "full-page" as const, label: "Full page", alt: "The GoFully popup open over a long article, listing its capture modes", caption: "Scrolls and stitches the whole page into one image." },
  { id: "record", icon: "record" as const, label: "Record", alt: "The GoFully popup on its Video tab: record the screen, screen and camera, or camera only", caption: "Record a tab, a window or your screen, with camera and mic." },
  { id: "edit-video", icon: "scissors" as const, label: "Edit video", alt: "The Video Studio with a zoom on a click and a text callout on the timeline", caption: "Zoom in on clicks, add text and blur, export an MP4." },
  { id: "redact", icon: "blur" as const, label: "Redact", alt: "A billing page with the email, phone, card number and API key covered", caption: "Cover emails, card numbers and keys before you capture." },
  { id: "measure", icon: "ruler" as const, label: "Measure", alt: "Two cards measured on a live page, with their size, the gap between them and a color", caption: "Sizes, gaps and colors in CSS pixels, on any site." },
];

function Scene({ id }: { id: string }) {
  switch (id) {
    case "full-page":
      return (<><Browser host="northwind.example" path="/night-skies" className={s.sceneWin}><ArticlePage /></Browser><PopupImage className={s.scenePop} /></>);
    case "record":
      return (<><Browser host="app.okafor.studio" path="/billing" className={s.sceneWin}><BillingPage covered={false} /></Browser><PopupVideo className={s.scenePop} /></>);
    case "edit-video":
      return <StudioMock />;
    case "redact":
      return (<><Browser host="app.okafor.studio" path="/billing" className={s.sceneWin}><BillingPage /></Browser><div className={s.sceneBadge}><RedactBadge /></div></>);
    default:
      return <Browser host="pricing.example" path="/plans" className={s.sceneWin}><MeasurePage /></Browser>;
  }
}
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

  // Only the scene on show and the next one are drawn, so the page HTML carries one scene instead of five;
  // each is drawn when the tour or a tab reaches it, and stays (switching back is instant).
  const [drawn, setDrawn] = useState<number[]>([0]);
  useEffect(() => {
    const next = (i + 1) % TABS.length;
    setDrawn((d) => (d.includes(i) && d.includes(next) ? d : [...new Set([...d, i, next])]));
  }, [i]);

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
          {TABS.map((t, n) => (
            <div key={t.id} role="img" aria-label={t.alt} aria-hidden={n !== i} className={`${s.scene} ${n === i ? s.sceneOn : ""}`} data-scene={t.id}>
              {drawn.includes(n) && <Scene id={t.id} />}
            </div>
          ))}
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
