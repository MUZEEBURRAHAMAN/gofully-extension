import { NewBadge } from "@/components/site/new-badge";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { serializeJsonLd } from "@/components/json-ld";
import { PageJsonLd } from "@/components/page-jsonld";
import { FEATURES, type Feature } from "./data";
import { HeroScene } from "@/components/landing/v4/hero-scene";
import { Stage } from "@/components/landing/v4/stage";
import { RECORD } from "@/components/landing/v4/views";
import { Details, EndCall, LiveTool, LOOK, pageClass, Questions, RisingShot, Rows, SceneHero, Siblings, Steps } from "@/components/landing/v4/inner";
import { SHOTS } from "./shots";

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

/** One feature page: the tool itself on the sky, what it does with real screens, three steps, details, questions, other features. */
export function FeaturePage({ feature: f }: { feature: Feature }) {
  const others = FEATURES.filter((x) => x.slug !== f.slug);
  const shots = SHOTS[f.slug];
  const { tone } = LOOK[f.slug];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: f.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <div className={pageClass(tone)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }} />
      <PageJsonLd breadcrumb={false} path={`/features/${f.slug}`} name={f.name} description={f.metaDescription} trail={[{ name: "Features", path: "/features" }]} images={[shots.hero, ...shots.rows].map((x) => ({ src: x.src, alt: x.alt }))} />
      <SiteNav />

      <main id="main">
        <SceneHero id="feature-title" tone={tone} crumbs={[{ label: "Features", href: "/features" }, { label: f.name }]} title={`${f.title}${f.titleGrey}`} sub={f.sub} from={`feature-${f.slug}`} ghost={{ href: f.demo, label: "Try the live demo" }}>
          <Proof slug={f.slug} />
        </SceneHero>
        <Rows label={`What ${f.name} does`} tone={tone} rows={f.rows.map((r, i) => ({ title: r.title, body: r.body, shot: shots.rows[i], list: r.points }))} />
        <Steps title="How it works" steps={f.steps} guide={f.guide} />
        <Details title={`Everything in ${f.name}`} items={f.details} />
        <Questions items={f.faq} />
        <Siblings title="Also in GoFully" items={others.map((o) => ({ href: `/features/${o.slug}`, slug: o.slug, name: <>{o.name} <NewBadge href={`/features/${o.slug}`} /></>, note: o.note }))} />
        <EndCall title={`${f.name}, free in Chrome.`} sub="No account, no watermark, and nothing leaves your device." from={`feature-${f.slug}-cta`} />
      </main>
      <SiteFooterIndustry activeHref={`/features/${f.slug}`} />
    </div>
  );
}

/** The top of each page is the tool itself where it can run on a web page, and its real screen where it can’t. */
function Proof({ slug }: { slug: string }) {
  if (slug === "redact" || slug === "measure") return <LiveTool only={slug} />;
  if (slug === "annotate") return <LiveTool only="draw" />;
  if (slug === "full-page-screenshot") return <HeroScene />;
  if (slug === "video-editor") return <Stage label="What the Video Studio does" views={RECORD} />;
  return <RisingShot shot={SHOTS[slug].hero} />;
}
