import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHeader, CtaBand } from "@/components/site/content";
import { serializeJsonLd } from "@/components/json-ld";

const URL = "https://gofully-extension.vercel.app/alternatives/screencastify";

export const metadata: Metadata = {
  title: "GoFully vs Screencastify (2026)",
  description: "Looking for a Screencastify alternative? GoFully records your screen and camera with no watermark and no video limit, edits with zooms, text and blur, and exports MP4 on your device.",
  alternates: { canonical: URL },
  openGraph: { images: ["/og-image.png"], title: "GoFully vs Screencastify — Free Screen Recorder Alternative (2026) — GoFully", description: "Looking for a Screencastify alternative? GoFully records your screen and camera with no watermark and no video limit, edits with zooms, text and blur, and exports MP4 on your device.", url: URL, siteName: "GoFully" },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": `${URL}#article`,
  url: URL,
  headline: "GoFully vs Screencastify — Free Screen Recorder Alternative (2026)",
  description: "Looking for a Screencastify alternative? GoFully records your screen and camera with no watermark and no video limit, edits with zooms, text and blur, and exports MP4 on your device.",
  isPartOf: { "@id": "https://gofully-extension.vercel.app/#website" },
  datePublished: "2026-12-01",
  dateModified: "2026-12-01",
  author: { "@type": "Organization", name: "GoFully", url: "https://gofully-extension.vercel.app/" },
  publisher: { "@type": "Organization", name: "GoFully", url: "https://gofully-extension.vercel.app/", logo: { "@type": "ImageObject", url: "https://gofully-extension.vercel.app/logo.png" } },
};

const POINTS: Array<{ title: string; body: string }> = [
  {
    "title": "No watermark, no video count",
    "body": "Screencastify's free plan allows 10 videos and adds a watermark. GoFully adds no watermark and sets no limit on how many videos you record or how long they are."
  },
  {
    "title": "No account",
    "body": "Screencastify needs a sign-in. GoFully works the moment it's installed, and your recordings stay on your device."
  },
  {
    "title": "A fuller editor",
    "body": "Trim, split and speed up clips, zoom in on clicks, add text, images and blur boxes, place your camera, pick a background, and export MP4 or WebM at up to 60 fps."
  }
];

const ROWS: Array<{ feature: string; gofully: string; other: string; gofullyYes: boolean; otherYes: boolean }> = [
  {
    "feature": "Record a tab, window or screen",
    "gofully": "Yes",
    "other": "Yes",
    "gofullyYes": true,
    "otherYes": true
  },
  {
    "feature": "Camera recording",
    "gofully": "Yes, with layouts",
    "other": "Yes",
    "gofullyYes": true,
    "otherYes": true
  },
  {
    "feature": "Free plan video count",
    "gofully": "No limit set",
    "other": "10 videos",
    "gofullyYes": true,
    "otherYes": false
  },
  {
    "feature": "Watermark on free videos",
    "gofully": "No",
    "other": "Yes",
    "gofullyYes": true,
    "otherYes": false
  },
  {
    "feature": "Account required",
    "gofully": "No",
    "other": "Yes",
    "gofullyYes": true,
    "otherYes": false
  },
  {
    "feature": "Where videos are kept",
    "gofully": "On your device",
    "other": "Screencastify and Google Drive",
    "gofullyYes": true,
    "otherYes": false
  },
  {
    "feature": "Text, image and blur overlays",
    "gofully": "Yes",
    "other": "Limited",
    "gofullyYes": true,
    "otherYes": false
  },
  {
    "feature": "Classroom tools (assignments, quizzes)",
    "gofully": "No",
    "other": "Yes",
    "gofullyYes": false,
    "otherYes": true
  },
  {
    "feature": "Full page screenshots, OCR, redaction",
    "gofully": "Yes, built in",
    "other": "No",
    "gofullyYes": true,
    "otherYes": false
  },
  {
    "feature": "Price",
    "gofully": "Free",
    "other": "Free plan; Starter about $7/user/month billed yearly",
    "gofullyYes": true,
    "otherYes": false
  }
];

const BETTER_FIT: string[] = [
  "You teach, and want recordings to land in Google Classroom with assignments and questions in the video.",
  "Your school already manages Screencastify licences and Google Drive storage for everyone."
];

function Check({ yes }: { yes: boolean }) {
  return yes ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="gf-yes" strokeLinecap="round" strokeLinejoin="round" aria-label="Yes"><path d="M20 6 9 17l-5-5" /></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="gf-no" strokeLinecap="round" strokeLinejoin="round" aria-label="No"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
  );
}

export default function ScreencastifyAlternativePage() {
  return (
    <div className="gf-industry min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }} />
      <SiteNav />

      <main id="main">

      <div className="gf-crumbs">
        <div>
          <Breadcrumbs items={[{ label: "Compare", href: "/alternatives" }, { label: "GoFully vs Screencastify" }]} />
        </div>
      </div>

      <PageHeader eyebrow="Screen recording comparison" title="GoFully vs Screencastify" lede={"Screencastify is a screen recorder built around Google Drive and the classroom. GoFully records the same way, then lets you edit like a pro on your device: zooms that follow your clicks, text, blur and camera layouts, with no watermark and no account."} />

      <div className="gf-sec-plain">
        <div className="gf-feature-grid">
          {POINTS.map((p) => (
            <div key={p.title} className="gf-feature">
              <h2>{p.title}</h2>
              <p className="gf-small">{p.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="gf-sec gf-sec--sunken">
        <div className="gf-sec-head"><h2>Feature by feature comparison</h2></div>
        <div className="gf-table-wrap">
          <table className="gf-compare" tabIndex={0} aria-label="Feature comparison">
            <thead>
              <tr>
                <th>Feature</th>
                <th className="gf-col-us">GoFully</th>
                <th>Screencastify</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.feature}>
                  <td>{r.feature}</td>
                  <td className="gf-col-us"><div className="flex items-center gap-2"><Check yes={r.gofullyYes} /><span>{r.gofully}</span></div></td>
                  <td><div className="flex items-center gap-2"><Check yes={r.otherYes} /><span>{r.other}</span></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="gf-footnote">
          Screencastify facts from its public pricing page, as reported in December 2026. Plans change, so check <a href={"https://www.screencastify.com/pricing"} target="_blank" rel="noopener noreferrer" className="underline">Screencastify’s pricing page</a> before you decide. Screencastify is a trademark of its respective owner.
        </p>
      </div>

      <div className="gf-sec">
        <div className="gf-sec-head"><h2>When Screencastify is the better fit</h2></div>
        <ul className="gf-list" style={{ maxWidth: 760, margin: "0 auto" }}>
          {BETTER_FIT.map((b) => (<li key={b} className="gf-p">{b}</li>))}
        </ul>
      </div>

      </main>

      <CtaBand from="alternatives-screencastify" title={"No watermark, no video limit. Try GoFully free."} sub="No account, no watermark, no uploads. Record, edit and export on your device." />

      <SiteFooterIndustry activeHref="/alternatives" />
    </div>
  );
}
