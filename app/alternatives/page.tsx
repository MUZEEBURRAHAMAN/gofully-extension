import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { serializeJsonLd } from "@/components/json-ld";
import Link from "next/link";
import { EndCall, pageClass, SceneHero } from "@/components/landing/v4/inner";
import { CompareTable } from "@/components/compare/compare-page";
import { COMPARE, MATRIX } from "@/components/compare/data";
import s from "@/components/compare/compare.module.css";

export const metadata: Metadata = {
  title: "Chrome Screenshot & Recorder Alternatives (2026)",
  description:
    "Compare GoFully with GoFullPage, Awesome Screenshot, FireShot, Nimbus, Loom and Screencastify: capture, recording and editing, free and on your device.",
  alternates: { canonical: "https://gofully.app/alternatives" },
  openGraph: { images: ["/og-image.png"],
    title: "Best Chrome Screenshot & Screen Recorder Alternatives (2026) — GoFully",
    description:
      "A feature-by-feature comparison of screenshot and screen recording tools: GoFully vs GoFullPage, Awesome Screenshot, FireShot, Nimbus, Loom and Screencastify.",
    url: "https://gofully.app/alternatives",
    siteName: "GoFully",
  },
};

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": "https://gofully.app/alternatives#collection",
  url: "https://gofully.app/alternatives",
  name: "Best Chrome Screenshot & Screen Recorder Alternatives (2026)",
  description: "Compare GoFully vs GoFullPage, Awesome Screenshot, FireShot, Nimbus, Loom and Screencastify.",
  isPartOf: { "@id": "https://gofully.app/#website" },
  dateModified: "2026-12-26",
  mainEntity: {
    "@type": "ItemList",
    itemListElement: COMPARE.map((alt, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `https://gofully.app/alternatives/${alt.slug}`,
      name: `GoFully vs ${alt.name}`,
    })),
  },
};

const good = (feature: string, text: string): 0 | 1 => (feature === "Paid plan" ? text === "None" : feature.startsWith("What") || /^(Yes|On your device)/.test(text)) ? 1 : 0;

export default function AlternativesIndexPage() {
  return (
    <div className={pageClass()}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(webPageJsonLd) }} />
      <SiteNav />
      <main id="main">
        <SceneHero id="alt-title" crumbs={[{ label: "Compare" }]} title="The best Chrome screenshot and screen recorder alternatives" sub="What each tool is good at, where GoFully fits, and when you should pick the other one." >
          <ul className={s.list}>
            {COMPARE.map((c) => (
              <li key={c.slug}>
                <Link href={`/alternatives/${c.slug}`}>
                  <h2>GoFully vs {c.name}</h2>
                  <span>{c.short}</span>
                  <span>{c.pick}</span>
                </Link>
              </li>
            ))}
          </ul>
        </SceneHero>
        <section className={s.facts} aria-labelledby="matrix-title">
          <div>
            <div className={s.head}>
              <h2 id="matrix-title">All seven, side by side</h2>
              <p>What usually decides it, including what each one has that GoFully doesn’t. Every comparison has the full table.</p>
            </div>
            <CompareTable label="GoFully and six other tools compared" head={["GoFully", ...COMPARE.map((c) => c.name)]} rows={MATRIX.map(([f, ...cells]) => ({ f, cells: cells.map((x) => [x, good(f, x)] as [string, 0 | 1]) }))} />
            <p className={s.foot}>Based on each product’s public pages in September and December 2026. Plans change, so check theirs before you decide. All names are trademarks of their owners.</p>
          </div>
        </section>
        <EndCall title="Try it on your next page." sub="GoFully is free, needs no account, and sits next to whatever you use now." from="alternatives" />
      </main>
      <SiteFooterIndustry activeHref="/alternatives" />
    </div>
  );
}
