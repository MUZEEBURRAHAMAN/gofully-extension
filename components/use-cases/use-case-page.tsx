import { HeroShot, closeShot } from "@/components/site/hero-shot";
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
import { USE_CASES, type UseCase } from "./data";
import s from "@/components/features/features.module.css";

const SITE = "https://gofully.app";

export function useCaseMetadata(u: UseCase): Metadata {
  const url = `${SITE}/use-cases/${u.slug}`;
  return {
    title: u.metaTitle,
    description: u.metaDescription,
    alternates: { canonical: url },
    openGraph: { images: ["/og-image.png"], title: `GoFully for ${u.who.toLowerCase()}`, description: u.metaDescription, url, siteName: "GoFully" },
    twitter: { images: ["/og-image.png"], card: "summary_large_image", title: `GoFully for ${u.who.toLowerCase()}`, description: u.metaDescription },
  };
}

/** One use-case page: the jobs a role does, each linked to the features it uses, a short workflow, questions. */
export function UseCasePage({ useCase: u }: { useCase: UseCase }) {
  const others = USE_CASES.filter((x) => x.slug !== u.slug);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: u.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <div className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }} />
      <PageJsonLd breadcrumb={false} path={`/use-cases/${u.slug}`} name={`GoFully for ${u.who.toLowerCase()}`} description={u.metaDescription} trail={[{ name: "Use cases", path: "/use-cases" }]} />
      <SiteNav />

      <main id="main">
        <section className={s.hero} aria-labelledby="uc-title">
          <div className={s.wrap}>
            <Breadcrumbs items={[{ label: "Use cases", href: "/use-cases" }, { label: u.who }]} />
            <p className={s.eyebrow}>For {u.who.toLowerCase()}</p>
            <h1 id="uc-title" className={s.h1}>{u.title}<span className={s.grey}>{u.titleGrey}</span></h1>
            <p className={s.sub}>{u.sub}</p>
            <div className={s.ctas}>
              <AddToChrome size="lg" from={`usecase-${u.slug}`} />
              <Link href="/demo" className={s.ghost}>Try the live demo</Link>
            </div>
            <div className={s.stage}>
              <HeroShot src={u.hero.img} alt={u.hero.alt} priority className={s.stageWin} />
            </div>
          </div>
        </section>

        <section className={s.rows} aria-label={`What ${u.who.toLowerCase()} do with GoFully`}>
          <div className={s.wrap}>
            {u.jobs.map((j, i) => (
              <article key={j.title} className={`${s.row} ${i % 2 ? s.rowFlip : ""}`}>
                <div className={s.shot}>
                  <Image src={closeShot(j.img)} alt={j.alt} width={1600} height={1000} sizes="(max-width: 900px) 100vw, 720px" quality={90} className={s.shotWin} />
                </div>
                <div className={s.rowText}>
                  <h2 className={s.h2}>{j.title}</h2>
                  <p>{j.body}</p>
                  <ul className={s.toolLinks} aria-label="Features used">
                    {j.tools.map((t) => <li key={t.href}><Link href={t.href}>{t.label} →</Link></li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={s.steps} aria-labelledby="flow-title">
          <div className={s.wrap}>
            <h2 id="flow-title" className={s.h2Lg}>A typical day with GoFully</h2>
            <ol className={s.stepList}>
              {u.flow.map((st, i) => (
                <li key={st.title}>
                  <span className={s.stepN} aria-hidden="true">{i + 1}</span>
                  <h3>{st.title}</h3>
                  <p>{st.body}</p>
                </li>
              ))}
            </ol>
            {u.guide && <Link href={u.guide.href} className={s.more}>{u.guide.label} →</Link>}
          </div>
        </section>

        <section className={s.faq} aria-labelledby="faq-title">
          <div className={s.narrow}>
            <h2 id="faq-title" className={s.h2Lg}>Questions</h2>
            {u.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}<span aria-hidden="true">+</span></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.others} aria-labelledby="others-title">
          <div className={s.wrap}>
            <div className={s.head}>
              <h2 id="others-title" className={s.h2Lg}>GoFully for other teams</h2>
              <Link href="/use-cases" className={s.more}>All use cases →</Link>
            </div>
            <ul className={s.otherGrid}>
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/use-cases/${o.slug}`}>
                    <strong>{o.who}</strong>
                    <span>{o.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <CtaBand title={`Built for ${u.who.toLowerCase()}. Free in Chrome.`} sub="No account, no watermark, and nothing leaves your device." from={`usecase-${u.slug}-cta`} />
      <SiteFooterIndustry activeHref={`/use-cases/${u.slug}`} />
    </div>
  );
}
