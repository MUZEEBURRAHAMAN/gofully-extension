import { GuideShot } from "@/components/site/screen-figure";
import { coverFor } from "@/components/site/guide-covers";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { RelatedGuides } from "@/components/related-guides";
import { PageHeader, CtaBand } from "@/components/site/content";
import { serializeJsonLd } from "@/components/json-ld";

const SITE = "https://gofully.app";

export interface GuideData {
  slug: string;
  /** <title>, kept under about 60 characters (the site template adds " | GoFully"). */
  metaTitle: string;
  /** Meta description, 150 to 160 characters. */
  metaDescription: string;
  /** H1 and the article headline. */
  title: string;
  eyebrow: string;
  lede: string;
  /** Short crumb label. */
  crumb: string;
  readTime: string;
  /** The direct answer, 40 to 60 words. It is the first thing on the page, for snippets and AI answers. */
  answer: string;
  /** Unused: the picture comes from components/site/guide-covers.ts. */
  image?: { src: string; alt: string };
  steps: { title: string; body: string }[];
  /** Extra sections of short cards. */
  sections: { title: string; cards: { title: string; body: string }[] }[];
  /** Optional comparison table. */
  table?: { title: string; head: string[]; rows: string[][]; note?: string };
  faq: [string, string][];
  next: { label: string; href: string }[];
  published: string;
}

export function guideMetadata(g: GuideData): Metadata {
  const url = `${SITE}/guides/${g.slug}`;
  return {
    title: g.metaTitle,
    description: g.metaDescription,
    alternates: { canonical: url },
    openGraph: { images: [{ url: `/og/guide/${g.slug}`, width: 1200, height: 630, alt: g.title }], title: `${g.title} — GoFully`, description: g.metaDescription, url, siteName: "GoFully", type: "article" },
    twitter: { images: [`/og/guide/${g.slug}`], card: "summary_large_image", title: g.title, description: g.metaDescription },
  };
}

/** One how-to guide: the answer first, numbered steps, short cards, an optional table, questions, next steps. */
export function GuidePage({ g }: { g: GuideData }) {
  const url = `${SITE}/guides/${g.slug}`;
  const org = { "@type": "Organization", name: "GoFully", url: `${SITE}/` };
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        url,
        headline: g.title,
        description: g.metaDescription,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE}/#website` },
        about: { "@id": `${SITE}/#software` },
        datePublished: g.published,
        dateModified: g.published,
        author: org,
        publisher: { ...org, logo: { "@type": "ImageObject", url: `${SITE}/logo.png` } },
        image: [`${SITE}${coverFor(g.slug)}`, `${SITE}/og-image.png`],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };

  return (
    <div className="gf-industry min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(graph) }} />
      <SiteNav />

      <main id="main">
        <div className="gf-crumbs">
          <div>
            <Breadcrumbs items={[{ label: "Guides", href: "/guides" }, { label: g.crumb }]} />
          </div>
        </div>

        <PageHeader eyebrow={g.eyebrow} title={g.title} lede={g.lede} meta={["By GoFully Engineering", "December 2026", g.readTime]} />

        <div className="gf-article-wrap">
          <div>
            <article className="gf-article">
              <div className="gf-callout">
                <h2>The short answer</h2>
                <p>{g.answer}</p>
              </div>

              <figure style={{ margin: 0 }}>
                <GuideShot slug={g.slug} />
              </figure>

              <section className="space-y-4">
                <h2>Step by step</h2>
                <div className="space-y-3 pt-2">
                  {g.steps.map((s) => (
                    <div key={s.title} className="gf-step">
                      <h3 className="gf-h3">{s.title}</h3>
                      <p className="gf-small">{s.body}</p>
                    </div>
                  ))}
                </div>
              </section>

              {g.sections.map((sec) => (
                <section key={sec.title} className="space-y-4">
                  <h2>{sec.title}</h2>
                  <div className="space-y-3 pt-2">
                    {sec.cards.map((c) => (
                      <div key={c.title} className="gf-tcard">
                        <h3 className="gf-h3">{c.title}</h3>
                        <p className="gf-small">{c.body}</p>
                      </div>
                    ))}
                  </div>
                </section>
              ))}

              {g.table && (
                <section className="space-y-4">
                  <h2>{g.table.title}</h2>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                      <thead>
                        <tr>{g.table.head.map((h) => <th key={h} scope="col" style={{ textAlign: "left", padding: "8px 10px", borderBottom: "1px solid currentColor" }}>{h}</th>)}</tr>
                      </thead>
                      <tbody>
                        {g.table.rows.map((r) => (
                          <tr key={r[0]}>
                            {r.map((cell, i) => i === 0
                              ? <th key={i} scope="row" style={{ textAlign: "left", padding: "8px 10px", fontWeight: 600, borderBottom: "1px solid rgba(128,128,128,.25)" }}>{cell}</th>
                              : <td key={i} style={{ padding: "8px 10px", borderBottom: "1px solid rgba(128,128,128,.25)" }}>{cell}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {g.table.note && <p className="gf-small">{g.table.note}</p>}
                </section>
              )}

              <section className="space-y-4">
                <h2>Questions people ask</h2>
                <div className="space-y-3 pt-2">
                  {g.faq.map(([q, a]) => (
                    <div key={q} className="gf-tcard">
                      <h3 className="gf-h3">{q}</h3>
                      <p className="gf-small">{a}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="gf-sep">
                <h2>Next steps</h2>
                <div className="gf-btn-row">
                  {g.next.map((n, i) => (
                    <Link key={n.href} href={n.href} className={i === 0 ? "gf-btn-p" : "gf-btn-s"}>{n.label} →</Link>
                  ))}
                </div>
              </section>
            </article>
          </div>
        </div>

        <RelatedGuides currentSlug={g.slug} />
      </main>

      <CtaBand from={`guides-${g.slug}`} title="Capture, record and edit. Free and on your device." sub="No account, no watermark, no uploads." />

      <SiteFooterIndustry activeHref="/guides" />
    </div>
  );
}
