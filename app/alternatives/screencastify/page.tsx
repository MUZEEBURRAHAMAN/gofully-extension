import type { Metadata } from "next";
import { serializeJsonLd } from "@/components/json-ld";
import { ComparePage } from "@/components/compare/compare-page";

const URL = "https://gofully.app/alternatives/screencastify";

export const metadata: Metadata = {
  title: "GoFully vs Screencastify (2026)",
  description: "Looking for a Screencastify alternative? GoFully records screen and camera with no watermark or video limit, edits with zooms and blur, and exports MP4.",
  alternates: { canonical: URL },
  openGraph: { images: ["/og-image.png"], title: "GoFully vs Screencastify — Free Screen Recorder Alternative (2026) — GoFully", description: "Looking for a Screencastify alternative? GoFully records screen and camera with no watermark or video limit, edits with zooms and blur, and exports MP4.", url: URL, siteName: "GoFully" },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": `${URL}#article`,
  url: URL,
  headline: "GoFully vs Screencastify — Free Screen Recorder Alternative (2026)",
  description: "Looking for a Screencastify alternative? GoFully records screen and camera with no watermark or video limit, edits with zooms and blur, and exports MP4.",
  isPartOf: { "@id": "https://gofully.app/#website" },
  datePublished: "2026-12-01",
  dateModified: "2026-12-26",
  author: { "@type": "Organization", name: "GoFully", url: "https://gofully.app/" },
  publisher: { "@type": "Organization", name: "GoFully", url: "https://gofully.app/", logo: { "@type": "ImageObject", url: "https://gofully.app/logo.png" } },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }} />
      <ComparePage slug="screencastify" />
    </>
  );
}
