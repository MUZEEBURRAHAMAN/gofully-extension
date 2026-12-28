import type { Metadata } from "next";
import { serializeJsonLd } from "@/components/json-ld";
import { ComparePage } from "@/components/compare/compare-page";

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
  dateModified: "2026-12-26",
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

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }} />
      <ComparePage slug="gofullpage" />
    </>
  );
}
