import { HeroShot, closeShot } from "@/components/site/hero-shot";
import { NewBadge } from "@/components/site/new-badge";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CtaBand } from "@/components/site/content";
import { AddToChrome } from "@/components/site/chrome-button";
import { serializeJsonLd } from "@/components/json-ld";
import { PageJsonLd } from "@/components/page-jsonld";
import { FEATURES, type Feature } from "./data";
import s from "./features.module.css";

const SITE = "https://gofully.app";

export function featureMetadata(f: Feature): Metadata {
  const url = `${SITE}/features/${f.slug}`;
  return {
    title: f.metaTitle,
    description: f.metaDescription,
    alternates: { canonical: url },
    openGraph: { images: ["/og-image.png"], title: `${f.name} — GoFully`, description: f.metaDescription, url, siteName: "GoFully" },
    twitter: { images: ["/og-image.png"], card: "summary_large_image", title: `${f.name} — GoFully`, description: f.metaDescription },
  };
}

/** One feature page: hero on a stage, what it does in rows, the details, three steps, questions, other features. */
export function FeaturePage({ feature: f }: { feature: Feature }) {
  const others = FEATURES.filter((x) => x.slug !== f.slug);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: f.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <div className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }} />
      <PageJsonLd breadcrumb={false} path={`/features/${f.slug}`} name={f.name} description={f.metaDescription} trail={[{ name: "Features", path: "/features" }]} />
      <SiteNav />

      <main id="main">
        {/* Hero */}
        <section className={s.hero} aria-labelledby="feature-title">
          <div className={s.wrap}>
            <Breadcrumbs items={[{ label: "Features", href: "/features" }, { label: f.name }]} />
            <p className={s.eyebrow}><NewBadge href={`/features/${f.slug}`} above />{f.eyebrow}</p>
            <h1 id="feature-title" className={s.h1}>{f.title}<span className={s.grey}>{f.titleGrey}</span></h1>
            <p className={s.sub}>{f.sub}</p>
            <div className={s.ctas}>
              <AddToChrome size="lg" from={`feature-${f.slug}`} />
              <Link href={f.demo} className={s.ghost}>Try it in the live demo</Link>
            </div>
            <div className={s.stage}>
              <HeroShot src={f.hero.img} alt={f.hero.alt} priority className={s.stageWin} />
            </div>
          </div>
        </section>

        {/* What it does */}
        <section className={s.rows} aria-label={`What ${f.name} does`}>
          <div className={s.wrap}>
            {f.rows.map((r, i) => (
              <article key={r.title} className={`${s.row} ${i % 2 ? s.rowFlip : ""}`}>
                <div className={s.shot}>
                  <Image src={closeShot(r.img)} alt={r.alt} width={1600} height={1000} sizes="(max-width: 900px) 100vw, 720px" quality={90} className={s.shotWin} />
                </div>
                <div className={s.rowText}>
                  <h2 className={s.h2}>{r.title}</h2>
                  <p>{r.body}</p>
                  <ul className={s.points}>
                    {r.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Details */}
        <section className={s.details} aria-labelledby="details-title">
          <div className={s.wrap}>
            <h2 id="details-title" className={s.h2Lg}>Everything in {f.name.toLowerCase()}</h2>
            <ul className={s.detailGrid}>
              {f.details.map((d) => (
                <li key={d.title}>
                  <h3>{d.title}</h3>
                  <p>{d.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How */}
        <section className={s.steps} aria-labelledby="steps-title">
          <div className={s.wrap}>
            <h2 id="steps-title" className={s.h2Lg}>How it works</h2>
            <ol className={s.stepList}>
              {f.steps.map((st, i) => (
                <li key={st.title}>
                  <span className={s.stepN} aria-hidden="true">{i + 1}</span>
                  <h3>{st.title}</h3>
                  <p>{st.body}</p>
                  {st.keys && (
                    <span className={s.keys}>
                      {st.keys.map((k) => <kbd key={k}>{k}</kbd>)}
                      <small>⌘ on a Mac</small>
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <Link href={f.guide.href} className={s.more}>{f.guide.label} →</Link>
          </div>
        </section>

        {/* Questions */}
        <section className={s.faq} aria-labelledby="faq-title">
          <div className={s.narrow}>
            <h2 id="faq-title" className={s.h2Lg}>Questions</h2>
            {f.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}<span aria-hidden="true">+</span></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Other features */}
        <section className={s.others} aria-labelledby="others-title">
          <div className={s.wrap}>
            <div className={s.head}>
              <h2 id="others-title" className={s.h2Lg}>More in GoFully</h2>
              <Link href="/features" className={s.more}>All features →</Link>
            </div>
            <ul className={s.otherGrid}>
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/features/${o.slug}`}>
                    <strong><NewBadge href={`/features/${o.slug}`} above />{o.name}</strong>
                    <span>{o.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <CtaBand title={`${f.name}, free in Chrome.`} sub="No account, no watermark, and nothing leaves your device." from={`feature-${f.slug}-cta`} />
      <SiteFooterIndustry activeHref={`/features/${f.slug}`} />
    </div>
  );
}
