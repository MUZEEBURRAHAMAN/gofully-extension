import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import { PageHeader } from "@/components/site/content";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "GoFully does not collect, track, or transmit any user data. All screenshot capture, annotation, and OCR runs 100% locally on your machine.",
  alternates: { canonical: "https://gofully-extension.vercel.app/privacy" },
  openGraph: { images: ["/og-image.png"],
    title: "Privacy Policy — GoFully Screenshot Extension",
    description: "100% private and on-device. No telemetry, no tracking, no cloud servers.",
    url: "https://gofully-extension.vercel.app/privacy",
    siteName: "GoFully",
  },
};

const PERMISSIONS = [
  {
    name: "activeTab",
    body: "Allows the extension to capture pixel data from the currently active browser tab solely when you explicitly initiate a capture action. It grants no access to other tabs or background browsing.",
  },
  {
    name: "storage (Local)",
    body: "Used exclusively with chrome.storage.local to store your non-identifying tool settings (such as default export format PNG/PDF, canvas annotation colors, and screenshot quality options) on your local hard drive. It also holds your capture history (thumbnails, page titles and addresses, plus the text OCR read from each capture if you leave Search inside screenshots on), your saved Draw on Page marks and your step-by-step guide. If you switch on Keep recent captures, the full image of your last 10 captures sits in your browser's own database. All of it stays on this device until you clear it, and none of it is sent to us or anyone else.",
  },
  {
    name: "offscreen (Manifest V3)",
    body: "Used to create an isolated background document to handle multi-megapixel canvas stitching, blur/pixelation filters, and WebAssembly OCR execution without freezing your active webpage interface.",
  },
  {
    name: "scripting",
    body: "Used when capturing full-page screenshots to automate scroll positions, suppress fixed/sticky headers and stitch the image, for the on-page tools you start, and, when you record a browser tab, to find that tab and note clicks and shortcuts there for the Video Studio (never typed characters).",
  },
];

function SectionNum({ n }: { n: string }) {
  return (
    <span className="gf-heading-font font-semibold" style={{ color: "var(--gf-color-accent)" }}>
      {n}
    </span>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li>{children}</li>
  );
}

export default function PrivacyPage() {
  return (
    <div className="gf-industry min-h-screen">
      <SiteNav />

      <main id="main">

      {/* Breadcrumbs */}
      <div className="gf-crumbs">
        <div>
          <Breadcrumbs items={[{ label: "Privacy Policy" }]} />
        </div>
      </div>

      <PageHeader
        eyebrow="Legal & compliance"
        title="Privacy Policy"
        meta={["Effective December 1, 2026", "Version 2.6", "100% on-device architecture"]}
      />

      {/* Body */}
      <div className="gf-article-wrap">
        <article className="gf-legal">
          <div style={{ padding: "40px 40px 8px" }}>
            <div className="pb-9" style={{ borderBottom: "1px solid rgba(29,31,32,.08)" }}>
              <h2 className="gf-legal-h">Executive Privacy Commitment</h2>
              <p className="gf-p mt-3">
                GoFully (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;, or &ldquo;the Extension&rdquo;) is engineered with an uncompromising privacy-first architecture.{" "}
                <strong style={{ color: "var(--gf-text)" }}>We do not collect, transmit, store, monetize, or share your screenshots, captured web content, extracted OCR text, or browsing history.</strong>{" "}
                Every computation, image stitching algorithm, optical recognition pass, and visual annotation occurs strictly within your local computer&rsquo;s browser sandbox.
              </p>
            </div>
          </div>

          <div className="flex flex-col" style={{ padding: "0 40px", gap: 40 }}>
            {/* 1 */}
            <div style={{ paddingTop: 32 }}>
              <h2 className="gf-legal-h"><SectionNum n="1." /> Zero Personal Data Collection Policy</h2>
              <p className="gf-p mt-3 mb-3">
                Unlike cloud-hosted screen recording or capture tools that upload your files to remote cloud servers, GoFully operates entirely in-memory on your client device:
              </p>
              <ul className="gf-list">
                <Bullet><strong style={{ color: "var(--gf-text)" }}>Zero Image Uploads:</strong> Screenshots (full-page, visible area, or selected region) are generated and rendered directly into local HTML5 Canvas elements in your device&rsquo;s memory.</Bullet>
                <Bullet><strong style={{ color: "var(--gf-text)" }}>Zero Recording Uploads:</strong> Screen, camera and microphone recordings are made by your browser and saved only on your device. Nothing is streamed or uploaded (see section 3).</Bullet>
                <Bullet><strong style={{ color: "var(--gf-text)" }}>Zero Text or OCR Exfiltration:</strong> Text recognized by the embedded WebAssembly OCR engine is processed strictly on your local CPU. No extracted text strings are ever sent over the network.</Bullet>
                <Bullet><strong style={{ color: "var(--gf-text)" }}>Zero Tracking or Telemetry:</strong> We do not embed Google Analytics, Mixpanel, Segment, advertising trackers, fingerprinting scripts, or session recording SDKs in the extension.</Bullet>
                <Bullet><strong style={{ color: "var(--gf-text)" }}>Zero User Accounts:</strong> GoFully does not require account creation, logins, email addresses, passwords, or personal credentials to function.</Bullet>
              </ul>
            </div>

            {/* 2 */}
            <div>
              <h2 className="gf-legal-h"><SectionNum n="2." /> Manifest V3 Scoped Permissions &amp; Justifications</h2>
              <p className="gf-p mt-3 mb-4">
                In accordance with Google Chrome Web Store Developer Program Policies, GoFully requests only the absolute minimum permissions strictly necessary to execute its primary features:
              </p>
              <div className="flex flex-col" style={{ gap: 10 }}>
                {PERMISSIONS.map((p) => (
                  <div key={p.name} className="border" style={{ padding: "14px 16px", borderColor: "var(--gf-border)", background: "var(--gf-bg-sunken)" }}>
                    <div className="gf-heading-font font-semibold" style={{ fontSize: "12.5px", color: "var(--gf-color-accent)" }}>{p.name}</div>
                    <p className="mt-1.5" style={{ fontSize: "12.5px", lineHeight: 1.6, color: "var(--gf-text-2)" }}>{p.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3 */}
            <div>
              <h2 className="gf-legal-h"><SectionNum n="3." /> 100% Local Processing &amp; Client-Side Sandboxing</h2>
              <p className="gf-p mt-3 mb-3">
                <strong style={{ color: "var(--gf-text)" }}>GoFully is strictly an on-device utility.</strong> Screenshot data, canvas annotations, image pixels, and OCR recognized text are never uploaded, streamed, cached, or transmitted to remote servers under any circumstances. There are zero remote cloud endpoints or backend databases connected to the extension runtime.
              </p>
              <ul className="gf-list">
                <Bullet>All visual data created during your editing session (including drawings, arrows, text callouts, shapes, and redaction masks) is held strictly in transient browser RAM.</Bullet>
                <Bullet>When you close the GoFully editor tab, the temporary in-memory canvas is completely deallocated by your browser&rsquo;s garbage collector.</Bullet>
                <Bullet>Exported files (PNG, WebP, PDF) are downloaded directly to your local file system via browser Blob URLs (blob:chrome-extension://...).</Bullet>
                <Bullet>Data copied to the clipboard (such as extracted OCR text or images) is written directly using the standard browser Web Clipboard API without network calls.</Bullet>
              </ul>
              <h3 className="gf-heading-font font-semibold mt-6" style={{ fontSize: 15, color: "var(--gf-text)" }}>Screen, camera and microphone recordings</h3>
              <ul className="gf-list mt-3">
                <Bullet>GoFully records only after you press Start. Your browser asks you what to share (a tab, a window or the screen) and asks for camera and microphone access; GoFully gets nothing you don&rsquo;t allow there.</Bullet>
                <Bullet>Recordings and your edits to them are stored in the extension&rsquo;s own browser storage (IndexedDB) on your device. While a recording runs, its pieces are also saved there every second so a crash doesn&rsquo;t lose it; they are deleted when you stop or discard.</Bullet>
                <Bullet>When you record a browser tab, GoFully notes where you click, the pointer&rsquo;s path and keyboard shortcuts (such as Ctrl+K or Enter) in that tab, to draw click effects and shortcut captions in the Video Studio. Typed characters are never noted, and nothing at all is noted while you type in a password field. These notes stay with the recording on your device.</Bullet>
                <Bullet>Exported videos (MP4 or WebM) are created on your device and saved through your browser&rsquo;s downloads. Delete a recording in the Video Studio library to remove it and everything noted with it.</Bullet>
              </ul>
            </div>

            {/* 4 */}
            <div>
              <h2 className="gf-legal-h"><SectionNum n="4." /> Global Privacy Rights (GDPR, CCPA/CPRA, LGPD)</h2>
              <p className="gf-p mt-3 mb-3">
                Because GoFully does not collect, process, or store personal data on any server, we naturally satisfy the highest global privacy requirements by design:
              </p>
              <ul className="gf-list">
                <Bullet><strong style={{ color: "var(--gf-text)" }}>No Data Sales:</strong> We do not sell, rent, or trade user data under the California Consumer Privacy Act (CCPA) or California Privacy Rights Act (CPRA).</Bullet>
                <Bullet><strong style={{ color: "var(--gf-text)" }}>Right to Erasure &amp; Access:</strong> Since zero personal data resides on remote infrastructure, there is no remote user data to delete, modify, or export. Clearing your browser cache or uninstalling the extension removes all local preferences immediately.</Bullet>
                <Bullet><strong style={{ color: "var(--gf-text)" }}>Data Minimization:</strong> GoFully strictly adheres to Article 5(1)(c) of the General Data Protection Regulation (GDPR) by collecting zero unnecessary data.</Bullet>
              </ul>
            </div>

            {/* 5 */}
            <div>
              <h2 className="gf-legal-h"><SectionNum n="5." /> Third-Party Links &amp; Chrome Web Store</h2>
              <p className="gf-p mt-3">
                Our website and extension may contain links to third-party services, such as the Google Chrome Web Store. When you navigate to third-party websites, their respective privacy policies and terms of service govern your interactions.
              </p>
            </div>

            {/* 6 */}
            <div>
              <h2 className="gf-legal-h"><SectionNum n="6." /> Children&rsquo;s Online Privacy Protection (COPPA)</h2>
              <p className="gf-p mt-3">
                GoFully is not directed to children under 13 years of age, and we do not knowingly collect personal information from children. Because the extension operates entirely without remote data collection, no child data is ever harvested or stored.
              </p>
            </div>

            {/* 7 */}
            <div>
              <h2 className="gf-legal-h"><SectionNum n="7." /> Amendments &amp; Notifications</h2>
              <p className="gf-p mt-3">
                We may update this Privacy Policy from time to time to reflect extension updates or evolving regulatory requirements. Any modifications will be posted directly to this page with an updated &ldquo;Effective Date&rdquo; at the top.
              </p>
            </div>

            {/* 8 */}
            <div className="pt-2" style={{ paddingBottom: 40, borderTop: "1px solid rgba(29,31,32,.08)", paddingTop: 32 }}>
              <h2 className="gf-legal-h"><SectionNum n="8." /> Developer &amp; Privacy Contact</h2>
              <p className="gf-p mt-3 mb-5">
                For any questions, privacy inquiries, developer verifications, or technical support regarding GoFully, please contact the primary developer directly:
              </p>

              <div className="border flex flex-col" style={{ borderColor: "var(--gf-border)", background: "var(--gf-bg-sunken)", padding: "20px 22px", gap: 12 }}>
                <div className="flex flex-col sm:flex-row sm:items-center" style={{ gap: 6 }}>
                  <span className="gf-heading-font font-semibold">Developer / Publisher</span>
                  <span className="gf-heading-font font-semibold" style={{ fontSize: 13 }}>Muzeebur Rahaman</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center" style={{ gap: 6 }}>
                  <span className="gf-heading-font font-semibold">Direct Email</span>
                  <a href="mailto:rahamanmuzeeb1108@gmail.com" style={{ fontSize: 13, fontWeight: 600, color: "var(--gf-color-accent)" }}>
                    rahamanmuzeeb1108@gmail.com
                  </a>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center" style={{ gap: 6 }}>
                  <span className="gf-heading-font font-semibold">Support Desk</span>
                  <a href="/support" style={{ fontSize: 13, fontWeight: 600, color: "var(--gf-color-accent)" }}>
                    gofully-extension.vercel.app/support
                  </a>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center" style={{ gap: 6 }}>
                  <span className="gf-heading-font font-semibold">Response Time</span>
                  <span style={{ fontSize: 13, color: "var(--gf-text-2)" }}>Within 24&ndash;48 business hours</span>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>

      </main>

      <SiteFooterIndustry activeHref="/privacy" />
    </div>
  );
}
