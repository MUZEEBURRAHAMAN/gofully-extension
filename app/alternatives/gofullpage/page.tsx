import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHeader, CtaBand } from "@/components/site/content";
import { serializeJsonLd } from "@/components/json-ld";
import { CompareGuidance } from "@/components/site/compare-guidance";

export const metadata: Metadata = {
  title: "GoFully vs GoFullPage (2026)",
  description:
    "Looking for a GoFullPage alternative? Compare capture modes, local OCR, annotation, redaction and export formats. GoFully is free, with no account.",
  alternates: { canonical: "https://gofully.app/alternatives/gofullpage" },
  openGraph: { images: ["/og-image.png"],
    title: "GoFully vs GoFullPage — Free Full Page Screenshot Comparison",
    description:
      "A feature-by-feature look at GoFully and GoFullPage for full page screenshots, OCR, annotation, and export.",
    url: "https://gofully.app/alternatives/gofullpage",
    siteName: "GoFully",
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": "https://gofully.app/alternatives/gofullpage#article",
  url: "https://gofully.app/alternatives/gofullpage",
  headline: "GoFully vs GoFullPage — Free Full Page Screenshot Comparison",
  description:
    "A feature-by-feature comparison of GoFully and GoFullPage for full page screenshots, OCR, annotation, and export.",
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

const ROWS: { feature: string; gofully: string; gofullpage: string; gofullyYes: boolean; gofullpageYes: boolean }[] = [
  { feature: "Full page scrolling capture", gofully: "Yes", gofullpage: "Yes", gofullyYes: true, gofullpageYes: true },
  { feature: "Visible area and selected region", gofully: "Yes", gofullpage: "Full page is the focus", gofullyYes: true, gofullpageYes: false },
  { feature: "Screen recording and video editing", gofully: "Free", gofullpage: "Not offered", gofullyYes: true, gofullpageYes: false },
  { feature: "Text recognition (OCR)", gofully: "Yes, on-device, 6 languages", gofullpage: "Not offered", gofullyYes: true, gofullpageYes: false },
  { feature: "Crop and annotate", gofully: "Free", gofullpage: "In the Premium editor", gofullyYes: true, gofullpageYes: false },
  { feature: "Redact private details", gofully: "Free, on the page or in the editor", gofullpage: "Blur in the Premium editor", gofullyYes: true, gofullpageYes: false },
  { feature: "Backgrounds and mockups", gofully: "Free", gofullpage: "Not offered", gofullyYes: true, gofullpageYes: false },
  { feature: "Export formats", gofully: "PNG, JPG, WebP, PDF", gofullpage: "PNG, JPG, PDF", gofullyYes: true, gofullpageYes: true },
  { feature: "Account", gofully: "Not needed", gofullpage: "Not needed for capture", gofullyYes: true, gofullpageYes: true },
  { feature: "Price", gofully: "Free, all features", gofullpage: "Free capture, paid editing", gofullyYes: true, gofullpageYes: false },
];

function Check({ yes }: { yes: boolean }) {
  return yes ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="gf-yes" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="gf-no" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
  );
}

export default function GoFullPageAlternativePage() {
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
              { label: "GoFully vs GoFullPage" },
            ]}
          />
        </div>
      </div>

      {/* Hero */}
      <PageHeader
        title="GoFully vs GoFullPage"
        lede="Both capture full-length webpage screenshots in one click. The difference is what happens after the capture — GoFully adds local OCR, annotation, redaction, and beautify tools free, with no premium tier and no account."
      />

      {/* Comparison table */}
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
                <th>GoFullPage</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r, i) => (
                <tr key={r.feature}>
                  <td>{r.feature}</td>
                  <td>
                    <div className="flex items-center gap-2"><Check yes={r.gofullyYes} /><span>{r.gofully}</span></div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2"><Check yes={r.gofullpageYes} /><span>{r.gofullpage}</span></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="gf-footnote">
          Comparison based on GoFullPage&apos;s public website and Chrome Web Store listing as of December 2026. Blur in its Premium editor is as described in third-party reviews. GoFullPage is a product of Full Page, LLC and is not affiliated with GoFully.
        </p>
      </div>

      <CompareGuidance
        them="GoFullPage"
        pickThem={[
          "You only need full page capture and want the tool that millions already use.",
          "You want its choice of PDF paper sizes, or add emojis in its Premium editor.",
          "You use it on a work computer where it is already approved.",
        ]}
        pickUs={[
          "You mark up, crop or redact captures and don’t want to pay for that.",
          "You also need text from images, or to measure spacing and colors on a page.",
          "You want to record your screen and edit the video in the same extension.",
        ]}
        faqs={[
          { q: "Is GoFully the same as GoFullPage?", a: "No. They are separate extensions from separate developers, with similar names." },
          { q: "Can I install both?", a: "Yes. They work independently. If both use the same keyboard shortcut, change one at chrome://extensions/shortcuts." },
          { q: "Do my screenshots get uploaded?", a: "GoFully captures, edits and reads text on your device and uploads nothing. For GoFullPage, check its own privacy policy." },
          { q: "What does GoFully cost?", a: "Nothing. Every feature is free and there is no account or paid plan." },
        ]}
      />

      {/* CTA */}
      </main>

      <CtaBand from="alternatives-gofullpage"
        title="Try GoFully free"
        sub="No account, no premium tier, no catch. Every capture mode, OCR, annotation, and export format is included."
      />

      <SiteFooterIndustry activeHref="/alternatives/gofullpage" />
    </div>
  );
}
