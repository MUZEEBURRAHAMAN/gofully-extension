import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { RelatedGuides } from "@/components/related-guides";
import { PageHeader, CtaBand } from "@/components/site/content";
import { serializeJsonLd } from "@/components/json-ld";

const URL = "https://gofully.app/guides/how-to-record-your-screen-in-chrome";

export const metadata: Metadata = {
  title: "How to Record Your Screen in Chrome",
  description: "Record a tab, a window or your whole screen in Chrome with GoFully, add your camera and microphone, then edit and export an MP4. Free, no watermark, no account, nothing uploaded.",
  alternates: { canonical: URL },
  twitter: { card: "summary_large_image", images: ["/og/guide/how-to-record-your-screen-in-chrome"] },
  openGraph: { images: ["/og/guide/how-to-record-your-screen-in-chrome"], title: "How to Record Your Screen in Chrome (With Your Camera and Sound) — GoFully", description: "Record a tab, a window or your whole screen in Chrome with GoFully, add your camera and microphone, then edit and export an MP4. Free, no watermark, no account, nothing uploaded.", url: URL, siteName: "GoFully" },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  "@id": `${URL}#article`,
  url: URL,
  headline: "How to Record Your Screen in Chrome (With Your Camera and Sound)",
  description: "Record a tab, a window or your whole screen in Chrome with GoFully, add your camera and microphone, then edit and export an MP4. Free, no watermark, no account, nothing uploaded.",
  isPartOf: { "@id": "https://gofully.app/#website" },
  datePublished: "2026-12-01",
  dateModified: "2026-12-01",
  author: { "@type": "Organization", name: "GoFully", url: "https://gofully.app/" },
  publisher: { "@type": "Organization", name: "GoFully", url: "https://gofully.app/", logo: { "@type": "ImageObject", url: "https://gofully.app/logo.png" } },
};

export default function RecordYourScreenGuidePage() {
  return (
    <div className="gf-industry min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }} />
      <SiteNav />

      <main id="main">

      <div className="gf-crumbs">
        <div>
          <Breadcrumbs items={[{ label: "Guides", href: "/guides" }, { label: "Record Your Screen in Chrome" }]} />
        </div>
      </div>

      <PageHeader eyebrow="New in v1.3" title="How to Record Your Screen in Chrome (With Your Camera and Sound)" lede="Chrome can share your screen, but it can't save it. GoFully adds a recorder that saves a tab, a window or your whole screen, with your camera and microphone, and keeps everything on your device until you export it." meta={["By GoFully Engineering", "December 2026", "5 min read"]} />

      <div className="gf-article-wrap">
        <div>
          <article className="gf-article">
            <div className="gf-callout">
              <h2>New in GoFully v1.3</h2>
              <p>Open the GoFully popup and switch to Video. No new permissions: your browser asks what to share, and asks for camera and microphone access, each time you record.</p>
            </div>

            <figure style={{ margin: 0 }}>
              <Image src="/landing/record-2.webp" alt="The GoFully New recording window: Screen, Screen + camera or Camera, microphone, mic cleanup, sound and countdown" width={1280} height={840} sizes="(max-width: 900px) 100vw, 720px" style={{ width: "100%", height: "auto", borderRadius: 12 }} />
            </figure>

            <section className="space-y-4">
              <h2>Pick what to record</h2>
              <div className="space-y-3 pt-2">
                <div className="gf-tcard">
                  <h3 className="gf-h3">Record screen</h3>
                  <p className="gf-small">A tab, a window or your whole screen. Pick a tab to get click tracking and Auto zoom in the Video Studio.</p>
                </div>
                <div className="gf-tcard">
                  <h3 className="gf-h3">Screen + camera</h3>
                  <p className="gf-small">Your screen and your camera as two separate tracks, so you can place yourself later: a bubble, a circle, side by side or full screen.</p>
                </div>
                <div className="gf-tcard">
                  <h3 className="gf-h3">Camera only</h3>
                  <p className="gf-small">Just you, talking. Good for a quick update or an intro.</p>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2>Step by step</h2>
              <div className="space-y-3 pt-2">
                <div className="gf-step">
                  <h3 className="gf-h3">Open the Video tab</h3>
                  <p className="gf-small">Click the GoFully icon and switch from Image to Video. Choose Record screen, Screen + camera or Camera only.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Set up your sound</h3>
                  <p className="gf-small">A small window opens in the middle of your browser. Pick your microphone; Noise suppression and Echo cancellation are on by default. Leave Tab and system audio on to include the sound from the page.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Start</h3>
                  <p className="gf-small">Choose a countdown (3 seconds by default) and press Start recording. Chrome asks what to share: pick the tab, window or screen.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Record</h3>
                  <p className="gf-small">The window shrinks to slim controls at the bottom of your screen: Pause, Restart, Discard and Stop and edit. A floating control window keeps Pause and Stop in reach while you work in other tabs.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Stop and edit</h3>
                  <p className="gf-small">Press Stop and edit, or Chrome's own Stop sharing bar. The recording opens in the Video Studio.</p>
                </div>
                <div className="gf-step">
                  <h3 className="gf-h3">Export</h3>
                  <p className="gf-small">Click Export, name the file, choose MP4 or WebM, the resolution and frame rate, and press Export. The file is made on your device and saved to Downloads.</p>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2>While you record a tab</h2>
              <div className="space-y-3 pt-2">
                <div className="gf-tcard">
                  <h3 className="gf-h3">Draw on page</h3>
                  <p className="gf-small">Opens GoFully's drawing tools on the recorded tab: pen, highlighter, arrows and notes, so you can point at things as you talk.</p>
                </div>
                <div className="gf-tcard">
                  <h3 className="gf-h3">Blur on page</h3>
                  <p className="gf-small">Covers emails, card numbers, phone numbers and API keys on the live page, plus anything you click, before they appear in the video.</p>
                </div>
                <div className="gf-tcard">
                  <h3 className="gf-h3">Clicks and shortcuts</h3>
                  <p className="gf-small">GoFully notes your clicks and shortcuts in that tab for Auto zoom and captions. Typed characters are never recorded, and nothing at all in password fields.</p>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2>Good to know</h2>
              <div className="space-y-3 pt-2">
                <div className="gf-tcard">
                  <h3 className="gf-h3">No watermark, no time limit</h3>
                  <p className="gf-small">GoFully adds no watermark and sets no limit on length. A recording is limited only by the free space on your device.</p>
                </div>
                <div className="gf-tcard">
                  <h3 className="gf-h3">A crash doesn't lose the take</h3>
                  <p className="gf-small">Each second is saved on your device as you record. If the browser crashes or the window closes, GoFully offers to recover the recording next time.</p>
                </div>
                <div className="gf-tcard">
                  <h3 className="gf-h3">Nothing is uploaded</h3>
                  <p className="gf-small">Recordings stay in the extension's storage on your device. Delete one in My recordings to remove it.</p>
                </div>
              </div>
            </section>

            <section className="gf-sep">
              <h2>Next steps</h2>
              <div className="gf-btn-row">
                <Link href="/guides/how-to-make-a-product-demo-video" className="gf-btn-p">Make a product demo with Auto zoom →</Link>
                <Link href="/guides/how-to-blur-sensitive-info-in-screenshots" className="gf-btn-s">Blur sensitive info →</Link>
              </div>
            </section>
          </article>
        </div>
      </div>

      <RelatedGuides currentSlug="how-to-record-your-screen-in-chrome" />

      </main>

      <CtaBand from="guides-how-to-record-your-screen-in-chrome" title="Record, edit and export. Free and on your device." sub="No account, no watermark, no uploads." />

      <SiteFooterIndustry activeHref="/guides" />
    </div>
  );
}
