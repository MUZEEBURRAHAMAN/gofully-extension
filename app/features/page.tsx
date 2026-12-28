import { PageJsonLd } from "@/components/page-jsonld";
import { NewBadge } from "@/components/site/new-badge";
import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { EndCall, Gallery, pageClass, SceneHero } from "@/components/landing/v4/inner";
import { SHOTS } from "@/components/features/shots";
import { FEATURES } from "@/components/features/data";

export const metadata: Metadata = {
  title: "All Features: Capture, Record and Edit",
  description:
    "Everything GoFully does: full-page screenshots, screen recording, a video editor, redaction, annotation, measuring and text from images. Free, on your device.",
  alternates: { canonical: "https://gofully.app/features" },
  openGraph: { images: ["/og-image.png"],
    title: "GoFully features",
    description: "Screenshots, screen recording and editing in one free Chrome extension that keeps everything on your device.",
    url: "https://gofully.app/features",
    siteName: "GoFully",
  },
};

export default function FeaturesIndex() {
  return (
    <div className={pageClass()}>
      <PageJsonLd breadcrumb={false} path="/features" name="Features" type="CollectionPage" description="Everything GoFully does: full page capture, screen recording, a video editor, redaction, annotation and on-device text reading." trail={[]} />
      <SiteNav />
      <main id="main">
        <SceneHero id="features-title" crumbs={[{ label: "Features" }]} title="One extension. Every tool for your screen." sub="Capture, record, edit, hide, mark up and measure. All free, all in your browser, with no account." from="features-hero" />
        <Gallery items={FEATURES.map((f) => ({ href: `/features/${f.slug}`, slug: f.slug, name: <>{f.name} <NewBadge href={`/features/${f.slug}`} /></>, body: f.sub, shot: SHOTS[f.slug].hero }))} />
        <EndCall title="All of it, free." sub="No account and no watermark. Add GoFully and capture your first page in one click." from="features-cta" />
      </main>
      <SiteFooterIndustry activeHref="/features" />
    </div>
  );
}
