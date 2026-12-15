import { closeShot } from "@/components/site/hero-shot";
import { PageJsonLd } from "@/components/page-jsonld";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CtaBand } from "@/components/site/content";
import { USE_CASES } from "@/components/use-cases/data";
import s from "@/components/features/features.module.css";

export const metadata: Metadata = {
  title: "Use Cases for Teams",
  description:
    "How teams use GoFully: bug reports for developers and QA, spacing checks for designers, redacted answers for support, demos for product and marketing, lessons for teachers.",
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
    <div className={s.page}>
      <PageJsonLd breadcrumb={false} path="/use-cases" name="Use cases" type="CollectionPage" description="How designers, developers, support teams, marketers and students use GoFully to capture, record and share." trail={[]} />
      <SiteNav />
      <main id="main">
        <section className={s.hero} aria-labelledby="uc-title">
          <div className={s.wrap}>
            <Breadcrumbs items={[{ label: "Use cases" }]} />
            <p className={s.eyebrow}>Use cases</p>
            <h1 id="uc-title" className={s.h1}>Made for the way<span className={s.grey}> your team works.</span></h1>
            <p className={s.sub}>The same free extension does different jobs for different people. Here’s how each team uses it.</p>
          </div>
        </section>
        <section className={s.rows} aria-label="All use cases">
          <div className={s.wrap}>
            <ul className={s.indexGrid}>
              {USE_CASES.map((u, i) => (
                <li key={u.slug} className={i === 0 ? s.wide : undefined}>
                  <Link href={`/use-cases/${u.slug}`} className={s.card}>
                    <div className={s.shot}>
                      <Image src={closeShot(u.hero.img)} alt={u.hero.alt} width={1600} height={1000} sizes="(max-width: 900px) 100vw, 580px" quality={90} priority={i < 2} className={s.shotWin} />
                    </div>
                    <h2>{u.who}</h2>
                    <p>{u.title}{u.titleGrey} {u.sub}</p>
                    <span className={s.more}>See how →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <CtaBand title="Capture and record better, starting now." sub="Free, no account, and ready in the time it takes to read this line." from="usecases-cta" />
      <SiteFooterIndustry activeHref="/use-cases" />
    </div>
  );
}
