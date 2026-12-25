import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHeader, CtaBand } from "@/components/site/content";
import { serializeJsonLd } from "@/components/json-ld";
import { CompareGuidance } from "@/components/site/compare-guidance";

export const metadata: Metadata = {
  title: "GoFully vs FireShot: Free Alternative (2026)",
  description:
    "Looking for a free FireShot alternative? Compare multi-page PDF, on-device OCR, annotation and price for GoFully and FireShot, including FireShot Pro.",
  alternates: { canonical: "https://gofully.app/alternatives/fireshot" },
  openGraph: { images: ["/og-image.png"],
    title: "GoFully vs FireShot — Best Free FireShot Pro Alternative (2026)",
    description:
      "Compare GoFully and FireShot: full page capture, PDF export, on-device OCR and price.",
    url: "https://gofully.app/alternatives/fireshot",
    siteName: "GoFully",
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": "https://gofully.app/alternatives/fireshot#article",
  url: "https://gofully.app/alternatives/fireshot",
  headline: "GoFully vs FireShot — Best Free FireShot Pro Alternative",
  description:
    "Compare GoFully and FireShot: full page capture, PDF export, on-device OCR and price.",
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
  { feature: "Full page, visible area and selection", gofully: "Free", fireshot: "Free", gofullyYes: true, fireshotYes: true },
  { feature: "Single-page PDF", gofully: "Free", fireshot: "Free", gofullyYes: true, fireshotYes: true },
  { feature: "Multi-page PDF", gofully: "Free", fireshot: "Pro", gofullyYes: true, fireshotYes: false },
  { feature: "Text from your captures", gofully: "On-device OCR, free", fireshot: "Searchable PDF text is Pro", gofullyYes: true, fireshotYes: false },
  { feature: "Scrolling panels and page elements", gofully: "Free", fireshot: "Pro", gofullyYes: true, fireshotYes: false },
  { feature: "Editor and annotations", gofully: "Free", fireshot: "Full editor is Pro (Windows)", gofullyYes: true, fireshotYes: false },
  { feature: "All open tabs to one PDF", gofully: "Not offered", fireshot: "Pro", gofullyYes: false, fireshotYes: true },
  { feature: "Screen recording and video editing", gofully: "Free", fireshot: "Not listed", gofullyYes: true, fireshotYes: false },
  { feature: "Price", gofully: "Free", fireshot: "Free Lite; Pro $39.95 a year or $99.95 lifetime", gofullyYes: true, fireshotYes: false },
];

function Check({ yes }: { yes: boolean }) {
  return yes ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="gf-yes" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="gf-no" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
  );
}

export default function FireShotAlternativePage() {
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
              { label: "GoFully vs FireShot" },
            ]}
          />
        </div>
      </div>

      {/* Hero */}
      <PageHeader
        title="GoFully vs FireShot"
        lede="FireShot is a long-standing browser extension, but its Pro plan adds multi-page PDF, scrolling panels and its full editor, at $39.95 a year or $99.95 for a lifetime license. GoFully includes those for free."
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
                <th>FireShot</th>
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
                    <div className="flex items-center gap-2"><Check yes={r.fireshotYes} /><span>{r.fireshot}</span></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="gf-footnote">
          Comparison based on FireShot&apos;s purchase page, comparison table and Chrome Web Store listing as of December 2026. FireShot is a trademark of its respective owner.
        </p>
      </div>

      <CompareGuidance
        them="FireShot"
        pickThem={[
          "You need to capture every open tab, or a list of web addresses, into one PDF.",
          "You want clickable links and headers or footers in the PDF, with Pro.",
          "You upload captures to FTP or your own server from the tool.",
        ]}
        pickUs={[
          "You want multi-page PDF, scrolling panels and an editor without paying.",
          "You need text out of images, not only out of web pages.",
          "You redact private details, or record and edit your screen.",
        ]}
        faqs={[
          { q: "Is FireShot free?", a: "FireShot Lite is free. FireShot Pro is $39.95 a year or $99.95 for a lifetime license, according to its purchase page in December 2026." },
          { q: "Is there a free way to make a multi-page PDF of a web page?", a: "Yes. GoFully exports a capture as a paginated A4 or Letter PDF for free." },
          { q: "Does GoFully work on Mac?", a: "Yes. It is a Chrome extension, so the same features, including the editor, work on Mac, Windows, Linux and ChromeOS." },
          { q: "Can GoFully capture all my tabs at once?", a: "No, not today. If you need that, FireShot Pro offers it." },
        ]}
      />

      {/* CTA */}
      </main>

      <CtaBand from="alternatives-fireshot"
        title="Upgrade your screenshot workflow with GoFully"
        sub="No license keys and no paid plan. Full page scrolling, OCR and annotation are free."
      />

      <SiteFooterIndustry activeHref="/alternatives" />
    </div>
  );
}
