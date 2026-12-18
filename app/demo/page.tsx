import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHeader, CtaBand } from "@/components/site/content";
import { DemoPlayer } from "@/components/landing/demo-player";
import { DEMOS } from "@/components/landing/demo-data";
import { serializeJsonLd } from "@/components/json-ld";
import s from "@/components/landing/landing.module.css";

const URL = "https://gofully.app/demo";
const DESC = "Click through GoFully before you install it: screen recording, full page capture, redaction, measuring, text capture and more, shown step by step, the way the extension works.";

export const metadata: Metadata = {
  title: "Interact with GoFully — Live Demo",
  description: DESC,
  alternates: { canonical: URL },
  openGraph: { images: ["/og-image.png"], title: "Interact with GoFully — Live Demo", description: DESC, url: URL, siteName: "GoFully" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${URL}#page`,
  url: URL,
  name: "Interact with GoFully",
  description: DESC,
  isPartOf: { "@id": "https://gofully.app/#website" },
  about: { "@id": "https://gofully.app/#software" },
};

export default function DemoPage() {
  return (
    <div className="gf-industry min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <SiteNav />

      <main id="main">

      <div className="gf-crumbs">
        <div>
          <Breadcrumbs items={[{ label: "Live demo" }]} />
        </div>
      </div>

      <PageHeader
        eyebrow="Interactive demo"
        title="Interact with GoFully"
        lede={`${DEMOS.length} short demos of what GoFully does, step by step. Pick a feature on the left, step through it underneath, or let them play one after another.`}
      />

      <section className={s.demoPage} aria-label="Feature demos">
        <div className={s.wrap}>
          <DemoPlayer />
          <p className={s.demoNote}>
            Each step is drawn from the extension’s own screens. Nothing here is uploaded or recorded. <Link href="/guides">Read the step-by-step guides</Link> for the details of each feature.
          </p>
        </div>
      </section>

      </main>

      <CtaBand from="demo" secondary={{ href: "/features", label: "See all features" }} title="Seen enough? Try it on your own pages." sub="Free, no account, no watermark. Everything stays on your device." />

      <SiteFooterIndustry activeHref="/demo" />
    </div>
  );
}
