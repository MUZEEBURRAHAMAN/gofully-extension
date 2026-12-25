import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHeader, CtaBand } from "@/components/site/content";
import { serializeJsonLd } from "@/components/json-ld";
import { CompareGuidance } from "@/components/site/compare-guidance";

export const metadata: Metadata = {
  title: "GoFully vs Nimbus Capture (2026)",
  description:
    "Looking for a Nimbus Capture alternative after the move to FuseBase? Compare recording limits, sharing, accounts and price with GoFully.",
  alternates: { canonical: "https://gofully.app/alternatives/nimbus" },
  openGraph: { images: ["/og-image.png"],
    title: "GoFully vs Nimbus Capture (FuseBase)",
    description:
      "Compare GoFully and Nimbus Capture: recording limits, sharing, accounts and price.",
    url: "https://gofully.app/alternatives/nimbus",
    siteName: "GoFully",
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": "https://gofully.app/alternatives/nimbus#article",
  url: "https://gofully.app/alternatives/nimbus",
  headline: "GoFully vs Nimbus Capture (FuseBase)",
  description:
    "Compare GoFully and Nimbus Capture: recording limits, sharing, accounts and price.",
  isPartOf: { "@id": "https://gofully.app/#website" },
  datePublished: "2026-09-07",
  dateModified: "2026-12-25",
  author: {
    "@type": "Organization",
    name: "GoFully",
    url: "https://gofully.app/",
  },
  publisher: {
    "@type": "Organization",
    name: "GoFully",
    url: "https://gofully.app/",
    logo: {
      "@type": "ImageObject",
      url: "https://gofully.app/logo.png",
    },
  },
};

const ROWS = [
  { feature: "Full page capture", gofully: "Free", nimbus: "Yes", gofullyYes: true, nimbusYes: true },
  { feature: "Screen recording", gofully: "Free, no length limit", nimbus: "Free plan is limited to about 5 minutes", gofullyYes: true, nimbusYes: false },
  { feature: "Video editing", gofully: "Zooms, text, blur, camera layouts", nimbus: "Basic editing; some tools are paid", gofullyYes: true, nimbusYes: false },
  { feature: "Cloud sharing by link", gofully: "Not offered", nimbus: "Yes, through FuseBase", gofullyYes: false, nimbusYes: true },
  { feature: "Team workspace", gofully: "Not offered", nimbus: "Yes, through FuseBase", gofullyYes: false, nimbusYes: true },
  { feature: "Where captures are kept", gofully: "On your device", nimbus: "On your device or in FuseBase", gofullyYes: true, nimbusYes: true },
  { feature: "Account", gofully: "Not needed", nimbus: "Needed for cloud features", gofullyYes: true, nimbusYes: false },
  { feature: "Price", gofully: "Free", nimbus: "Free tier and paid plans", gofullyYes: true, nimbusYes: false },
];

function Check({ yes }: { yes: boolean }) {
  return yes ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="gf-yes" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="gf-no" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
  );
}

export default function NimbusAlternativePage() {
  return (
    <div className="gf-industry min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
      />
      <SiteNav />

      <main id="main">

      {/* Breadcrumbs */}
      <div className="gf-crumbs">
        <div>
          <Breadcrumbs
            items={[
              { label: "Compare", href: "/alternatives" },
              { label: "GoFully vs Nimbus Capture" },
            ]}
          />
        </div>
      </div>

      {/* Hero */}
      <PageHeader
        title="GoFully vs Nimbus Capture"
        lede="Nimbus Capture is now part of FuseBase, a workspace platform with cloud sharing and paid plans. GoFully does capture and recording on your device, with no account."
      />

      {/* Comparison Table */}
      <div className="gf-sec gf-sec--sunken">
        <div className="gf-sec-head">
          <h2>
            Feature by feature comparison
          </h2>
        </div>
        <div className="gf-table-wrap">
          <table className="gf-compare" tabIndex={0} aria-label="Feature comparison">
            <thead>
              <tr>
                <th>Feature</th>
                <th className="gf-col-us">GoFully</th>
                <th>Nimbus Capture</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r, i) => (
                <tr key={r.feature}>
                  <td>{r.feature}</td>
                  <td className="gf-col-us">
                    <div className="flex items-center gap-2"><Check yes={r.gofullyYes} /><span>{r.gofully}</span></div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2"><Check yes={r.nimbusYes} /><span>{r.nimbus}</span></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="gf-footnote">
          Comparison based on Nimbus Capture / FuseBase&apos;s public website and Chrome Web Store listing as of December 2026. Recording limits are as described in third-party reviews. Nimbus is a trademark of its respective owner.
        </p>
      </div>

      <CompareGuidance
        them="Nimbus / FuseBase"
        pickThem={[
          "You want to send a link to a capture instead of a file.",
          "Your team already keeps documents and clients in FuseBase.",
          "You need one shared place for everyone’s recordings.",
        ]}
        pickUs={[
          "Captures must not leave your computer.",
          "You record for longer than a few minutes and don’t want a paid plan.",
          "You would rather not create an account to take a screenshot.",
        ]}
        faqs={[
          { q: "What happened to Nimbus Screenshot?", a: "Nimbus renamed its products to FuseBase. Its capture tool is now offered under that name." },
          { q: "Can I move my Nimbus captures to GoFully?", a: "There is no importer. You can open a saved image in the GoFully editor, for example as part of a collage." },
          { q: "Does GoFully have share links?", a: "No. You copy the image or save the file and send it yourself, which is why nothing is uploaded." },
          { q: "How long can GoFully record?", a: "GoFully sets no limit. Free space on your device is the only one." },
        ]}
      />

      {/* CTA */}
      </main>

      <CtaBand from="alternatives-nimbus"
        title="Capture and record without an account"
        sub="Free, and everything stays on your device."
      />

      <SiteFooterIndustry activeHref="/alternatives" />
    </div>
  );
}
