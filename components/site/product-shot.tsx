import Image from "next/image";
import {
  ArticlePage, BeautifyMock, BillingPage, Browser, CaptureStack, ClicksPanel, Countdown, DrawLayer, ElementPick, ExportDialog,
  FullPageProgress, MeasurePage, OcrLayer, PopupImage, PopupVideo, RecorderWindow, RedactBar, RedactEditor, RegionSelect, StudioMock,
} from "@/components/landing/mocks";
import p from "./product-shot.module.css";

/* The product redrawn in HTML (components/landing/mocks.tsx) in place of a screenshot. Pages keep naming the
   screenshot they show (e.g. /landing/win/record-2.webp); the file's name picks the matching scene. Each scene is
   laid out on a 1040 × 650 canvas and scaled to its box, so it stays sharp at any width. A name with no scene
   falls back to the picture itself. */

const article = (extra?: React.ReactNode) => (
  <>
    <Browser host="northwind.example" path="/night-skies" className={p.win}><ArticlePage /></Browser>
    {extra}
  </>
);
const billing = (covered: boolean, extra?: React.ReactNode) => (
  <>
    <Browser host="app.okafor.studio" path="/billing" className={p.win}><BillingPage covered={covered} /></Browser>
    {extra}
  </>
);

/* The first release's pictures on the roadmap. */
const ALIAS: Record<string, string> = { "feature-1": "full-page-3", "feature-2": "text-3", "feature-3": "draw-3", "feature-4": "full-page-4" };

function scene(name: string): React.ReactNode | null {
  const stem = ALIAS[name] ?? name;
  const family = stem.replace(/-\d+$/, "");
  /* First steps of the live demo: the popup open over the page. */
  if (["full-page-1", "full-page-2", "region-1", "element-1", "text-1", "draw-1"].includes(stem)) return article(<div className={p.popRight}><PopupImage /></div>);
  if (stem === "redact-page-1") return billing(false, <div className={p.popRight}><PopupImage /></div>);
  if (stem === "measure-1") return <><Browser host="pricing.example" path="/plans" className={p.win}><MeasurePage bare /></Browser><div className={p.popRight}><PopupImage /></div></>;
  if (stem === "delay-1") return billing(false, <div className={p.popRight}><PopupImage delay="3 s" /></div>);
  if (stem === "delay-4") return billing(false, <div className={p.bottomRight}><CaptureStack /></div>);
  /* Last steps: the capture is done. */
  if (["full-page-4", "region-4", "element-4", "beautify-1"].includes(stem)) return article(<div className={p.bottomRight}><CaptureStack /></div>);
  if (stem === "text-2") return <Browser host="northwind.example" path="/night-skies" className={p.win}><ArticlePage /><RegionSelect /></Browser>;
  if (family === "redact") {
    const n = Number(stem.slice(-1));
    return <div className={`${p.win} ${p.fill}`}><RedactEditor done={n > 2} note={n === 2 ? "Scanning this screenshot on your device…" : n > 2 ? "Redacted 4 items. Check each box." : undefined} /></div>;
  }
  if (stem === "record-1") return billing(false, <div className={p.popRight}><PopupVideo /></div>);
  if (stem === "record-2") return article(<div className={p.center}><div className={p.dim} /><RecorderWindow /></div>);
  if (stem === "record-4") return <><div className={`${p.win} ${p.fill}`}><StudioMock fill /></div><div className={p.center}><div className={p.dim} /><ExportDialog /></div></>;
  if (stem === "record-5") return <><div className={p.winLeft}><StudioMock fill /></div><div className={p.sideRight}><ClicksPanel /></div></>;
  switch (family) {
    case "full-page": return article(<div className={p.topRight}><FullPageProgress /></div>);
    case "record": return <div className={`${p.win} ${p.fill}`}><StudioMock fill /></div>;
    case "region": return <Browser host="northwind.example" path="/night-skies" className={p.win}><ArticlePage /><RegionSelect /></Browser>;
    case "element": return <Browser host="northwind.example" path="/night-skies" className={p.win}><ArticlePage /><ElementPick /></Browser>;
    case "delay": return <Browser host="app.okafor.studio" path="/billing" className={p.win}><BillingPage covered={false} /><Countdown /></Browser>;
    case "redact-page": return billing(true, <div className={p.bottomCenter}><RedactBar /></div>);
    case "draw": return <Browser host="northwind.example" path="/night-skies" className={p.win}><ArticlePage /><DrawLayer /></Browser>;
    case "measure": return <Browser host="pricing.example" path="/plans" className={p.win}><MeasurePage /></Browser>;
    case "text": return <><Browser host="northwind.example" path="/night-skies" className={p.win}><ArticlePage /><OcrLayer /></Browser></>;
    case "stack": return article(<div className={p.bottomRight}><CaptureStack /></div>);
    case "beautify": return <div className={`${p.win} ${p.fill}`}><BeautifyMock /></div>;
    default: return null;
  }
}

/** Has a drawn scene for this screenshot path. */
export const hasScene = (src: string) => scene(stemOf(src)) !== null;
const stemOf = (src: string) => src.split("/").pop()!.replace(/\.\w+$/, "");

export function ProductShot({ src, alt, className = "", tone = "sky" }: { src: string; alt: string; className?: string; tone?: "sky" | "none" }) {
  const drawn = scene(stemOf(src));
  if (!drawn) {
    return <Image src={src} alt={alt} width={1600} height={1000} sizes="(max-width: 900px) 100vw, 760px" className={className} style={{ width: "100%", height: "auto" }} />;
  }
  return (
    <div className={`${p.fit} ${tone === "sky" ? p.sky : ""} ${className}`} {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}>
      <div className={p.canvas} aria-hidden="true">{drawn}</div>
    </div>
  );
}
