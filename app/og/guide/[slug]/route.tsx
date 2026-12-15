import { ImageResponse } from "next/og";
import { ALL_GUIDES } from "@/components/related-guides";

// One social preview image per guide, drawn at build time. OG images cannot read CSS variables,
// so the brand navy is written out once here (it is --gf-brand in the light theme).
const BRAND = "#014073";

export function generateStaticParams() {
  return ALL_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const guide = ALL_GUIDES.find((g) => g.slug === slug);
  if (!guide) return new Response("Not found", { status: 404 });

  const size = guide.title.length > 80 ? 54 : guide.title.length > 55 ? 62 : 72;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: BRAND,
          color: "#ffffff",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 700 }}>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.16)",
              fontSize: 26,
              fontWeight: 600,
            }}
          >
            {guide.tag}
          </div>
          <div style={{ display: "flex", opacity: 0.8, fontSize: 26, fontWeight: 400 }}>{guide.readTime}</div>
        </div>
        <div style={{ display: "flex", fontSize: size, fontWeight: 800, lineHeight: 1.12, letterSpacing: -1 }}>
          {guide.title}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 30 }}>
          <div style={{ display: "flex", fontWeight: 700 }}>GoFully Guides</div>
          <div style={{ display: "flex", opacity: 0.8, fontSize: 26 }}>gofully.app</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
  );
}
