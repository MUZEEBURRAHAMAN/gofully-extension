import Image from "next/image";
import Link from "next/link";
import { AddToChrome } from "@/components/site/chrome-button";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/breadcrumbs";
import { Icon } from "@/components/site/icon";
import { TryTools } from "@/components/landing/v2/try-tools";
import base from "@/components/landing/v2/v2.module.css";
import type { Shot } from "@/components/features/shots";
import type { IconName } from "@/ui/ds/icons";
import { Bar } from "./hero-scene";
import h from "./home.module.css";
import s from "./inner.module.css";

// The parts every inner page is built from. One tone per page: its scenery, tint and accent.
export type Tone = "blue" | "amber" | "green" | "violet";
export const TOP: Record<Tone, string> = { blue: "hero", amber: "top-amber", green: "top-green", violet: "top-violet" };

/** Tone and icon of each feature and use case, used on its own page and wherever it is linked. */
export const LOOK: Record<string, { tone: Tone; icon: IconName }> = {
  "full-page-screenshot": { tone: "blue", icon: "full-page" },
  "screen-recorder": { tone: "violet", icon: "record" },
  "video-editor": { tone: "violet", icon: "video" },
  redact: { tone: "green", icon: "auto-redact" },
  annotate: { tone: "amber", icon: "draw" },
  measure: { tone: "amber", icon: "ruler" },
  "text-from-images": { tone: "blue", icon: "text-ocr" },
  "developers-and-qa": { tone: "violet", icon: "element" },
  designers: { tone: "amber", icon: "palette" },
  support: { tone: "green", icon: "help" },
  "product-and-marketing": { tone: "violet", icon: "video" },
  "teachers-and-students": { tone: "blue", icon: "screen-camera" },
};

export const pageClass = (tone: Tone = "blue") => `${base.page} ${base.light} ${h.page} ${h[tone]}`;

export function SceneHero({ id, tone = "blue", crumbs, title, sub, from, ghost, children }: {
  id: string; tone?: Tone; crumbs: BreadcrumbItem[]; title: string; sub?: string; from?: string;
  ghost?: { href: string; label: string }; children?: React.ReactNode;
}) {
  return (
    <section className={`${h.hero} ${s.top}`} aria-labelledby={id}>
      <Image src={`/landing/scenes/${children ? TOP[tone] : "low"}.webp`} fill priority sizes="100vw" alt="" className={h.sky} />
      {tone === "blue" && <div className={h.clouds} aria-hidden="true"><i /><i /><i /></div>}
      <div className={s.crumbs}><Breadcrumbs items={crumbs} /></div>
      <h1 id={id}>{title}</h1>
      {sub && <p className={h.lede}>{sub}</p>}
      {from && <div className={h.cta}><AddToChrome size="lg" from={from} />{ghost && <Link href={ghost.href} className={h.second}>{ghost.label}</Link>}</div>}
      {children ?? <div className={s.view} />}
    </section>
  );
}

/** A live tool on a white sheet, standing in the scenery. */
export const LiveTool = ({ only }: { only: "redact" | "draw" | "measure" }) => <div className={s.live}><div className={h.note}><TryTools only={only} /></div></div>;

/** One real screen rising out of the bottom of the hero. */
export function RisingShot({ shot }: { shot: Shot }) {
  return (
    <div className={s.rising}>
      {shot.page && <Bar />}
      <Image src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} priority sizes="(max-width: 1200px) 94vw, 1080px" />
    </div>
  );
}

/** A real screen in front of a scene. Wide ones run off the bottom edge, popups stand whole. */
export function Framed({ shot, tone }: { shot: Shot; tone: Tone }) {
  const tall = shot.w < shot.h;
  return (
    <div className={s.framed}>
      <Image src={`/landing/scenes/${tone}.webp`} fill sizes="(max-width: 900px) 94vw, 680px" alt="" className={s.scenery} />
      <div className={tall ? s.tall : s.pane}>
        {shot.page && <Bar />}
        <Image src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} sizes="(max-width: 900px) 110vw, 900px" style={{ objectPosition: shot.at ?? "0 0" }} />
      </div>
    </div>
  );
}

export function Rows({ label, tone, rows }: { label: string; tone: Tone; rows: Array<{ title: string; body: string; shot: Shot; list: React.ReactNode[]; listLabel?: string }> }) {
  return (
    <section className={`${s.sec} ${s.rows}`} aria-label={label}>
      {rows.map((r) => (
        <article key={r.title}>
          <Framed shot={r.shot} tone={tone} />
          <div>
            <h2>{r.title}</h2>
            <p>{r.body}</p>
            <ul aria-label={r.listLabel}>{r.list.map((x, i) => <li key={i}><i><Icon name="check" size={14} /></i><span>{x}</span></li>)}</ul>
          </div>
        </article>
      ))}
    </section>
  );
}

export function Steps({ title, steps, guide }: { title: string; steps: Array<{ title: string; body: string; keys?: string[] }>; guide?: { href: string; label: string } }) {
  return (
    <section className={s.sec} aria-labelledby="steps-title">
      <div className={s.steps}>
        <h2 id="steps-title">{title}</h2>
        <ol>
          {steps.map((x, i) => (
            <li key={x.title}>
              <b aria-hidden="true">{i + 1}</b>
              <h3>{x.title}</h3>
              <p>{x.body}</p>
              {x.keys && <p className={s.keys}>{x.keys.map((k) => <kbd key={k}>{k}</kbd>)}<small>⌘ on a Mac</small></p>}
            </li>
          ))}
        </ol>
        {guide && <Link href={guide.href} className={s.pill}>{guide.label}<Icon name="chevron-right" size={16} /></Link>}
      </div>
    </section>
  );
}

export function Details({ title, items }: { title: string; items: Array<{ title: string; body: string }> }) {
  return (
    <section className={`${s.sec} ${s.details}`} aria-labelledby="details-title">
      <h2 id="details-title">{title}</h2>
      <ul>{items.map((d) => <li key={d.title}><h3>{d.title}</h3><p>{d.body}</p></li>)}</ul>
    </section>
  );
}

export function Questions({ items }: { items: Array<[string, React.ReactNode]> }) {
  return (
    <section className={`${s.sec} ${h.faq}`} aria-labelledby="faq-title">
      <div><h2 id="faq-title">Questions, answered.</h2><p>Something else? <Link href="/support">Ask us</Link>, or see <Link href="/faq">all questions</Link>.</p></div>
      <div>{items.map(([q, a]) => <details key={q}><summary>{q}<i><Icon name="add" size={18} /></i></summary><p>{a}</p></details>)}</div>
    </section>
  );
}

/** Links to sibling pages, each in its own tone. */
export function Siblings({ title, items }: { title: string; items: Array<{ href: string; slug: string; name: React.ReactNode; note: string }> }) {
  return (
    <section className={`${s.sec} ${s.siblings}`} aria-labelledby="others-title">
      <h2 id="others-title">{title}</h2>
      <ul>
        {items.map((o) => {
          const look = LOOK[o.slug];
          return <li key={o.href} className={h[look?.tone ?? "blue"]}><Link href={o.href}>{look && <i><Icon name={look.icon} size={20} /></i>}<strong>{o.name}</strong><span>{o.note}</span></Link></li>;
        })}
      </ul>
    </section>
  );
}

/** Picture cards for the features and use cases lists. */
export function Gallery({ items }: { items: Array<{ href: string; slug: string; name: React.ReactNode; body: string; shot: Shot }> }) {
  return (
    <ul className={`${s.sec} ${s.gallery}`}>
      {items.map((x) => (
        <li key={x.slug} className={h[LOOK[x.slug].tone]}>
          <Link href={x.href}>
            <Framed shot={x.shot} tone={LOOK[x.slug].tone} />
            <h2>{x.name}</h2>
            <p>{x.body}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function EndCall({ title, sub, from }: { title: string; sub: string; from: string }) {
  return (
    <section className={`${s.sec} ${h.last}`} aria-labelledby="end-title">
      <h2 id="end-title">{title}</h2>
      <p>{sub}</p>
      <AddToChrome size="lg" from={from} />
    </section>
  );
}
