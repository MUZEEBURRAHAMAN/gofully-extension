import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { serializeJsonLd } from "@/components/json-ld";
import { PageJsonLd } from "@/components/page-jsonld";
import { USE_CASES, type UseCase } from "./data";
import { Stage } from "@/components/landing/v4/stage";
import { RECORD } from "@/components/landing/v4/views";
import { EndCall, LiveTool, LOOK, pageClass, Questions, RisingShot, Rows, SceneHero, Siblings, Steps } from "@/components/landing/v4/inner";
import { SHOTS } from "@/components/features/shots";
import { UC_SHOTS } from "./shots";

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
  const shots = UC_SHOTS[u.slug];
  const { tone } = LOOK[u.slug];
  const others = USE_CASES.filter((x) => x.slug !== u.slug);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: u.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <div className={pageClass(tone)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }} />
      <PageJsonLd breadcrumb={false} path={`/use-cases/${u.slug}`} name={`GoFully for ${u.who.toLowerCase()}`} description={u.metaDescription} trail={[{ name: "Use cases", path: "/use-cases" }]} images={shots.map((x) => ({ src: x.src, alt: x.alt }))} />
      <SiteNav />

      <main id="main">
        <SceneHero id="uc-title" tone={tone} crumbs={[{ label: "Use cases", href: "/use-cases" }, { label: u.who }]} title={`${u.title}${u.titleGrey}`} sub={u.sub} from={`usecase-${u.slug}`} ghost={{ href: "/demo", label: "Try the live demo" }}>
          <Proof slug={u.slug} />
        </SceneHero>
        <Rows label={`What ${u.who.toLowerCase()} do with GoFully`} tone={tone} rows={u.jobs.map((j, i) => ({ title: j.title, body: j.body, shot: shots[i], listLabel: "Features used", list: j.tools.map((x) => <Link key={x.href} href={x.href}>{x.label}</Link>) }))} />
        <Steps title="Start to finish" steps={u.flow} guide={u.guide} />
        <Questions items={u.faq} />
        <Siblings title="GoFully for other teams" items={others.map((o) => ({ href: `/use-cases/${o.slug}`, slug: o.slug, name: o.who, note: o.note }))} />
        <EndCall title="Free for the whole team." sub="No seats, no account and no watermark. Everyone adds it and starts." from={`usecase-${u.slug}-cta`} />
      </main>
      <SiteFooterIndustry activeHref={`/use-cases/${u.slug}`} />
    </div>
  );
}

/** Each team lands on the tool it would reach for first, working on the page. */
function Proof({ slug }: { slug: string }) {
  if (slug === "designers") return <LiveTool only="measure" />;
  if (slug === "support") return <LiveTool only="redact" />;
  if (slug === "developers-and-qa") return <LiveTool only="draw" />;
  if (slug === "product-and-marketing") return <Stage label="What the Video Studio does" views={RECORD} />;
  return <RisingShot shot={{ ...SHOTS["screen-recorder"].hero, alt: "A lesson recording with the teacher’s camera in a bubble, open in the Video Studio" }} />;
}
