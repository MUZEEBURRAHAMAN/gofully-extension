import { closeShot } from "@/components/site/hero-shot";
import { PageJsonLd } from "@/components/page-jsonld";
import { NewBadge } from "@/components/site/new-badge";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CtaBand } from "@/components/site/content";
import { FEATURES } from "@/components/features/data";
import s from "@/components/features/features.module.css";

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
    <div className={s.page}>
      <PageJsonLd breadcrumb={false} path="/features" name="Features" type="CollectionPage" description="Everything GoFully does: full page capture, screen recording, a video editor, redaction, annotation and on-device text reading." trail={[]} />
      <SiteNav />
      <main id="main">
        <section className={s.hero} aria-labelledby="features-title">
          <div className={s.wrap}>
            <Breadcrumbs items={[{ label: "Features" }]} />
            <p className={s.eyebrow}>Features</p>
            <h1 id="features-title" className={s.h1}>One extension.<span className={s.grey}> Every tool for your screen.</span></h1>
            <p className={s.sub}>Capture, record, edit, hide, mark up and measure. All free, all in your browser, with no account.</p>
          </div>
        </section>
        <section className={s.rows} aria-label="All features">
          <div className={s.wrap}>
            <ul className={s.indexGrid}>
              {FEATURES.map((f, i) => (
                <li key={f.slug} className={i === 0 ? s.wide : undefined}>
                  <Link href={`/features/${f.slug}`} className={s.card}>
                    <div className={s.shot}>
                      <Image src={closeShot(f.hero.img)} alt={f.hero.alt} width={1600} height={1000} sizes="(max-width: 900px) 100vw, 580px" quality={90} priority={i < 2} className={s.shotWin} />
                    </div>
                    <h2><NewBadge href={`/features/${f.slug}`} above />{f.name}</h2>
                    <p>{f.sub}</p>
                    <span className={s.more}>Learn more →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <CtaBand title="Capture and record better, starting now." sub="Free, no account, and ready in the time it takes to read this line." from="features-cta" />
      <SiteFooterIndustry activeHref="/features" />
    </div>
  );
}
