import type { Metadata } from "next";
import { serializeJsonLd } from "@/components/json-ld";
import { ComparePage } from "@/components/compare/compare-page";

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
      <ComparePage slug="nimbus" />
    </>
  );
}
