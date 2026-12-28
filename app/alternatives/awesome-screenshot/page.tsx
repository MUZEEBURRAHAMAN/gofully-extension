import type { Metadata } from "next";
import { serializeJsonLd } from "@/components/json-ld";
import { ComparePage } from "@/components/compare/compare-page";

export const metadata: Metadata = {
  title: "GoFully vs Awesome Screenshot (2026)",
  description:
    "Looking for an Awesome Screenshot alternative? GoFully is free: full page captures, on-device OCR, redaction and PDF export, with no account or paywall.",
  alternates: { canonical: "https://gofully.app/alternatives/awesome-screenshot" },
  openGraph: { images: ["/og-image.png"],
    title: "GoFully vs Awesome Screenshot — Best Free Alternative (2026)",
    description:
      "A feature-by-feature look at GoFully vs Awesome Screenshot. Free on-device OCR, zero cloud lock-in.",
    url: "https://gofully.app/alternatives/awesome-screenshot",
    siteName: "GoFully",
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": "https://gofully.app/alternatives/awesome-screenshot#article",
  url: "https://gofully.app/alternatives/awesome-screenshot",
  headline: "GoFully vs Awesome Screenshot — Best Free Alternative",
  description:
    "A feature-by-feature comparison of GoFully vs Awesome Screenshot. Free on-device OCR, zero cloud lock-in.",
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
      <ComparePage slug="awesome-screenshot" />
    </>
  );
}
