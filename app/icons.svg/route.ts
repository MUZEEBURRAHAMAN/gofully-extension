import { spriteSvg } from "@/components/site/icon-sprite";

// The icon sheet that <Icon> points at. Built once at build time; the ?v= in its URL changes with the icons.
export const dynamic = "force-static";

export function GET() {
  return new Response(spriteSvg(), {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
