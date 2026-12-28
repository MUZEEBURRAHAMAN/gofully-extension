import type { Metadata } from "next";
import { serializeJsonLd } from "@/components/json-ld";
import { ComparePage } from "@/components/compare/compare-page";

const URL = "https://gofully.app/alternatives/loom";

export const metadata: Metadata = {
  title: "GoFully vs Loom: Free Recorder (2026)",
  description: "Looking for a Loom alternative? GoFully records screen and camera, edits with auto zoom, text and blur, and exports MP4 on your device. No 5-minute limit.",
  alternates: { canonical: URL },
  openGraph: { images: ["/og-image.png"], title: "GoFully vs Loom — Free Screen Recorder Alternative (2026) — GoFully", description: "Looking for a Loom alternative? GoFully records screen and camera, edits with auto zoom, text and blur, and exports MP4 on your device. No 5-minute limit.", url: URL, siteName: "GoFully" },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": `${URL}#article`,
  url: URL,
  headline: "GoFully vs Loom — Free Screen Recorder Alternative (2026)",
  description: "Looking for a Loom alternative? GoFully records screen and camera, edits with auto zoom, text and blur, and exports MP4 on your device. No 5-minute limit.",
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
      <ComparePage slug="loom" />
    </>
  );
}
