import type { Metadata } from "next";
import { serializeJsonLd } from "@/components/json-ld";
import { ComparePage } from "@/components/compare/compare-page";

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
      <ComparePage slug="fireshot" />
    </>
  );
}
