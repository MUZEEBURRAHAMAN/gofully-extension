import Image from "next/image";
import Link from "next/link";
import { Atmos } from "@/components/site/atmos";
import { Illustration } from "@/components/site/illustration";
import { AddToChrome } from "@/components/site/chrome-button";
import { DuoIcon, Icon } from "@/components/site/icon";
import { Reveal } from "@/components/site/reveal";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";
import type { IconName } from "@/ui/ds/icons";
import { CountUp } from "./count-up";
import { Compare } from "./compare";
import { DEMOS } from "./demo-data";
import { UseCases } from "./use-cases";
import s from "./landing.module.css";

// Copy: docs/landing-copy.md. Every claim there is traced to the extension code.

type Band = {
  label: string; icon: IconName; tone: "sky" | "peach" | "lilac" | "green"; tint: string; badge?: string;
  title: string; body: string; points: string[]; link: [string, string]; img: string; alt: string;
};

/** Every feature as a band: text on one side, a real screenshot on the other, alternating. */
const GROUPS: Array<{ id: string; eyebrow: string; title: string; lead: string; bands: Band[] }> = [
  {
    id: "record", eyebrow: "Screen recording · New in 1.3", title: "Record it, then make it look produced",
    lead: "Record a walkthrough, edit it in the Video Studio and export an MP4. No account, no watermark, nothing uploaded.",
    bands: [
      { label: "Record", icon: "video", tone: "sky", tint: s.tintSky, badge: "New", title: "Record your screen, your camera or both", body: "Pick a tab, a window or the whole screen, add your camera and microphone, and press Start. Noise suppression and echo cancellation clean up your voice, and every second is saved on your device as you go, so a crash doesn’t lose the take.", points: ["Screen, Screen + camera or Camera only", "Tab and system sound, a countdown, Pause and Restart", "Recovers a recording after a crash or a closed window"], link: ["How to record your screen", "/guides/how-to-record-your-screen-in-chrome"], img: "/landing/record-2.webp", alt: "The New recording window over a web page: Screen, Screen + camera or Camera, microphone, mic cleanup, sound and countdown" },
      { label: "Video Studio", icon: "scissors", tone: "lilac", tint: s.tintLilac, badge: "New", title: "Edit it into a demo worth sharing", body: "Trim and split, speed up the slow parts, zoom in where it matters and add text, your logo or a blur box over anything private. Put your camera in a bubble, a circle or side by side, on a background of your own.", points: ["Zooms, text, images and blur on their own timeline lanes", "Sound on its own lane, with on and off switches for sound and picture", "Fades between clips, saved styles and a look for every new recording"], link: ["Make a product demo", "/guides/how-to-make-a-product-demo-video"], img: "/landing/record-3.webp", alt: "The GoFully Video Studio: a recording zoomed in on a click with a text callout, and the clip, sound, zoom and text lanes below" },
      { label: "Clicks and zoom", icon: "mouse", tone: "green", tint: s.tintGreen, badge: "New", title: "Zooms that follow your clicks", body: "Record a browser tab and GoFully notes where you clicked and which shortcuts you pressed. One click on Auto zoom adds zooms that follow your cursor, with click ripples and shortcut captions like ⌘K.", points: ["Auto zoom, click ripples, a cursor highlight and shortcut captions", "Draw on or blur the page while you record", "Typed characters are never recorded, and nothing in password fields"], link: ["How auto zoom works", "/guides/how-to-make-a-product-demo-video"], img: "/landing/record-5.webp", alt: "A recording zoomed in on the spot that was clicked, next to the Clicks and keys controls: click ripples, cursor highlight, shortcut captions and Auto zoom" },
      { label: "Export", icon: "download", tone: "peach", tint: s.tintPeach, badge: "New", title: "An MP4 in seconds, not minutes", body: "Name the file, pick MP4 or WebM, 720p, 1080p or the original size, and 30 or 60 fps. GoFully makes the file on your device, usually several times faster than the recording is long.", points: ["A preview and a size estimate before you export", "No watermark, no length limit, no upload", "The file and the recording take the name you choose"], link: ["See everything in 1.3", "/roadmap#v1-3-0"], img: "/landing/record-4.webp", alt: "The Export dialog: a preview, the file name, format, resolution, frame rate and sound, with a size estimate" },
    ],
  },
  {
    id: "screenshots", eyebrow: "Screenshots", title: "Capture anything on the page",
    lead: "A whole page, one element or just the words. Hide what shouldn’t be seen, measure, mark up and share.",
    bands: [
      { label: "Capture", icon: "full-page", tone: "sky", tint: s.tintSky, title: "The whole page, in one image", body: "Click once. GoFully scrolls the page, waits for lazy images, keeps sticky headers from repeating and joins everything into a single screenshot.", points: ["Full page, visible area, a region, one element or a panel that scrolls", "Keyboard shortcuts for the ones you use most", "Save as PNG, JPG, WebP or a multi-page PDF"], link: ["Try it on this page", "/guides/how-to-take-full-page-screenshot-chrome"], img: "/landing/full-page-3.webp", alt: "GoFully scrolling a long article while a progress card counts the screens" },
      { label: "Privacy", icon: "shield", tone: "peach", tint: s.tintPeach, title: "Hide what shouldn’t be seen, before you capture", body: "Redact page covers emails, card numbers, phone numbers, ID numbers and API keys on the live page, at any length, and anything you click. In the editor, blur, pixelate or black out the rest, or let Auto-redact find it.", points: ["Covers text as it loads, so long pages stay covered", "Done puts the page back exactly as it was", "Everything runs on your device. Nothing is uploaded"], link: ["How auto-redact works", "/guides/how-to-auto-redact-sensitive-info"], img: "/landing/redact-page-2.webp", alt: "A billing page with the email, phone, card number and API key covered, and the Redact page bar listing them" },
      { label: "Inspect", icon: "ruler", tone: "green", tint: s.tintGreen, title: "Measure spacing, sizes and colors on any page", body: "Hover any element to see what it is, its size, padding, margin and text style. Click one and hover another for the gap between them, or drag a ruler anywhere. Pick any color on screen and it’s copied as hex.", points: ["CSS pixels, the same numbers as the code", "Shift-drag to measure every element in an area, with a 4 or 8 px grid check", "Click any pixel on screen to copy its color as hex"], link: ["What’s new in Measure", "/roadmap#v1-3-0"], img: "/landing/measure-3.webp", alt: "Two cards measured on a live page: their sizes, padding, and the 20 px gap between them" },
      { label: "Text", icon: "text-ocr", tone: "lilac", tint: s.tintLilac, title: "Copy text out of any image", body: "Drag over a chart, a scanned page, a locked PDF or a paused video. GoFully reads it and hands you text you can paste anywhere.", points: ["English, Spanish, French, German, Portuguese and Chinese", "Works offline, no cloud OCR", "Copy as plain text or JSON"], link: ["See supported languages", "/guides/how-to-extract-text-in-multiple-languages-ocr"], img: "/landing/text-3.webp", alt: "GoFully reading a selected line of text on the device" },
      { label: "After the capture", icon: "copy", tone: "sky", tint: s.tintSky, title: "Every capture stays one click away", body: "Quick captures stack up in the corner of the page. Copy, save, edit or pin any of them, drag one onto your desktop or into a folder, or tell GoFully to copy, save or open the editor automatically.", points: ["Each card works on its own capture", "QR codes in a capture are listed, with a safe Open button for web links", "The stack tucks away when you’re not using it"], link: ["See the release notes", "/roadmap#v1-1-3"], img: "/landing/stack-1.webp", alt: "A capture card showing a QR code link it found, with an earlier capture folded below" },
      { label: "Share", icon: "beautify", tone: "green", tint: s.tintGreen, title: "From raw screenshot to post in a minute", body: "Add a background, padding, rounded corners and a soft shadow. Frame it in a browser window, tilt it in 3D and save the look as a preset.", points: ["Gradients, wallpapers or a solid colour", "macOS, Windows or browser frames", "Presets for social posts and slides"], link: ["Make one now", "/guides/how-to-beautify-screenshots"], img: "/landing/beautify-3.webp", alt: "A screenshot in a window frame on a gradient background" },
    ],
  },
];

const TOOLS: Array<{ icon: IconName; tone: "sky" | "blue" | "green" | "peach" | "lilac"; title: string; body: string; tag?: string }> = [
  { icon: "record", tone: "peach", title: "Start bar", body: "Record from a small window that turns into Pause and Stop, out of the way of what you record.", tag: "New" },
  { icon: "shield", tone: "green", title: "Crash-safe recording", body: "Every second is saved on your device as you record. After a crash, GoFully offers to recover the take.", tag: "New" },
  { icon: "keyboard", tone: "blue", title: "Shortcut captions", body: "Shortcuts you press in the recorded tab show as captions like ⌘K, so viewers can follow along.", tag: "New" },
  { icon: "timer", tone: "blue", title: "Delayed capture", body: "Wait 3, 5 or 10 seconds, open the menu or hover the tooltip, and GoFully captures it." },
  { icon: "qr-code", tone: "lilac", title: "QR codes and barcodes", body: "Codes in a capture are read on your device. Web links get an Open button; everything else can be copied." },
  { icon: "draw", tone: "green", title: "Draw on page", body: "Mark up a live website with a pen, highlighter, arrows and notes, then capture or record it with your marks." },
  { icon: "element", tone: "blue", title: "Capture one element", body: "Hover a card, table or chat message and click. GoFully crops to its edges." },
  { icon: "scrolling", tone: "blue", title: "Scrolling panels", body: "Capture a chat, code block or table that scrolls inside its own box." },
  { icon: "guide", tone: "peach", title: "Step-by-step guides", body: "Collect up to 30 captures, write a line under each, export one PDF or Markdown file." },
  { icon: "pin", tone: "sky", title: "Pin to screen", body: "Float a capture over any page as a reference and fade it to see through." },
  { icon: "search", tone: "lilac", title: "Search your history", body: "Find a past capture by the words inside it, the page title or the address." },
  { icon: "settings", tone: "sky", title: "Your after-capture action", body: "Show the card, copy, save as PNG or PDF, open the editor or pin it. Pick one in Settings." },
];

const FAQ: Array<[string, string]> = [
  ["Is GoFully really free?", "Yes. Every capture mode, screen recording, the Video Studio, the editor, OCR, auto-redact, Beautify, guides and PDF export are free. There’s no paid plan and no watermark."],
  ["Can GoFully record my screen?", "Yes. Record a tab, a window or the whole screen, with your camera and microphone if you want. Then trim it, add zooms, text and blur in the Video Studio and export an MP4 or WebM."],
  ["Is there a time limit on recordings?", "GoFully sets no limit and adds no watermark. A recording is limited only by the free space on your device."],
  ["Do you see or store my screenshots or recordings?", "No. GoFully runs entirely in your browser. Recordings are kept in the extension’s storage on your device, and it has no account system and no server that receives images or videos."],
  ["Will it capture long pages and pages with sticky headers?", "Yes. GoFully scrolls the page for you, waits for images that load as you scroll and keeps sticky headers and fixed bars from repeating in the result."],
  ["Which browsers does it work in?", "Chrome and browsers built on it, such as Edge, Brave, Arc and Opera. Install it from the Chrome Web Store."],
  ["Can I edit a screenshot after I take it?", "Yes. Add arrows, shapes, text, numbered steps, highlights and blur, crop it, or style it with Beautify. Then copy it or save PNG, JPG, WebP or PDF."],
  ["Can I hide private details before I capture?", "Yes. Redact page covers emails, card numbers, phone numbers, ID numbers and API keys on the live page, plus anything you click, then you capture as usual. Done puts the page back."],
];

export function HomePage() {
  return (
    <div className={s.page}>
      <div className={s.announce}>
        <div className={s.announceIn}>
          <span className={`${s.tag} ${s.tagSky}`}>New in 1.3</span>
          <span>Record your screen, edit it in the Video Studio and export an MP4, free and on your device.</span>
          <Link href="/roadmap#v1-3-0">See what’s new →</Link>
        </div>
      </div>
      <SiteNav />

      <main>
        {/* Hero (Figma option A: In your browser) */}
        <section className={s.hero} aria-labelledby="hero-title">
          <div className={s.heroGlow} aria-hidden="true" />
          <div className={s.heroGrain} aria-hidden="true" />
          <div className={s.wrap}>
            <div className={`${s.eyebrow} ${s.rise}`}>
              <span className={`${s.tag} ${s.tagGreen}`}>Free</span>
              Screenshots and screen recording for Chrome
            </div>
            <h1 id="hero-title" className={s.h1}>
              <span className={s.rise} style={{ ["--d" as string]: "80ms" }}>The screenshot and screen recording studio</span>{" "}
              <span className={s.rise} style={{ ["--d" as string]: "180ms" }}>that stays on your device.</span>
            </h1>
            <p className={`${s.sub} ${s.rise}`} style={{ ["--d" as string]: "280ms" }}>
              Capture a whole page or record a walkthrough. Hide private details, add zooms and text, and share an image or an MP4. Everything runs on your computer, with no account and no watermark.
            </p>
            <div className={`${s.ctas} ${s.rise}`} style={{ ["--d" as string]: "380ms" }}>
              <AddToChrome size="lg" from="home-hero" />
              <Link href="/demo" className="gf-btn-s" style={{ height: 52, padding: "0 22px", fontSize: 16 }}>See it in action</Link>
            </div>
            <div className={`${s.trust} ${s.rise}`} style={{ ["--d" as string]: "460ms" }}>
              <span><Icon name="star" size={16} />4.9 on the Chrome Web Store</span>
              <span><Icon name="lock" size={16} />No sign-up</span>
              <span><Icon name="shield" size={16} />Nothing leaves your device</span>
            </div>
          </div>
          <div className={`${s.heroShot} ${s.heroShotIn}`}>
            <Image
              src="/landing/hero-mockup.webp"
              alt="GoFully open in Chrome on a long article: the capture popup, an editor with an arrow and numbered steps, and a result card"
              width={1340}
              height={646}
              sizes="(max-width: 1200px) 100vw, 1180px"
              quality={90}
              priority
            />
          </div>
        </section>

        {/* Proof */}
        <section className={s.sectionTight} aria-label="GoFully at a glance" style={{ paddingTop: 24 }}>
          <div className={s.wrap}>
            <p className={s.works}>Works in Chrome, Edge, Brave, Arc and Opera</p>
            <div className={s.stats}>
              <div className={s.stat}><b><CountUp to={9} /></b><span>ways to capture</span></div>
              <div className={s.stat}><b><CountUp to={3} /></b><span>ways to record</span></div>
              <div className={s.stat}><b>0</b><span>uploads</span></div>
              <div className={s.stat}><b>0</b><span>watermarks</span></div>
            </div>
          </div>
        </section>

        {/* Problem */}
        <section className={`${s.section} ${s.alt} ${s.center}`} aria-labelledby="problem-title">
          <div className={s.wrap}>
            <Reveal>
              <h2 id="problem-title" className={s.h2}>Screenshots and screen recordings shouldn’t take five apps.</h2>
              <p className={s.lead}>You capture three times and stitch the pieces, open another app to blur an email, record in a tool that uploads everything, then edit it somewhere else. GoFully does the whole job in your browser.</p>
            </Reveal>
            <div className={s.pairs}>
              {([
                ["Five crops", "One clean image", "full-page", "sky"],
                ["Upload the video to edit it", "Record and edit on your device", "video", "lilac"],
                ["Hope nobody spots the email", "Covered before you share", "shield", "green"],
              ] as const).map(([before, after, ic, tone], i) => (
                <Reveal key={after} delay={i * 80} className={s.pair}>
                  <DuoIcon name={ic} size={20} tone={tone} />
                  <span className={s.before}><Icon name="close" size={16} />{before}</span>
                  <span className={s.after}><span className="ok"><Icon name="check" size={18} /></span>{after}</span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive demo teaser: the full player lives on /demo */}
        <section id="features" className={`${s.section} ${s.center}`} aria-labelledby="demo-title" style={{ background: "radial-gradient(60% 50% at 80% 40%, color-mix(in srgb, var(--gf-sky) 18%, transparent), transparent 70%)" }}>
          <div className={s.wrap}>
            <Reveal>
              <h2 id="demo-title" className={s.h2}>See every feature in action</h2>
              <p className={s.lead}>Eleven short demos play the real extension on a real page. Pick one to start.</p>
            </Reveal>
            <Reveal delay={80} className={s.teaser}>
              <Link href="/demo" className={s.teaserShot} aria-label="Open the interactive demo">
                <Image src="/landing/record-3.webp" alt="The GoFully Video Studio, one of the interactive demos" width={1280} height={840} sizes="(max-width: 900px) 100vw, 720px" quality={90} />
                <span className={s.teaserPlay}><Icon name="play" size={22} />Interact with GoFully</span>
              </Link>
              <div>
                <ul className={s.teaserList}>
                  {DEMOS.slice(0, 6).map((d) => (
                    <li key={d.id}>
                      <Link href={`/demo?feature=${d.id}`} className={s.teaserItem}>
                        <DuoIcon name={d.icon} size={18} tone="blue" />
                        <span className={s.teaserText}><strong>{d.title}{d.badge && <em className={s.playerBadge}>{d.badge}</em>}</strong><span>{d.blurb}</span></span>
                        <span className={s.teaserArrow}><Icon name="chevron-right" size={16} /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/demo" className={`${s.link} ${s.teaserAll}`}>All {DEMOS.length} demos <Icon name="chevron-right" size={16} /></Link>
              </div>
            </Reveal>
          </div>
        </section>

        {GROUPS.map((g) => (
          <div key={g.id} id={g.id} className={s.bandGroup}>
            <section className={`${s.sectionTight} ${s.center}`} aria-labelledby={`${g.id}-title`}>
              <div className={s.wrap}>
                <Reveal className={s.groupHead}>
                  <span className={`${s.tag} ${s.tagSky}`}>{g.eyebrow}</span>
                  <h2 id={`${g.id}-title`} className={s.h2}>{g.title}</h2>
                  <p className={s.lead}>{g.lead}</p>
                </Reveal>
              </div>
            </section>
            {g.bands.map((b, i) => (
              <section key={b.label} className={`${s.section} ${i % 2 === 0 ? s.alt : ""}`} aria-label={b.title}>
                <div className={s.wrap}>
                  <div className={`${s.band} ${i % 2 ? s.bandFlip : ""}`}>
                    <Reveal className={s.bandText}>
                      <span className={s.bandLabel}><DuoIcon name={b.icon} size={16} tone={b.tone} />{b.label}{b.badge && <span className={`${s.tag} ${s.tagSky}`}>{b.badge}</span>}</span>
                      <h3>{b.title}</h3>
                      <p>{b.body}</p>
                      <ul className={s.checks}>
                        {b.points.map((p) => (<li key={p}><Icon name="check" size={18} /><span>{p}</span></li>))}
                      </ul>
                      <Link href={b.link[1]} className={s.link}>{b.link[0]} <Icon name="chevron-right" size={16} /></Link>
                    </Reveal>
                    <Reveal delay={120} className={`${s.bandShot} ${b.tint}`}>
                      <Image src={b.img} alt={b.alt} width={960} height={630} sizes="(max-width: 900px) 100vw, 560px" quality={90} />
                    </Reveal>
                  </div>
                </div>
              </section>
            ))}
          </div>
        ))}

        {/* More tools */}
        <section className={`${s.section} ${s.center}`} aria-labelledby="tools-title">
          <div className={s.wrap}>
            <Reveal>
              <h2 id="tools-title" className={s.h2}>Everything after the capture or the recording, in the same window</h2>
              <p className={s.lead}>No second app. No upload. No sign-in.</p>
            </Reveal>
            <div className={s.grid3}>
              {TOOLS.map((t, i) => (
                <Reveal key={t.title} delay={(i % 3) * 80} className={`${s.tool} gf-lift`}>
                  <div className={s.toolTop}><DuoIcon name={t.icon} size={20} tone={t.tone} />{t.tag && <span className={s.tag}>{t.tag}</span>}</div>
                  <h3>{t.title}</h3>
                  <p>{t.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <Compare />

        {/* Use cases */}
        <section id="use-cases" className={`${s.section} ${s.alt} ${s.center}`} aria-labelledby="cases-title">
          <div className={s.wrap}>
            <Reveal>
              <h2 id="cases-title" className={s.h2}>Built for people who send screenshots all day</h2>
            </Reveal>
            <UseCases />
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className={`${s.section} ${s.privacy}`} aria-labelledby="privacy-title">
          <div className={s.wrap}>
            <div className={s.privacyGrid}>
              <Reveal className={s.privacyText}>
                <span className={`${s.tag} ${s.tagSky}`}>Private by design</span>
                <h2 id="privacy-title" className={s.h2}>Your screenshots and recordings never leave your computer</h2>
                <p>GoFully has no server to send them to. Capture, recording, editing, OCR and redaction all run inside your browser.</p>
                <Link href="/privacy" className={s.link}>Read the privacy policy <Icon name="chevron-right" size={16} /></Link>
              </Reveal>
              <div className={s.facts}>
                {([
                  ["lock", "No account", "Install and use it. There’s nothing to sign up for."],
                  ["offline", "No uploads", "Images and videos stay in your browser until you save, copy or export them."],
                  ["history", "You stay in control", "History keeps your last 50 captures, and My recordings keeps your videos, on this device. Delete any of them in one click."],
                ] as const).map(([ic, t, d], i) => (
                  <Reveal key={t} delay={i * 90} className={s.fact}>
                    <span className={s.factIcon}><Icon name={ic} size={20} /></span>
                    <div><h3>{t}</h3><p>{d}</p></div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className={`${s.section} ${s.center}`} aria-labelledby="how-title">
          <div className={s.wrap}>
            <Reveal><h2 id="how-title" className={s.h2}>Two clicks to your first capture or recording</h2></Reveal>
            <div className={s.steps}>
              {([
                ["1", "Add GoFully to Chrome", "Free, no sign-up.", "welcome"],
                ["2", "Click the icon", "Full page for a screenshot (⌘⇧F, Ctrl+Shift+F on Windows), or Video to record.", "capture"],
                ["3", "Edit, then share", "Mark up the image or edit the video, then copy, save or export it.", "beautify"],
              ] as const).map(([n, t, d, img], i) => (
                <Reveal key={n} delay={i * 100} className={s.step}>
                  <div className={s.stepArt}><Illustration name={img} /></div>
                  <span className={s.stepNum}>{n}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </Reveal>
              ))}
            </div>
            <div className={s.stepsCta}><AddToChrome size="lg" from="home-steps" /></div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className={s.faqSection} aria-labelledby="faq-title">
          <div className={s.faqPanel}>
            <div className={s.faqGrid}>
              <div className={s.faqIntro}>
                <Reveal>
                  <span className={s.faqEyebrow}>FAQ</span>
                  <h2 id="faq-title" className={s.h2}>Questions, answered.</h2>
                  <p className={s.faqLede}>Short answers to what people ask before installing.</p>
                </Reveal>
                <Reveal className={s.faqCard} delay={80}>
                  <div className={s.faqArt}><Illustration name="help" /></div>
                  <div className={s.faqCardFoot}>
                    <div>
                      <strong>Still curious?</strong>
                      <span>Ask us anything about GoFully.</span>
                    </div>
                    <Link href="/support" className="gf-btn-s"><Icon name="mail" size={16} />Write to us</Link>
                  </div>
                </Reveal>
              </div>
              <Reveal className={s.faqList} delay={120}>
                {FAQ.map(([q, a], i) => (
                  <details key={q} open={i === 0}>
                    <summary>
                      <span>{q}</span>
                      <span className={s.faqToggle} aria-hidden="true" />
                    </summary>
                    <p>{a}</p>
                  </details>
                ))}
                <Link href="/faq" className={s.faqMore}>See all questions <Icon name="chevron-right" size={16} /></Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Final CTA: full-bleed band, same as every page's closing band */}
        <section className="gf-band-wrap" aria-labelledby="final-title">
          <Atmos />
          <div className="gf-band">
            <h2 id="final-title">Take a better screenshot, or record a better demo, in the next ten seconds</h2>
            <p>Free, private, no account, no watermark. Add it to Chrome and click the icon.</p>
            <AddToChrome size="lg" tone="light" from="home-final" />
            <span className="gf-band-note"><Icon name="star" size={16} />4.9 on the Chrome Web Store</span>
          </div>
        </section>
      </main>

      <SiteFooterIndustry />
    </div>
  );
}
