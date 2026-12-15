import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { RelatedGuides } from "@/components/related-guides";
import { PageHeader, CtaBand } from "@/components/site/content";
import { serializeJsonLd } from "@/components/json-ld";

const URL = "https://gofully.app/guides/how-to-make-a-product-demo-video";

export const metadata: Metadata = {
  title: "How to Make a Product Demo Video with Auto Zoom",
  description: "Turn a tab recording into a polished product demo with GoFully: Auto zoom on your clicks, click ripples, shortcut captions, text, blur and your camera, exported as an MP4 on your device.",
  alternates: { canonical: URL },
  twitter: { card: "summary_large_image", images: ["/og/guide/how-to-make-a-product-demo-video"] },
  openGraph: { images: ["/og/guide/how-to-make-a-product-demo-video"], title: "How to Make a Product Demo Video with Auto Zoom — GoFully", description: "Turn a tab recording into a polished product demo with GoFully: Auto zoom on your clicks, click ripples, shortcut captions, text, blur and your camera, exported as an MP4 on your device.", url: URL, siteName: "GoFully" },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  "@id": `${URL}#article`,
  url: URL,
  headline: "How to Make a Product Demo Video with Auto Zoom",
  description: "Turn a tab recording into a polished product demo with GoFully: Auto zoom on your clicks, click ripples, shortcut captions, text, blur and your camera, exported as an MP4 on your device.",
  isPartOf: { "@id": "https://gofully.app/#website" },
  datePublished: "2026-12-01",
  dateModified: "2026-12-01",
  author: { "@type": "Organization", name: "GoFully", url: "https://gofully.app/" },
  publisher: { "@type": "Organization", name: "GoFully", url: "https://gofully.app/", logo: { "@type": "ImageObject", url: "https://gofully.app/logo.png" } },
};

export default function ProductDemoVideoGuidePage() {
  return (
    <div className="gf-industry min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }} />
      <SiteNav />

      <main id="main">

      <div className="gf-crumbs">
        <div>
          <Breadcrumbs items={[{ label: "Guides", href: "/guides" }, { label: "Make a Product Demo Video" }]} />
        </div>
      </div>

      <PageHeader eyebrow="New in v1.3" title="How to Make a Product Demo Video with Auto Zoom" lede="A good demo zooms in where the action is, so viewers never squint at a full screen. GoFully notes where you clicked while you record a tab, then turns those clicks into smooth zooms you can tweak, all in the browser and without uploading anything." meta={["By GoFully Engineering", "December 2026", "6 min read"]} />

      <div className="gf-article-wrap">
        <div>
          <article className="gf-article">
            <div className="gf-callout">
              <h2>New in GoFully v1.3</h2>
              <p>Auto zoom, click ripples and shortcut captions need a tab recording: when Chrome asks what to share, pick Chrome tab. Window and screen recordings use manual zooms.</p>
            </div>

            <figure style={{ margin: 0 }}>
              <Image src="/landing/record-5.webp" alt="The GoFully Video Studio zoomed in on a click, with the Clicks and keys controls: click ripples, cursor highlight, shortcut captions and Auto zoom" width={1280} height={840} sizes="(max-width: 900px) 100vw, 720px" style={{ width: "100%", height: "auto", borderRadius: 12 }} />
            </figure>

            <section className="space-y-4">
              <h2>Record the demo</h2>
              <div className="space-y-3 pt-2">
                <div className="gf-step">
                  <h3 className="gf-h3">Plan three moments</h3>
                  <p className="gf-small">Decide the two or three clicks that matter. Short demos (under two minutes) get watched to the end.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Record a tab</h3>
                  <p className="gf-small">In the popup, choose Video, then Record screen or Screen + camera. When Chrome asks, share the tab you'll demo in.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Click with purpose</h3>
                  <p className="gf-small">Move the pointer to what you're about to click and pause for a beat. Auto zoom follows the pointer, so steady moves read best.</p>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2>Edit in the Video Studio</h2>
              <div className="space-y-3 pt-2">
                <div className="gf-step">
                  <h3 className="gf-h3">Auto zoom</h3>
                  <p className="gf-small">In Clicks and keys, press Auto zoom on clicks. Clicks close together share one zoom, aimed at their middle, and each zoom follows your cursor. Press it again to redo them; zooms you placed yourself are kept.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Tune a zoom</h3>
                  <p className="gf-small">Click a zoom on the timeline to set how far it pushes in and where it aims, or drag its edges to change when.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Clicks and keys</h3>
                  <p className="gf-small">Turn on Click ripples, a Cursor highlight and Keyboard shortcuts on screen, so viewers see what you clicked and pressed.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Cut the waiting</h3>
                  <p className="gf-small">Press S to split, then delete the slow parts or speed them up to 2× or 4×. Turn on Fade between clips in Cuts to smooth the jumps.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Add text and blur</h3>
                  <p className="gf-small">Press T for a text callout, add your logo from Add → Image, and drop a blur box over anything private. Drag them on the video to place them.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Place your camera</h3>
                  <p className="gf-small">With Screen + camera, pick a bubble, a circle or split, and use Add → Camera layout for a full-camera intro.</p>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2>Export</h2>
              <div className="space-y-3 pt-2">
                <div className="gf-tcard">
                  <h3 className="gf-h3">Choose the format</h3>
                  <p className="gf-small">MP4 for sharing anywhere, WebM for the web. 1080p at 60 fps looks smooth; 720p keeps files small. The dialog shows the size before you export.</p>
                </div>
                <div className="gf-tcard">
                  <h3 className="gf-h3">Name it</h3>
                  <p className="gf-small">Type the file name you want; the recording takes that name too.</p>
                </div>
                <div className="gf-tcard">
                  <h3 className="gf-h3">Fast, on your device</h3>
                  <p className="gf-small">GoFully renders the video on your computer, usually several times faster than it is long. Nothing is uploaded.</p>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2>Good to know</h2>
              <div className="space-y-3 pt-2">
                <div className="gf-tcard">
                  <h3 className="gf-h3">What's tracked</h3>
                  <p className="gf-small">Only in the recorded tab: clicks, the pointer path and shortcuts with ⌘, Ctrl or Alt or named keys like Enter. Typed characters are never recorded, and nothing in password fields.</p>
                </div>
                <div className="gf-tcard">
                  <h3 className="gf-h3">Make it your look</h3>
                  <p className="gf-small">Pick a background (or your own image), padding, corners and shadow, then tick Use this look for new recordings.</p>
                </div>
                <div className="gf-tcard">
                  <h3 className="gf-h3">New here?</h3>
                  <p className="gf-small">The first time you open the Video Studio, a short tour shows every part. Replay it any time with How it works.</p>
                </div>
              </div>
            </section>

            <section className="gf-sep">
              <h2>Next steps</h2>
              <div className="gf-btn-row">
                <Link href="/guides/how-to-record-your-screen-in-chrome" className="gf-btn-p">Record your screen in Chrome →</Link>
                <Link href="/guides/how-to-draw-on-a-live-website" className="gf-btn-s">Draw on a live website →</Link>
              </div>
            </section>
          </article>
        </div>
      </div>

      <RelatedGuides currentSlug="how-to-make-a-product-demo-video" />

      </main>

      <CtaBand from="guides-how-to-make-a-product-demo-video" title="Record, edit and export. Free and on your device." sub="No account, no watermark, no uploads." />

      <SiteFooterIndustry activeHref="/guides" />
    </div>
  );
}
