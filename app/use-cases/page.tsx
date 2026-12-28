import { PageJsonLd } from "@/components/page-jsonld";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { USE_CASES } from "@/components/use-cases/data";
import { UC_SHOTS } from "@/components/use-cases/shots";
import { EndCall, Gallery, pageClass, SceneHero } from "@/components/landing/v4/inner";

export const metadata: Metadata = {
  title: "Use Cases for Teams",
  description:
    "How teams use GoFully: bug reports for QA, spacing checks for designers, redacted replies for support, demos for marketing and lessons for teachers.",
  alternates: { canonical: "https://gofully.app/use-cases" },
  openGraph: { images: ["/og-image.png"],
    title: "GoFully use cases",
    description: "Screenshots, screen recording and editing for the way your team works. Free, on your device.",
    url: "https://gofully.app/use-cases",
    siteName: "GoFully",
  },
};

export default function UseCasesIndex() {
  return (
    <div className={pageClass()}>
      <PageJsonLd breadcrumb={false} path="/use-cases" name="Use cases" type="CollectionPage" description="How designers, developers, support teams, marketers and students use GoFully to capture, record and share." trail={[]} />
      <SiteNav />
      <main id="main">
        <SceneHero id="uc-title" crumbs={[{ label: "Use cases" }]} title="Made for the way your team works." sub="The same free extension does different jobs for different people. Here’s how each team uses it." from="usecases-hero" />
        <Gallery items={USE_CASES.map((u) => ({ href: `/use-cases/${u.slug}`, slug: u.slug, name: u.who, body: `${u.title}${u.titleGrey} ${u.sub}`, shot: UC_SHOTS[u.slug].find((x) => x.w > x.h)! }))} />
        <EndCall title="Free for the whole team." sub="No seats, no account and no watermark. Everyone adds it and starts." from="usecases-cta" />
      </main>
      <SiteFooterIndustry activeHref="/use-cases" />
    </div>
  );
}
