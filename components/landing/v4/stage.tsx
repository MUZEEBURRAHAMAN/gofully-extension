"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/site/icon";
import type { IconName } from "@/ui/ds/icons";
import { Bar } from "./hero-scene";
import h from "./home.module.css";

export type View = {
  icon: IconName; name: string; title: string; body: string; alt: string;
  src: string; before?: string;
  /** Page screens sit in a browser window; GoFully's own screens are the window. */
  page?: boolean;
  /** Where the camera pushes in: [x %, y %, scale]. */
  focus: [number, number, number];
};

/** Real screens floating on a scene. Views play in turn while on screen; choosing one or pausing stops that. */
export function Stage({ scene, label, views }: { /** Left out when the stage already stands in a scene. */ scene?: string; label: string; views: View[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  const v = views[on];

  return (
    <div ref={root} className={`${h.stage} ${scene ? "" : h.bare}`} data-run={seen || undefined} data-auto={auto || undefined}>
      <div className={h.land}>
        {scene && <Image src={`/landing/scenes/${scene}.webp`} fill sizes="(max-width: 1240px) 100vw, 1200px" alt="" />}
        {views.map((x, i) => (
          <div key={x.name} className={`${h.screen} ${i === on ? h.on : ""}`} aria-hidden={i !== on}>
            {x.page && <Bar />}
            <div className={h.lens}>
              <div className={h.push} style={{ transformOrigin: `${x.focus[0]}% ${x.focus[1]}%`, "--zoom": x.focus[2] } as React.CSSProperties}>
                {x.before && <Image src={x.before} width={2400} height={1500} unoptimized alt="" />}
                <Image src={x.src} className={x.before ? h.after : ""} width={x.page ? 2000 : 2400} height={x.page ? 1150 : 1500} unoptimized alt={i === on ? x.alt : ""} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className={h.dock}>
        <div role="group" aria-label={label}>
          {views.map((x, i) => (
            <button key={x.name} type="button" aria-pressed={i === on} onClick={() => { setOn(i); setAuto(false); }}>
              {i === on && auto && <i onAnimationEnd={() => setOn((on + 1) % views.length)} />}
              <Icon name={x.icon} size={18} /><span>{x.name}</span>
            </button>
          ))}
        </div>
        <button type="button" className={h.play} onClick={() => setAuto(!auto)} aria-label={auto ? "Stop playing these in turn" : "Play these in turn"}><Icon name={auto ? "pause" : "play"} size={16} /></button>
      </div>
      <p className={h.cap} key={on}><strong>{v.title}</strong> {v.body}</p>
    </div>
  );
}
