"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import s from "./about.module.css";

/** GoFully's releases as a stack of prints: one on top, the rest peeking out behind it. Dates from /roadmap. */
const RELEASES = [
  { tag: "v1.0.0", date: "August 2026", title: "Capture, read and mark it up", img: "/landing/win/text-3.webp", alt: "Text being read from part of a page" },
  { tag: "v1.1.1", date: "September 2026", title: "A redesign, top to bottom", img: "/landing/win/element-2.webp", alt: "One card on a page selected for capture" },
  { tag: "v1.1.2", date: "September 2026", title: "Steadier captures and a history", img: "/landing/win/stack-1.webp", alt: "The capture card in the corner of a page" },
  { tag: "v1.1.3", date: "November 2026", title: "Redact, measure and draw on the live page", img: "/landing/win/redact-page-3.webp", alt: "Private details covered on a live page" },
  { tag: "v1.3.0", date: "December 2026", title: "Screen recording and the Video Studio", img: "/landing/win/record-3.webp", alt: "A recording being edited in the Video Studio" },
];

const pad = (n: number) => String(n).padStart(2, "0");

export function ReleaseStack() {
  const [i, setI] = useState(RELEASES.length - 1);
  const r = RELEASES[i];
  const go = (d: number) => setI((n) => (n + d + RELEASES.length) % RELEASES.length);

  return (
    <div className={s.stackWrap} role="region" aria-roledescription="carousel" aria-label="GoFully releases">
      <h2 className={s.stackTitle}>Releases so far</h2>
      <p className={s.count} aria-live="polite">{pad(i + 1)} / {pad(RELEASES.length)}</p>
      <div className={s.stackRow}>
        <button type="button" className={s.nav} onClick={() => go(-1)} aria-label="Earlier release">‹</button>
        <div className={s.stack}>
          <span className={s.under2} aria-hidden="true" />
          <span className={s.under1} aria-hidden="true" />
          <figure className={s.print} key={r.tag}>
            <div className={s.printImg}>
              <Image src={r.img} alt={r.alt} width={2399} height={1518} sizes="(max-width: 700px) 80vw, 460px" />
            </div>
            <figcaption>
              <span className={s.printTag}>{r.tag}</span>
              <span className={s.printTitle}>{r.title}</span>
            </figcaption>
          </figure>
        </div>
        <button type="button" className={s.nav} onClick={() => go(1)} aria-label="Later release">›</button>
      </div>
      <p className={s.printDate}>{r.date}</p>
      <div className={s.dots} role="group" aria-label="Choose a release">
        {RELEASES.map((x, n) => (
          <button key={x.tag} type="button" aria-current={n === i ? "true" : undefined} aria-label={`${x.tag}, ${x.date}`} className={n === i ? s.dotOn : s.dot} onClick={() => setI(n)} />
        ))}
      </div>
      <Link href="/roadmap" className={s.small}>Every release on the roadmap →</Link>
    </div>
  );
}
