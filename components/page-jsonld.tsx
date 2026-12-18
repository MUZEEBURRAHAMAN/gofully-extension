import { shotObjects } from "@/components/site/real-shot";
import { serializeJsonLd } from "@/components/json-ld";

const SITE = "https://gofully.app";

/**
 * Page-level structured data: a WebPage (or subtype) tied to the site and the GoFully app declared in the
 * root layout, plus a BreadcrumbList that matches the visible breadcrumb on the page.
 */
export function PageJsonLd({
  path,
  name,
  description,
  type = "WebPage",
  trail,
  breadcrumb = true,
  images,
}: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "CollectionPage";
  /** Parents between Home and this page, in order. */
  trail: { name: string; path: string }[];
  /** False when the page already renders <Breadcrumbs>, which emits its own list. */
  breadcrumb?: boolean;
  /** Real screenshots that show what the page describes (see components/site/real-shot.ts). */
  images?: { src: string; alt: string }[];
}) {
  const url = `${SITE}${path}`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE}/#website` },
        about: { "@id": `${SITE}/#software` },
        publisher: { "@id": `${SITE}/#organization` },
        ...(images?.length ? { primaryImageOfPage: shotObjects(images)[0], image: shotObjects(images) } : {}),
        ...(breadcrumb ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
      },
      ...(breadcrumb ? [{
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { name: "Home", path: "/" },
          ...trail,
          { name, path },
        ].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE}${c.path}` })),
      }] : []),
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
