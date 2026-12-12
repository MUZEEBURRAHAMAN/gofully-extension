"use client";

import { useEffect, useRef } from "react";
import s from "./about.module.css";

/**
 * A statement that fills in word by word as you scroll past it. The wrapper is taller than the screen and the
 * line stays pinned in the middle while its words go from faint to full. Scroll progress is written to one CSS
 * variable (--p); each word works out its own opacity from it, so React never re-renders while scrolling.
 */
export function Manifesto({ text }: { text: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.style.setProperty("--p", "1"); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = innerHeight;
      // Starts as the block's top nears the top of the screen (the line is pinned by then), done when its bottom reaches the bottom edge.
      const start = vh * 0.15, end = vh - r.height;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={wrap} className={s.manifesto} style={{ "--n": words.length } as React.CSSProperties}>
      <div className={s.manifestoPin}>
        <p>
          <span className={s.srOnly}>{text}</span>
          {words.map((w, i) => (
            <span key={i} aria-hidden="true" className={s.word} style={{ "--i": i } as React.CSSProperties}>{w} </span>
          ))}
        </p>
      </div>
    </div>
  );
}
