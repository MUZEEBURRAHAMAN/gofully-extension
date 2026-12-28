"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/site/icon";
import h from "./home.module.css";

const PAGE = { w: 2000, h: 6443, px: 3866 };
const RUN = 8500, HOLD = 2600;

/** The product doing its main job: click Full page, the page scrolls, the long capture fills in beside it. */
export function HeroScene() {
  const root = useRef<HTMLDivElement>(null);
  const time = useRef(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const el = root.current!;
    const view = el.querySelector<HTMLElement>("[data-view]")!;
    const strip = view.firstElementChild as HTMLElement;
    const count = el.querySelector<HTMLElement>("[data-count]")!;
    const draw = (t: number) => {
      const x = Math.min(1, Math.max(0, (t - 0.24) / 0.7));
      const p = x * x * (3 - 2 * x);
      const seen = view.clientHeight / strip.clientHeight;
      const got = t < 0.22 ? 0 : seen + (1 - seen) * p;
      strip.style.transform = `translate3d(0, ${-(strip.clientHeight - view.clientHeight) * p}px, 0)`;
      el.style.setProperty("--t", String(t));
      el.style.setProperty("--got", String(got));
      count.textContent = Math.round(got * PAGE.px).toLocaleString("en-US");
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { draw(1); return; }
    draw(Math.min(1, time.current / RUN));
    if (!playing) return;
    let raf = 0, last = 0, shown = false;
    const io = new IntersectionObserver(([e]) => { shown = e.isIntersecting; }, { threshold: 0.1 });
    io.observe(el);
    const tick = (now: number) => {
      if (shown && last) time.current = (time.current + Math.min(50, now - last)) % (RUN + HOLD);
      last = now;
      draw(Math.min(1, time.current / RUN));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [playing]);

  return (
    <div className={h.scene} ref={root}>
      <div className={h.win}>
        <Bar />
        <div className={h.view} data-view>
          <Image src="/landing/hero/page.webp" width={PAGE.w} height={PAGE.h} unoptimized priority alt="GoFully scrolling down a report and joining it into one tall image" />
        </div>
        <div className={h.popup} aria-hidden="true">
          <Image src="/landing/hero/popup.webp" width={760} height={1690} unoptimized priority alt="" />
          <b />
          <svg width="26" height="30" viewBox="0 0 26 30"><path d="M3 2l19 14-9 1.2L8.6 26z" fill="#111" stroke="#fff" strokeWidth="2" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <div className={h.result} aria-hidden="true">
        <div><Image src="/landing/hero/page.webp" width={PAGE.w} height={PAGE.h} unoptimized alt="" /></div>
        <p><strong data-count>0</strong> of {PAGE.px.toLocaleString("en-US")} px</p>
      </div>
      <button type="button" className={h.pause} onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the demo" : "Play the demo"}><Icon name={playing ? "pause" : "play"} size={18} /></button>
    </div>
  );
}

export const Bar = () => <div className={h.bar} aria-hidden="true"><i /><i /><i /><span>app.ledgerly.example/reports/q3</span></div>;
