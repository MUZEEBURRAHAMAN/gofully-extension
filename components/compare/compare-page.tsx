import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { EndCall, pageClass, Questions, SceneHero, Siblings } from "@/components/landing/v4/inner";
import { COMPARE } from "./data";
import s from "./compare.module.css";

/** One comparison: who should pick which comes first, then the facts, including the ones GoFully loses. */
export function ComparePage({ slug }: { slug: string }) {
  const c = COMPARE.find((x) => x.slug === slug)!;
  return (
    <div className={pageClass()}>
      <SiteNav />
      <main id="main">
        <SceneHero id="vs-title" crumbs={[{ label: "Compare", href: "/alternatives" }, { label: `GoFully vs ${c.name}` }]} title={`GoFully vs ${c.name}`} sub={c.lede} from={`alternatives-${slug}-hero`} ghost={{ href: "#facts", label: "See the facts" }}>
          <div className={s.choose}>
            {[{ n: "GoFully", p: c.pickUs }, { n: c.name, p: c.pickThem }].map((x) => (
              <div key={x.n}>
                <h2>Choose {x.n} if</h2>
                <ul>{x.p.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            ))}
          </div>
        </SceneHero>

        <section id="facts" className={s.facts} aria-labelledby="facts-title">
          <div>
            <div className={s.head}>
              <h2 id="facts-title">Side by side</h2>
              <p>{c.rows.some((r) => !r[3]) ? `Where ${c.name} does better, the table says so.` : "The basics are close. Editing, recording and price are where they differ."}</p>
            </div>
            <CompareTable label={`GoFully and ${c.name} compared`} head={["GoFully", c.name]} rows={c.rows.map(([f, a, b, x, y]) => ({ f, cells: [[a, x], [b, y]] }))} />
            <p className={s.foot}>{c.foot}{c.source && <> Source: <a href={c.source.href} target="_blank" rel="noopener noreferrer">{c.source.label}</a>.</>}</p>
          </div>
        </section>

        <Questions items={c.faqs.map((f) => [f.q, f.a])} />
        <Siblings title="More comparisons" items={COMPARE.filter((x) => x.slug !== slug).map((x) => ({ href: `/alternatives/${x.slug}`, slug: x.slug, name: `GoFully vs ${x.name}`, note: x.short }))} />
        <EndCall title="Try it on your next page." sub="GoFully is free, needs no account, and sits next to whatever you use now." from={`alternatives-${slug}`} />
      </main>
      <SiteFooterIndustry activeHref={`/alternatives/${slug}`} />
    </div>
  );
}

/** Rows of [text, good]. A row where only the other product does well is marked so nobody has to hunt for it. */
export function CompareTable({ label, head, rows }: { label: string; head: string[]; rows: Array<{ f: string; cells: Array<[string, 0 | 1]> }> }) {
  return (
    <>
    <div className={s.scroll} tabIndex={0} role="region" aria-label={label}>
      <table className={`${s.table} ${head.length > 2 ? s.many : ""}`}>
        <thead><tr><th scope="col">Feature</th>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.f}>
              <th scope="row">{r.f}</th>
              {r.cells.map(([t, good], i) => <td key={i} className={good ? s.good : s.weak}>{t}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {head.length > 2 && <p className={s.swipe} aria-hidden="true">Swipe the table sideways to see all of it →</p>}
    </>
  );
}
