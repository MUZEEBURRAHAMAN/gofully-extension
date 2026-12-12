import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageHeader, CtaBand } from "@/components/site/content";
import { serializeJsonLd } from "@/components/json-ld";

const URL = "https://gofully-extension.vercel.app/alternatives/loom";

export const metadata: Metadata = {
  title: "GoFully vs Loom: Free Recorder (2026)",
  description: "Looking for a Loom alternative? GoFully records your screen and camera, edits with auto zoom, text and blur, and exports MP4 on your device. No account, no 5-minute limit, no upload.",
  alternates: { canonical: URL },
  openGraph: { images: ["/og-image.png"], title: "GoFully vs Loom — Free Screen Recorder Alternative (2026) — GoFully", description: "Looking for a Loom alternative? GoFully records your screen and camera, edits with auto zoom, text and blur, and exports MP4 on your device. No account, no 5-minute limit, no upload.", url: URL, siteName: "GoFully" },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": `${URL}#article`,
  url: URL,
  headline: "GoFully vs Loom — Free Screen Recorder Alternative (2026)",
  description: "Looking for a Loom alternative? GoFully records your screen and camera, edits with auto zoom, text and blur, and exports MP4 on your device. No account, no 5-minute limit, no upload.",
  isPartOf: { "@id": "https://gofully-extension.vercel.app/#website" },
  datePublished: "2026-12-01",
  dateModified: "2026-12-01",
  author: { "@type": "Organization", name: "GoFully", url: "https://gofully-extension.vercel.app/" },
  publisher: { "@type": "Organization", name: "GoFully", url: "https://gofully-extension.vercel.app/", logo: { "@type": "ImageObject", url: "https://gofully-extension.vercel.app/logo.png" } },
};

const POINTS: Array<{ title: string; body: string }> = [
  {
    "title": "No account, no cloud",
    "body": "Loom needs an account and keeps every video in its cloud. GoFully has no account system: recordings stay in your browser on your device until you export them."
  },
  {
    "title": "No 5-minute cap",
    "body": "Loom's free Starter plan holds 25 videos of up to 5 minutes each. GoFully sets no limit on length or number of recordings, and adds no watermark."
  },
  {
    "title": "An editor made for demos",
    "body": "Auto zoom follows your clicks, with click ripples and shortcut captions. Add text, your logo and blur boxes, switch camera layouts and export MP4 at 1080p or 60 fps."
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
    "feature": "Camera bubble",
    "gofully": "Bubble, circle, split or camera only",
    "other": "Yes",
    "gofullyYes": true,
    "otherYes": true
  },
  {
    "feature": "Free plan length",
    "gofully": "No limit set",
    "other": "5 minutes per video",
    "gofullyYes": true,
    "otherYes": false
  },
  {
    "feature": "Free plan video count",
    "gofully": "No limit set",
    "other": "25 videos per person",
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
    "other": "Loom's cloud",
    "gofullyYes": true,
    "otherYes": false
  },
  {
    "feature": "Auto zoom on clicks",
    "gofully": "Yes, follows the cursor",
    "other": "Not offered",
    "gofullyYes": true,
    "otherYes": false
  },
  {
    "feature": "Text, logo and blur overlays",
    "gofully": "Yes",
    "other": "Limited",
    "gofullyYes": true,
    "otherYes": false
  },
  {
    "feature": "Download an MP4",
    "gofully": "Yes, 720p to original size",
    "other": "Yes, depends on plan",
    "gofullyYes": true,
    "otherYes": true
  },
  {
    "feature": "Share link, comments, viewer analytics",
    "gofully": "No: you share the file",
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
    "other": "Free Starter; Business about $15/user/month billed yearly",
    "gofullyYes": true,
    "otherYes": false
  }
];

const BETTER_FIT: string[] = [
  "You want a share link the moment you stop recording, with comments, reactions and view counts.",
  "Your team keeps a shared video library and manages seats in one workspace.",
  "You need transcripts and AI summaries on every video (Loom's Business + AI plan)."
];

function Check({ yes }: { yes: boolean }) {
  return yes ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="gf-yes" strokeLinecap="round" strokeLinejoin="round" aria-label="Yes"><path d="M20 6 9 17l-5-5" /></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="gf-no" strokeLinecap="round" strokeLinejoin="round" aria-label="No"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
  );
}

export default function LoomAlternativePage() {
  return (
    <div className="gf-industry min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }} />
      <SiteNav />

      <main id="main">

      <div className="gf-crumbs">
        <div>
          <Breadcrumbs items={[{ label: "Compare", href: "/alternatives" }, { label: "GoFully vs Loom" }]} />
        </div>
      </div>

      <PageHeader eyebrow="Screen recording comparison" title="GoFully vs Loom" lede={"Loom is built for sending videos as links from its cloud. GoFully is built for making the video itself, on your device: record, zoom in on your clicks, add text and blur, and export an MP4 you own. It also takes full-page screenshots."} />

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
                <th>Loom</th>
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
          Loom facts from its public pricing and plan pages, as reported in December 2026. Plans change, so check <a href={"https://www.loom.com/pricing"} target="_blank" rel="noopener noreferrer" className="underline">Loom’s pricing page</a> before you decide. Loom is a trademark of its respective owner.
        </p>
      </div>

      <div className="gf-sec">
        <div className="gf-sec-head"><h2>When Loom is the better fit</h2></div>
        <ul className="gf-list" style={{ maxWidth: 760, margin: "0 auto" }}>
          {BETTER_FIT.map((b) => (<li key={b} className="gf-p">{b}</li>))}
        </ul>
      </div>

      </main>

      <CtaBand from="alternatives-loom" title={"Record and edit on your device. Try GoFully free."} sub="No account, no watermark, no uploads. Record, edit and export on your device." />

      <SiteFooterIndustry activeHref="/alternatives" />
    </div>
  );
}
