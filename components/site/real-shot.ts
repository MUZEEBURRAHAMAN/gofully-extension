/* Pages show the product as HTML scenes (product-shot.tsx), which search engines don't index as images.
   Each scene name still matches a real screenshot in public/landing/, so structured data and the
   sitemap point search engines at that picture instead. */

const SITE = "https://gofully.app";
const ALIAS: Record<string, string> = { "feature-1": "full-page-3", "feature-2": "text-3", "feature-3": "draw-3", "feature-4": "full-page-4" };

/** Absolute URL of the real screenshot behind a scene name such as "/landing/win/record-2.webp". */
export function realShot(src: string): string {
  if (!src.startsWith("/landing/win/")) return `${SITE}${src}`;
  const stem = src.split("/").pop()!.replace(/\.\w+$/, "");
  return `${SITE}/landing/${ALIAS[stem] ?? stem}.webp`;
}

/** Schema.org ImageObjects for a page's screenshots, without repeats. */
export function shotObjects(shots: { src: string; alt: string }[]) {
  const seen = new Set<string>();
  return shots.flatMap(({ src, alt }) => {
    const url = realShot(src);
    if (seen.has(url)) return [];
    seen.add(url);
    return [{ "@type": "ImageObject", url, contentUrl: url, caption: alt }];
  });
}
