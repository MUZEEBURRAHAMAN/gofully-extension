import Image from "next/image";
import { Icon } from "@/components/site/icon";
import type { IconName } from "@/ui/ds/icons";
import m from "./mocks.module.css";

/* The product, redrawn in HTML at its real size, so every label is sharp on any screen.
   Labels, modes and shortcuts are copied from the extension's popup and Video Studio (1.3). Decorative:
   each scene carries one text alternative on its wrapper and hides the drawing from screen readers. */

type Mode = { icon: IconName; title: string; sub: string; keys?: string[] };

function Keys({ keys }: { keys: string[] }) {
  return <span className={m.keys}>{keys.map((k) => <kbd key={k}>{k}</kbd>)}</span>;
}

function PopupHead() {
  return (
    <div className={m.popHead}>
      <span className={m.brand}><Image src="/brand/gofully-symbol.png" alt="" width={22} height={22} />GoFully</span>
      <span className={m.headIcons}>
        <Icon name="star" size={16} /><Icon name="guide" size={16} /><Icon name="history" size={16} /><Icon name="help" size={16} /><Icon name="settings" size={16} />
      </span>
    </div>
  );
}

function Segmented({ on }: { on: "image" | "video" }) {
  return (
    <div className={m.seg}>
      <span className={on === "image" ? m.segOn : ""}><Icon name="image" size={15} />Image</span>
      <span className={on === "video" ? m.segOn : ""}><Icon name="video" size={15} />Video</span>
    </div>
  );
}

function PopFoot({ right }: { right?: React.ReactNode }) {
  return (
    <div className={m.popFoot}>
      <span><i className={m.dot} />Runs on your device</span>
      {right ?? <span className={m.ver}>v1.3.1</span>}
    </div>
  );
}

const MODES: Mode[] = [
  { icon: "visible", title: "Visible area", sub: "What you see now", keys: ["⌘", "⇧", "V"] },
  { icon: "region", title: "Selected area", sub: "Drag a box", keys: ["⌘", "⇧", "A"] },
  { icon: "scrolling", title: "Scrolling area", sub: "A panel that scrolls" },
  { icon: "element", title: "Element", sub: "Click any part" },
  { icon: "draw", title: "Draw on page", sub: "Mark up the live site", keys: ["⌘", "⇧", "H"] },
  { icon: "text-ocr", title: "Capture text", sub: "Copy words from pixels" },
  { icon: "auto-redact", title: "Redact page", sub: "Hide private text" },
  { icon: "ruler", title: "Measure", sub: "Sizes, gaps and colors" },
];

export function PopupImage({ className = "", delay = "Off" }: { className?: string; delay?: string }) {
  return (
    <div className={`${m.popup} ${className}`}>
      <PopupHead />
      <div className={m.popBody}>
        <Segmented on="image" />
        <div className={`${m.mode} ${m.modeHero}`}>
          <span className={m.modeIco}><Icon name="full-page" size={18} /></span>
          <span className={m.modeText}><b>Full page</b><small>Top to bottom, one image</small></span>
          <Keys keys={["⌘", "⇧", "F"]} />
        </div>
        <div className={m.moreRow}><p className={m.popLabel}>More ways to capture</p><span><Icon name="timer" size={13} />Delay<span className={m.select}>{delay}<Icon name="chevron-down" size={13} /></span></span></div>
        <div className={m.modeGrid}>
          {MODES.map((x) => (
            <div key={x.title} className={m.mode}>
              <span className={m.modeTop}><span className={m.modeIco}><Icon name={x.icon} size={16} /></span>{x.keys && <Keys keys={x.keys} />}</span>
              <span className={m.modeText}><b>{x.title}</b><small>{x.sub}</small></span>
            </div>
          ))}
        </div>
      </div>
      <PopFoot />
    </div>
  );
}

export function PopupVideo({ className = "" }: { className?: string }) {
  return (
    <div className={`${m.popup} ${className}`}>
      <PopupHead />
      <div className={m.popBody}>
        <Segmented on="video" />
        <div className={`${m.mode} ${m.modeHero}`}>
          <span className={m.modeIco}><Icon name="screen" size={18} /></span>
          <span className={m.modeText}><b>Record screen</b><small>A tab, a window or your whole screen</small></span>
          <i className={m.recDot} />
        </div>
        <div className={m.modeGrid2}>
          <div className={m.mode}><span className={m.modeIco}><Icon name="screen-camera" size={16} /></span><span className={m.modeText}><b>Screen + camera</b><small>You in a bubble</small></span></div>
          <div className={m.mode}><span className={`${m.modeIco} ${m.icoLilac}`}><Icon name="webcam" size={16} /></span><span className={m.modeText}><b>Camera only</b><small>Just you, talking</small></span></div>
        </div>
        <div className={m.opts}>
          <span className={m.check}><i><Icon name="check" size={12} /></i>Microphone</span>
          <span className={m.check}><i><Icon name="check" size={12} /></i>Tab and system audio</span>
          <span className={m.optRow}>Countdown<span className={m.select}>3 s<Icon name="chevron-down" size={14} /></span></span>
        </div>
      </div>
      <PopFoot right={<span className={m.footLink}>My recordings</span>} />
    </div>
  );
}

/** A browser window with a tab and an address bar; children are the page. */
export function Browser({ host, path, children, className = "" }: { host: string; path: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`${m.browser} ${className}`}>
      <div className={m.chrome}>
        <span className={m.lights}><i /><i /><i /></span>
        <span className={m.btab}><i className={m.fav} />{host}</span>
      </div>
      <div className={m.urlRow}>
        <span className={m.navBtns}><Icon name="chevron-left" size={16} /><Icon name="chevron-right" size={16} /><Icon name="refresh" size={15} /></span>
        <span className={m.url}><Icon name="lock" size={13} />{host}<span className={m.urlPath}>{path}</span></span>
        <span className={m.extIco}><Image src="/brand/gofully-symbol.png" alt="" width={20} height={20} /></span>
      </div>
      <div className={m.page}>{children}</div>
    </div>
  );
}

/** A travel article with a night-sky photo, drawn in CSS. */
export function ArticlePage() {
  return (
    <div className={m.article}>
      <div className={m.siteNav}><b>Northwind Journal</b><span>Destinations</span><span>Guides</span><span>Stories</span></div>
      <div className={m.sky} />
      <p className={m.kicker}>Travel · Iceland</p>
      <p className={m.artTitle}>Chasing the northern lights from the ring road</p>
      <span className={m.line} /><span className={m.line} /><span className={`${m.line} ${m.lineShort}`} />
    </div>
  );
}

/** A billing page: the details on it, covered (redact) or plain. */
export function BillingPage({ covered = true, boxed = false }: { covered?: boolean; boxed?: boolean }) {
  const rows: Array<[string, string]> = [["Email", "maya.okafor@example.com"], ["Phone", "+1 415 555 0134"], ["Card", "4242 4242 4242 4242"], ["API key", "sk_live_51Hc9…Qe2"]];
  return (
    <div className={m.billing}>
      <p className={m.billTitle}>Billing</p>
      <div className={m.billGrid}>
        <div className={m.billCard}>
          <p className={m.cardH}>Account</p>
          {rows.map(([k, v]) => (
            <span key={k} className={m.kv}><span>{k}</span><b className={boxed ? m.boxed : covered ? m.blurred : ""}>{v}</b></span>
          ))}
        </div>
        <div className={m.billCard}>
          <p className={m.cardH}>Total 2026</p>
          <p className={m.total}>$84,210</p>
          <div className={m.bars}>{[38, 52, 46, 64, 58, 86].map((h, i) => <i key={i} style={{ height: `${h}%` }} className={i === 5 ? m.barOn : ""} />)}</div>
        </div>
      </div>
      <div className={`${m.billCard} ${m.invoices}`}>
        <p className={m.cardH}>Invoices</p>
        {[["Dec 1, 2026", "$9,200"], ["Nov 1, 2026", "$7,400"], ["Oct 1, 2026", "$8,800"]].map(([d, a]) => (
          <span key={d} className={m.kv}><span>{d}</span><span className={m.paid}>Paid</span><b>{a}</b></span>
        ))}
      </div>
    </div>
  );
}

export function RedactBadge() {
  return (
    <div className={m.badge}>
      <span className={`${m.modeIco} ${m.icoGreen}`}><Icon name="auto-redact" size={16} /></span>
      <span className={m.modeText}><b>Auto-redact</b><small>4 private details covered</small></span>
    </div>
  );
}

/** Two cards on a live page, with Measure's size, gap and color read-outs. */
/** `bare` is the page before Measure is on. */
export function MeasurePage({ bare = false }: { bare?: boolean }) {
  const card = (name: string, price: string, pick = false, on = pick && !bare) => (
    <div className={`${m.mCard} ${on ? m.mCardOn : ""}`}>
      {on && <span className={m.mPad} />}
      <span className={`${m.mThumb} ${on ? m.mThumbOn : ""}`} />
      <b>{name}</b><span className={m.mPrice}>{price}</span><span className={m.line} /><span className={`${m.line} ${m.lineShort}`} />
      {on && <span className={m.mSize}>320 × 236</span>}
    </div>
  );
  return (
    <div className={m.measureWrap}>
      <p className={m.mHead}>Pick a plan</p>
      <div className={m.measure}>
        {card("Starter", "$0")}
        <div className={m.mGap} style={bare ? { visibility: "hidden" } : undefined}><i /><span>24</span><i /></div>
        {card("Team", "$12", true)}
        <div className={m.mGap} style={{ visibility: "hidden" }}><i /><span>24</span><i /></div>
        {card("Business", "$29")}
      </div>
      {!bare && <div className={m.swatch}><i /><span><b>#014073</b><small>Padding 24 · Radius 16</small></span></div>}
    </div>
  );
}

/** Draw on page: a circle, an arrow and a note over the article, with the toolbar. */
export function DrawLayer() {
  const tools: IconName[] = ["draw", "highlighter", "annotate-arrow", "text", "square", "eraser"];
  return (
    <>
      <svg className={m.ink} viewBox="0 0 600 340" aria-hidden="true" preserveAspectRatio="none">
        <path d="M60 176c40-30 230-40 320-18 52 13 40 44-24 50-104 10-266 4-294-16-18-13 0-26 34-32" />
        <path d="M478 104c-22 22-48 40-80 56m0 0 10-26m-10 26 28-2" />
      </svg>
      <div className={m.note}>Make the title shorter?</div>
      <div className={m.toolbar}>
        {tools.map((t, i) => <span key={t} className={i === 0 ? m.toolOn : ""}><Icon name={t} size={17} /></span>)}
        <span className={m.colors}><i /><i /><i /></span>
      </div>
    </>
  );
}

/** The Video Studio: a preview with a zoom on a click, and the timeline under it. */
export function StudioMock({ compact = false, fill = false }: { compact?: boolean; fill?: boolean }) {
  return (
    <div className={`${m.studio} ${compact ? m.studioCompact : ""} ${fill ? m.studioFill : ""}`}>
      <div className={m.stTop}>
        <span className={m.brand}><Image src="/brand/gofully-symbol.png" alt="" width={20} height={20} />Video Studio</span>
        <span className={m.stTools}>
          <span><Icon name="scissors" size={15} /><em>Trim</em></span><span><Icon name="speed" size={15} /><em>Speed</em></span><span className={m.stToolOn}><Icon name="zoom-in" size={15} /><em>Zoom</em></span><span><Icon name="text" size={15} /><em>Text</em></span><span><Icon name="blur" size={15} /><em>Blur</em></span>
        </span>
        <span className={m.export}>Export MP4</span>
      </div>
      <div className={m.stStage}>
        <div className={m.stFrame}>
          <div className={m.stZoom}>
            <span className={m.stBtn}>Create invoice
            <span className={m.ring} />
            <svg className={m.cursor} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 7.5-6.2 1.6L10 18.5z" /></svg></span>
          </div>
          <span className={m.callout}>Click Create invoice</span>
          <span className={m.cam}>MO</span>
        </div>
      </div>
      <div className={m.timeline}>
        <div className={m.ruler}>{["0:00", "0:05", "0:10", "0:15", "0:20"].map((t) => <span key={t}>{t}</span>)}</div>
        <div className={m.track}><span className={m.clip} style={{ left: "0%", width: "62%" }} /><span className={m.clip} style={{ left: "63%", width: "37%" }} /></div>
        <div className={m.track}><span className={`${m.seg2} ${m.zoomSeg}`} style={{ left: "18%", width: "20%" }}>Zoom 2×</span><span className={`${m.seg2} ${m.zoomSeg}`} style={{ left: "66%", width: "16%" }}>Zoom</span></div>
        {!compact && <div className={m.track}><span className={`${m.seg2} ${m.textSeg}`} style={{ left: "22%", width: "26%" }}>Text</span><span className={`${m.seg2} ${m.blurSeg}`} style={{ left: "70%", width: "14%" }}>Blur</span></div>}
        <span className={m.playhead} style={{ left: "31%" }} />
      </div>
    </div>
  );
}

/* ---------- More of the product, for the feature, use-case, guide and release pages ---------- */

/** The card that counts screens while a full page is captured. */
export function FullPageProgress() {
  return (
    <div className={m.progress}>
      <span className={`${m.modeIco}`}><Icon name="full-page" size={16} /></span>
      <span className={m.modeText}><b>Capturing page…</b><small>Screen 5 of 8</small></span>
      <span className={m.bar}><i style={{ width: "62%" }} /></span>
    </div>
  );
}

/** Element picker: one card outlined, its size shown, arrow keys to move up or down. */
export function ElementPick() {
  return (
    <>
      <div className={m.pickBox}><span className={m.pickTag}>article.card · 312 × 236</span></div>
      <div className={m.hint}><kbd>↑</kbd><kbd>↓</kbd> parent or child · Click to capture</div>
    </>
  );
}

/** A countdown on the page while a menu is held open. */
export function Countdown() {
  return (
    <>
      <div className={m.menu}>
        <b>Export</b>
        {["PDF", "CSV", "Share link"].map((x, i) => <span key={x} className={i === 0 ? m.menuOn : ""}>{x}</span>)}
      </div>
      <div className={m.count}><b>3</b><small>Capturing in</small></div>
    </>
  );
}

/** The New recording window. */
export function RecorderWindow() {
  return (
    <div className={`${m.popup} ${m.recorder}`}>
      <div className={m.popHead}><span className={m.brand}><Image src="/brand/gofully-symbol.png" alt="" width={22} height={22} />New recording</span><span className={m.headIcons}><Icon name="close" size={16} /></span></div>
      <div className={m.popBody}>
        <div className={m.seg3}>
          <span className={m.segOn}><Icon name="screen" size={15} />Screen</span>
          <span><Icon name="screen-camera" size={15} />Screen + camera</span>
          <span><Icon name="webcam" size={15} />Camera</span>
        </div>
        <div className={m.opts}>
          <span className={m.optRow}><span className={m.optL}><Icon name="mic" size={15} />Microphone</span><span className={m.select}>Built-in<Icon name="chevron-down" size={14} /></span></span>
          <span className={m.optRow}><span className={m.optL}><Icon name="sparkles" size={15} />Mic cleanup</span><i className={m.toggle} /></span>
          <span className={m.optRow}><span className={m.optL}><Icon name="speed" size={15} />Tab and system audio</span><i className={m.toggle} /></span>
          <span className={m.optRow}><span className={m.optL}><Icon name="timer" size={15} />Countdown</span><span className={m.select}>3 s<Icon name="chevron-down" size={14} /></span></span>
        </div>
        <span className={m.startBtn}><i className={m.recDot} />Start recording</span>
      </div>
    </div>
  );
}

/** The Video Studio's export dialog. */
export function ExportDialog() {
  return (
    <div className={`${m.popup} ${m.dialog}`}>
      <div className={m.popHead}><b className={m.dlgTitle}>Export your video</b><span className={m.headIcons}><Icon name="close" size={16} /></span></div>
      <div className={m.dlgBody}>
        <div className={m.dlgPreview}><span className={m.stBtn}>Create invoice</span></div>
        <div className={m.dlgFields}>
          <label>File name<span className={m.input}>invoice-walkthrough</span></label>
          <label>Format<span className={m.seg}><span className={m.segOn}>MP4</span><span>WebM</span></span></label>
          <label>Resolution<span className={m.select}>1080p<Icon name="chevron-down" size={14} /></span></label>
          <label>Frame rate<span className={m.select}>30 fps<Icon name="chevron-down" size={14} /></span></label>
          <span className={m.dlgSize}>About 18 MB · 0:42</span>
        </div>
      </div>
      <div className={m.dlgFoot}><span className={m.ghost}>Cancel</span><span className={m.export}>Export</span></div>
    </div>
  );
}

/** The Clicks and keys panel of the Video Studio. */
export function ClicksPanel() {
  const rows: Array<[string, boolean]> = [["Auto zoom on clicks", true], ["Follow the cursor", true], ["Click ripples", true], ["Cursor highlight", false], ["Keyboard shortcuts on screen", true]];
  return (
    <div className={`${m.popup} ${m.side}`}>
      <div className={m.popHead}><b className={m.dlgTitle}>Clicks and keys</b></div>
      <div className={m.opts} style={{ border: 0, borderRadius: 0 }}>
        {rows.map(([t, on]) => <span key={t} className={m.optRow}>{t}<i className={`${m.toggle} ${on ? "" : m.toggleOff}`} /></span>)}
      </div>
    </div>
  );
}

/** The Redact page bar. */
export function RedactBar() {
  return (
    <div className={m.rbar}>
      <span className={`${m.modeIco} ${m.icoGreen}`}><Icon name="auto-redact" size={16} /></span>
      <span className={m.modeText}><b>Redact page</b><small>4 hidden · click anything to hide it</small></span>
      <span className={m.ghost}>Visible</span><span className={m.ghost}>Full page</span><span className={m.ghost}>Show all</span><span className={m.export}>Done</span>
    </div>
  );
}

/** Text read from part of a page, with the panel to copy it. */
export function OcrLayer() {
  return (
    <>
      <div className={m.ocrBox} />
      <div className={`${m.popup} ${m.ocrPanel}`}>
        <div className={m.popHead}><b className={m.dlgTitle}>Text captured</b><span className={m.export}>Copy text</span></div>
        <p className={m.ocrText}>Chasing the northern lights from the ring road. The best nights come after a clear, cold day, well away from town lights.</p>
        <div className={m.popFoot}><span><i className={m.dot} />Read on your device</span><span className={m.ver}>English</span></div>
      </div>
    </>
  );
}

/** The capture stack in the corner of the page. */
export function CaptureStack() {
  return (
    <div className={m.stack}>
      {[0, 1].map((n) => <div key={n} className={m.stackBack} style={{ transform: `translate(${-(2 - n) * 6}px, ${-(2 - n) * 8}px)` }} />)}
      <div className={m.stackCard}>
        <div className={m.stackThumb}><div className={m.sky} /></div>
        <div className={m.stackActs}>
          {(["copy", "download", "edit", "pin"] as IconName[]).map((x) => <span key={x}><Icon name={x} size={16} /></span>)}
        </div>
      </div>
    </div>
  );
}

/** A capture on a gradient, saved as a Beautify preset. */
export function BeautifyMock() {
  return (
    <div className={m.beautify}>
      <div className={m.bCanvas}>
        <Browser host="northwind.example" path="/night-skies" className={m.bShot}><ArticlePage /></Browser>
      </div>
      <div className={`${m.popup} ${m.side}`}>
        <div className={m.popHead}><b className={m.dlgTitle}>Beautify</b></div>
        <div className={m.opts} style={{ border: 0, borderRadius: 0 }}>
          <span className={m.optRow}>Background<span className={m.swatches}><i /><i /><i /></span></span>
          <span className={m.optRow}>Padding<span className={m.select}>64</span></span>
          <span className={m.optRow}>Shadow<i className={m.toggle} /></span>
          <span className={m.optRow}>Preset<span className={m.select}>Launch post<Icon name="chevron-down" size={14} /></span></span>
        </div>
      </div>
    </div>
  );
}

/** Selected area: a box dragged over the page, with its size. */
export function RegionSelect() {
  return (
    <>
      <div className={m.shade} />
      <div className={m.regionBox}><span className={m.pickTag}>640 × 300</span><i /><i /><i /><i /></div>
      <div className={m.hint}>Drag to select an area · Enter to capture · Esc to cancel</div>
    </>
  );
}

/** The editor with a capture open, before and after Auto-redact. */
export function RedactEditor({ done, note }: { done: boolean; note?: string }) {
  return (
    <div className={m.redit}>
      <div className={m.reditBar}>
        <span className={m.brand}><Image src="/brand/gofully-symbol.png" alt="" width={22} height={22} />Editor</span>
        <span className={m.ghost}><Icon name="auto-redact" size={15} />Auto-redact private details</span>
      </div>
      <div className={m.reditPage}><BillingPage covered={false} boxed={done} /></div>
      {note && <span className={m.reditNote}>{note}</span>}
    </div>
  );
}
