// One renderer for the studio preview and the export, so what you see is what you get.
// The layout model: a background, the screen as a
// card with padding, corners and shadow, an optional camera track in one of several
// layouts, and zoom blocks that push in on part of the screen.

export type CanvasRatio = "original" | "16:9" | "9:16" | "1:1" | "4:5";
export type CameraLayout = "screen" | "camera" | "bubble" | "circle" | "split";
export type Corner = "tl" | "tr" | "bl" | "br";

export interface Zoom {
  id: string; start: number; end: number; scale: number; x: number; y: number;
  /** Follow the cursor while zoomed in (tab recordings with tracking). */
  follow?: boolean;
  /** Made by Auto zoom from your clicks; replaced when you run it again. */
  auto?: boolean;
}

/** Clicks, cursor path and shortcut keys from a tracked tab recording (see recordings-db RecEvents). */
export interface Events {
  clicks: { t: number; x: number; y: number }[];
  moves: [number, number, number][];
  keys: { t: number; label: string }[];
}
/** A camera layout for part of the recording, e.g. a full-camera intro or hiding the camera for a demo. */
export interface LayoutBlock { id: string; start: number; end: number; layout: CameraLayout }

export type OverlayAnim = "fade" | "pop" | "slide" | "none";
export type TextStyle = "light" | "dark" | "brand" | "title";
/** Something drawn on top of the video for part of it. Text and images sit on the canvas (x, y are the
 *  centre as a share of the canvas); blur boxes sit on the screen recording (x, y, w, h as shares of
 *  the recording), so they stay over what they hide when you zoom. */
export interface Overlay {
  id: string; start: number; end: number;
  kind: "text" | "image" | "blur";
  x: number; y: number; w: number; h: number;
  text?: string; style?: TextStyle; size?: number;
  /** Image overlays: a data URL. */
  src?: string; opacity?: number;
  /** Blur overlays. */
  mode?: "blur" | "pixelate"; strength?: number;
  anim?: OverlayAnim;
}

/** A kept range of the recording. `speed` plays it faster or slower (1 when absent). */
export interface Clip { start: number; end: number; speed?: number }

export interface Project {
  version: 1;
  canvas: CanvasRatio;
  background: string;
  padding: number;   // % of the canvas's short side
  corners: number;   // % of the screen card's short side
  shadow: number;    // 0 to 100
  camera: {
    enabled: boolean; layout: CameraLayout; corner: Corner; size: number; rounding: number; shape: "square" | "portrait";
    /** How much the bubble shrinks while a zoom is in effect, 0 to 60 (% of its size). */
    shrink?: number;
    /** Split layout: which side the camera sits on, how the screen fills its half, the camera's
     *  share of the width (%) and the gap between the two (% of the short side). */
    split?: { side: "left" | "right"; screen: "fit" | "fill"; width: number; spacing: number };
  };
  /** Source-time ranges kept, in playback order. */
  clips: Clip[];
  /** Zooms are anchored to source time, so they move with the footage when you cut. */
  zooms: Zoom[];
  export: { format: "mp4" | "webm"; quality: 720 | 1080 | 0; fps: 30 | 60 };
  /** Feature switches from the inspector. Absent in projects saved before they existed. */
  zoomEnabled?: boolean;
  audio?: { enabled: boolean; volume: number };
  /** Camera layout changes over time, in source time like zooms. */
  layouts?: LayoutBlock[];
  overlays?: Overlay[];
  /** What happens at each cut between clips. */
  transition?: { kind: "none" | "fade"; duration: number };
  /** A picture of your own as the background (a data URL); used when background is "image". */
  bgImage?: string;
  /** Drawn from the tracked clicks, cursor and keys. */
  cursor?: { clicks: boolean; highlight: boolean; keys: boolean };
  /** The eye switch on the clip lane: leave the footage out (background, text and images stay). */
  videoHidden?: boolean;
}

export const DEFAULT_SPLIT = { side: "right" as const, screen: "fill" as const, width: 45, spacing: 4 };

/** The look a saved style carries: everything but the edit itself. */
export type Look = Pick<Project, "canvas" | "background" | "padding" | "corners" | "shadow" | "camera"> & { bgImage?: string };

// ── Images (your own background, image overlays) ─────────────────────────────
// compose() is synchronous, so pictures are decoded ahead of time and looked up by their data URL.

const images = new Map<string, HTMLImageElement>();
/** The decoded picture for a data URL, or null while it is still loading. */
export function imageFor(src: string | undefined): HTMLImageElement | null {
  if (!src) return null;
  let img = images.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    images.set(src, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}
/** Wait until every picture the project uses is decoded (the exporters call this first). */
export async function loadImages(p: Project): Promise<void> {
  const srcs = [p.background === "image" ? p.bgImage : undefined, ...(p.overlays ?? []).map((o) => o.src)].filter(Boolean) as string[];
  await Promise.all(srcs.map(async (s) => { imageFor(s); await images.get(s)!.decode().catch(() => {}); }));
}

/** Fill in fields added after a project was saved. */
export function normalizeProject(p: Project): Project {
  p.zoomEnabled ??= true;
  p.camera.shrink ??= 30;
  p.camera.split = { ...DEFAULT_SPLIT, ...p.camera.split };
  p.audio ??= { enabled: true, volume: 100 };
  p.layouts ??= [];
  p.overlays ??= [];
  p.transition ??= { kind: "none", duration: 0.4 };
  p.cursor ??= { clicks: true, highlight: false, keys: true };
  return p;
}

export interface Background { id: string; name: string; paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; css: string }

const linear = (a: string, b: string) => (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
};

type Blob4 = [number, number, number, string];
const mesh = (base: string, blobs: Blob4[]) => (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const span = Math.max(w, h);
  for (const [x, y, r, c] of blobs) {
    const g = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * span);
    g.addColorStop(0, c);
    g.addColorStop(1, c + "00");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
};
const meshCss = (base: string, blobs: Blob4[]) =>
  blobs.map(([x, y, r, c]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, ${c} 0%, transparent ${Math.round(r * 100)}%)`).concat(base).join(", ");

const MESHES: [string, string, string, Blob4[]][] = [
  ["blue-skies", "Blue skies", "#dbeafe", [[0.1, 0.1, 0.8, "#3b82f6"], [0.9, 0.9, 0.7, "#60a5fa"], [0.85, 0.15, 0.5, "#e0f2fe"]]],
  ["aurora", "Aurora", "#0b1020", [[0.15, 0.2, 0.7, "#1667f2"], [0.85, 0.15, 0.6, "#7c3aed"], [0.5, 0.95, 0.7, "#06b6d4"]]],
  ["sunset", "Sunset", "#2b1055", [[0.1, 0.9, 0.8, "#ff6b6b"], [0.9, 0.2, 0.7, "#ffb347"], [0.5, 0.5, 0.5, "#c026d3"]]],
  ["ocean", "Ocean", "#03133a", [[0.2, 0.1, 0.8, "#0ea5e9"], [0.85, 0.85, 0.7, "#1667f2"], [0.1, 0.9, 0.5, "#14b8a6"]]],
  ["mint", "Mint", "#ecfdf5", [[0.1, 0.8, 0.7, "#6ee7b7"], [0.9, 0.1, 0.6, "#67e8f9"], [0.6, 0.6, 0.5, "#bef264"]]],
  ["midnight", "Midnight", "#0f172a", [[0.2, 0.2, 0.6, "#334155"], [0.8, 0.8, 0.7, "#1e3a8a"], [0.9, 0.1, 0.4, "#475569"]]],
];
const LINEARS: [string, string, string, string][] = [
  ["navy", "Navy", "#014073", "#6ab0ff"],
  ["indigo", "Indigo", "#667eea", "#764ba2"],
  ["peach", "Peach", "#ffecd2", "#fcb69f"],
  ["dark", "Dark", "#1a1a2e", "#16213e"],
];

export const BACKGROUNDS: Background[] = [
  ...MESHES.map(([id, name, base, blobs]) => ({ id, name, paint: mesh(base, blobs), css: meshCss(base, blobs) })),
  ...LINEARS.map(([id, name, a, b]) => ({ id, name, paint: linear(a, b), css: `linear-gradient(135deg, ${a}, ${b})` })),
  { id: "white", name: "White", paint: (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); }, css: "#ffffff" },
  { id: "black", name: "Black", paint: (c, w, h) => { c.fillStyle = "#0a0a0a"; c.fillRect(0, 0, w, h); }, css: "#0a0a0a" },
];

export function defaultProject(duration: number, hasCamera: boolean, cameraOnly: boolean): Project {
  return {
    version: 1,
    canvas: "original",
    background: "blue-skies",
    padding: 6,
    corners: 2,
    shadow: 45,
    camera: { enabled: hasCamera, layout: cameraOnly ? "camera" : hasCamera ? "bubble" : "screen", corner: "br", size: 30, rounding: 14, shape: "square", shrink: 30, split: { ...DEFAULT_SPLIT } },
    clips: [{ start: 0, end: duration }],
    zooms: [],
    export: { format: "mp4", quality: 1080, fps: 60 },
    zoomEnabled: true,
    audio: { enabled: true, volume: 100 },
  };
}

const RATIOS: Record<Exclude<CanvasRatio, "original">, number> = { "16:9": 16 / 9, "9:16": 9 / 16, "1:1": 1, "4:5": 4 / 5 };

/** Output canvas size. `short` is the short side in pixels (the export quality). */
export function canvasSize(p: Project, srcW: number, srcH: number, short: number): { w: number; h: number } {
  const aspect = p.canvas === "original" ? (srcW && srcH ? srcW / srcH : 16 / 9) : RATIOS[p.canvas];
  const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  return aspect >= 1 ? { w: even(short * aspect), h: even(short) } : { w: even(short), h: even(short / aspect) };
}

type R = { x: number; y: number; w: number; h: number };

function fit(box: R, aspect: number): R {
  let w = box.w, h = w / aspect;
  if (h > box.h) { h = box.h; w = h * aspect; }
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}

function roundRect(ctx: CanvasRenderingContext2D, r: R, rad: number): void {
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, Math.max(0, Math.min(rad, r.w / 2, r.h / 2)));
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const RAMP = 0.45;

/** The zoom in effect at source time t: eases in and out over RAMP seconds at each end. */
export function zoomAt(p: Project, t: number, ev?: Events | null): { s: number; x: number; y: number } {
  if (p.zoomEnabled === false) return { s: 1, x: 0.5, y: 0.5 };
  for (const z of p.zooms) {
    if (t < z.start || t > z.end) continue;
    const len = z.end - z.start, ramp = Math.min(RAMP, len / 2);
    const k = t - z.start < ramp ? ease((t - z.start) / ramp) : z.end - t < ramp ? ease((z.end - t) / ramp) : 1;
    let { x, y } = z;
    if (z.follow && ev?.moves.length) {
      // Glide towards where the cursor has been over the last half second, not where it is this
      // instant, so the camera moves like a hand rather than a laser pointer.
      const c = smoothCursor(ev, t);
      if (c) { x = z.x + (c.x - z.x) * k; y = z.y + (c.y - z.y) * k; }
    }
    return { s: 1 + (z.scale - 1) * k, x, y };
  }
  return { s: 1, x: 0.5, y: 0.5 };
}

/** The cursor position at time t, interpolated between samples; null before the first one. */
export function cursorAt(ev: Events, t: number): { x: number; y: number } | null {
  const m = ev.moves;
  if (!m.length || t < m[0][0]) return null;
  let lo = 0, hi = m.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (m[mid][0] <= t) lo = mid; else hi = mid - 1; }
  const a = m[lo], b = m[lo + 1];
  if (!b || b[0] === a[0]) return { x: a[1], y: a[2] };
  const k = Math.min(1, (t - a[0]) / (b[0] - a[0]));
  return { x: a[1] + (b[1] - a[1]) * k, y: a[2] + (b[2] - a[2]) * k };
}

function smoothCursor(ev: Events, t: number): { x: number; y: number } | null {
  let x = 0, y = 0, wsum = 0;
  for (let i = 0; i <= 8; i++) {
    const c = cursorAt(ev, t - i * 0.07);
    if (!c) continue;
    const w = 1 - i / 10;
    x += c.x * w; y += c.y * w; wsum += w;
  }
  return wsum ? { x: x / wsum, y: y / wsum } : null;
}

/** Zoom blocks from clicks: clicks close together share one zoom, aimed at their middle. */
export function autoZooms(ev: Events, duration: number, keep: Zoom[], scale = 1.8): Zoom[] {
  const groups: { t0: number; t1: number; xs: number[]; ys: number[] }[] = [];
  for (const c of [...ev.clicks].sort((a, b) => a.t - b.t)) {
    const g = groups[groups.length - 1];
    if (g && c.t - g.t1 < 2.5) { g.t1 = c.t; g.xs.push(c.x); g.ys.push(c.y); }
    else groups.push({ t0: c.t, t1: c.t, xs: [c.x], ys: [c.y] });
  }
  const out: Zoom[] = [];
  let n = 0;
  for (const g of groups) {
    const start = Math.max(0, g.t0 - 0.6), end = Math.min(duration, g.t1 + 1.6);
    // Never on top of a zoom you placed yourself.
    if (keep.some((z) => start < z.end && end > z.start)) continue;
    const prev = out[out.length - 1];
    const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
    if (prev && start - prev.end < 0.8) { prev.end = end; continue; }
    if (end - start < 0.8) continue;
    out.push({ id: `za${Date.now()}${n++}`, start, end, scale, x: avg(g.xs), y: avg(g.ys), follow: true, auto: true });
  }
  return out;
}

/** Draw a video into r, covering it (cropped to fit) and optionally zoomed around (fx, fy). */
/** A decoded frame from the fast exporter, shaped like the video element compose() usually reads. */
export interface DecodedFrame { videoWidth: number; videoHeight: number; image: CanvasImageSource }
/** What compose() draws footage from: a playing video element (preview) or a decoded frame (export). */
export type Footage = HTMLVideoElement | DecodedFrame;

function drawCover(ctx: CanvasRenderingContext2D, v: Footage, r: R, zoom = { s: 1, x: 0.5, y: 0.5 }): { src: Footage; sx: number; sy: number; sw: number; sh: number } | null {
  const vw = v.videoWidth, vh = v.videoHeight;
  if (!vw || !vh) return null;
  const scale = Math.max(r.w / vw, r.h / vh);
  let sw = r.w / scale / zoom.s, sh = r.h / scale / zoom.s;
  let sx = zoom.x * vw - sw / 2, sy = zoom.y * vh - sh / 2;
  sx = Math.max(0, Math.min(vw - sw, sx));
  sy = Math.max(0, Math.min(vh - sh, sy));
  ctx.drawImage("image" in v ? v.image : v, sx, sy, sw, sh, r.x, r.y, r.w, r.h);
  return { src: v, sx, sy, sw, sh };
}

function card(ctx: CanvasRenderingContext2D, r: R, radius: number, shadow: number, unit: number, paint: () => void): void {
  if (shadow > 0) {
    ctx.save();
    ctx.shadowColor = `rgba(0, 0, 0, ${0.12 + shadow / 250})`;
    ctx.shadowBlur = unit * 0.06 * (shadow / 50);
    ctx.shadowOffsetY = unit * 0.015 * (shadow / 50);
    roundRect(ctx, r, radius);
    ctx.fillStyle = "#000";
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  roundRect(ctx, r, radius);
  ctx.clip();
  ctx.fillStyle = "#000";
  ctx.fillRect(r.x, r.y, r.w, r.h);
  paint();
  ctx.restore();
}

function paintBackground(ctx: CanvasRenderingContext2D, w: number, h: number, p: Project): void {
  const img = p.background === "image" ? imageFor(p.bgImage) : null;
  if (img) {
    // Cover the canvas, cropping the picture rather than stretching it.
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
    return;
  }
  (BACKGROUNDS.find((b) => b.id === p.background) ?? BACKGROUNDS[0]).paint(ctx, w, h);
}

/** Extra inputs for one frame. */
export interface FrameInfo {
  /** Time in the edited video, for fades between clips. */
  out?: number;
  /** The preview outlines this overlay so it can be moved on the stage. */
  selected?: string | null;
  /** Tracked clicks, cursor and keys of the recording, if any. */
  events?: Events | null;
}

const LAYOUT_BLEND = 0.35;
const easeInOut = (t: number) => t * t * (3 - 2 * t);

/** The camera layout at source time t, and how far it has blended from the one before. */
export function layoutAt(p: Project, t: number): { from: CameraLayout; to: CameraLayout; k: number } {
  const base = p.camera.layout;
  for (const b of p.layouts ?? []) {
    if (t < b.start || t > b.end) continue;
    const len = b.end - b.start, ramp = Math.min(LAYOUT_BLEND, len / 2);
    if (t - b.start < ramp) return { from: base, to: b.layout, k: easeInOut((t - b.start) / ramp) };
    if (b.end - t < ramp) return { from: base, to: b.layout, k: easeInOut((b.end - t) / ramp) };
    return { from: base, to: b.layout, k: 1 };
  }
  return { from: base, to: base, k: 1 };
}

/** How dark the dip at a cut is at edited time `out`: 0 = none, 1 = fully faded to the background. */
export function dipAt(p: Project, out: number): number {
  const tr = p.transition;
  if (!tr || tr.kind !== "fade" || p.clips.length < 2) return 0;
  const half = tr.duration / 2;
  let acc = 0;
  for (let i = 0; i < p.clips.length - 1; i++) {
    acc += clipLength(p.clips[i]);
    const d = Math.abs(out - acc);
    if (d < half) return easeInOut(1 - d / half);
  }
  return 0;
}

let blendCanvas: HTMLCanvasElement | null = null;
/** Events for the frame being painted (set at the top of compose). */
let frameEvents: Events | null = null;
/** The preview's last screen position, for picking blur boxes on the stage. */
let stageMap: ScreenMap | null = null;

/** Paint one frame. `t` is the source time the screen video is showing. */
export function compose(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Project,
  screen: Footage | null,
  camera: Footage | null,
  t: number,
  info: FrameInfo = {},
): void {
  if (p.videoHidden) { screen = null; camera = null; }
  frameEvents = info.events ?? null;
  const cam = camera && camera.videoWidth && (p.camera.enabled || !screen) ? camera : null;
  const lay = cam ? layoutAt(p, t) : null;
  let map: ScreenMap | null = null;
  const keep = (m: ScreenMap) => { map = m; };
  if (lay && lay.from !== lay.to && lay.k < 1) {
    // Mid-change: draw the old layout, then the new one over it, fading in.
    paintFrame(ctx, w, h, p, screen, camera, t, lay.from, keep);
    blendCanvas ??= document.createElement("canvas");
    if (blendCanvas.width !== w || blendCanvas.height !== h) { blendCanvas.width = w; blendCanvas.height = h; }
    const b = blendCanvas.getContext("2d")!;
    paintFrame(b, w, h, p, screen, camera, t, lay.to, lay.k >= 0.5 ? keep : () => {});
    ctx.save();
    ctx.globalAlpha = lay.k;
    ctx.drawImage(blendCanvas, 0, 0);
    ctx.restore();
  } else {
    paintFrame(ctx, w, h, p, screen, camera, t, lay ? lay.to : p.camera.layout, keep);
  }
  if (info.selected !== undefined) stageMap = map;
  if (frameEvents && map) drawPointer(ctx, p, frameEvents, t, map);
  drawOverlays(ctx, w, h, p, t, map, info.selected ?? null);
  if (frameEvents && p.cursor?.keys) drawKeys(ctx, w, h, frameEvents, t);
  const dip = info.out === undefined ? 0 : dipAt(p, info.out);
  if (dip > 0) {
    ctx.save();
    ctx.globalAlpha = dip;
    paintBackground(ctx, w, h, p);
    ctx.restore();
  }
}

/** Where the screen recording landed on the canvas, so blur boxes can follow it. */
interface ScreenMap { src: Footage; sx: number; sy: number; sw: number; sh: number; r: R; radius: number }

function paintFrame(
  ctx: CanvasRenderingContext2D, w: number, h: number, p: Project,
  screen: Footage | null, camera: Footage | null, t: number,
  forced: CameraLayout, onScreen: (m: ScreenMap) => void,
): void {
  paintBackground(ctx, w, h, p);

  const short = Math.min(w, h);
  const pad = (p.padding / 100) * short;
  const area: R = { x: pad, y: pad, w: w - 2 * pad, h: h - 2 * pad };
  // With no screen the camera is the whole video, so the camera switch (which only exists for screen + camera) can't hide it.
  const cam = camera && camera.videoWidth && (p.camera.enabled || !screen) ? camera : null;
  const layout: CameraLayout = cam ? forced : screen ? "screen" : "camera";
  const zoom = zoomAt(p, t, frameEvents);

  const screenCard = (box: R) => {
    if (!screen || !screen.videoWidth) return;
    const r = fit(box, screen.videoWidth / screen.videoHeight);
    const radius = (p.corners / 100) * Math.min(r.w, r.h) * 2;
    card(ctx, r, radius, p.shadow, short, () => onScreen({ ...drawCover(ctx, screen, r, zoom)!, r, radius }));
  };
  const cameraCard = (r: R, radius: number) => {
    if (!cam) return;
    card(ctx, r, radius, p.shadow, short, () => drawCover(ctx, cam, r));
  };

  if (layout === "camera") {
    const src = cam ?? screen;
    const radius = (p.corners / 100) * Math.min(area.w, area.h) * 2;
    if (src) card(ctx, area, radius, p.shadow, short, () => { const m = drawCover(ctx, src, area); if (m && src === screen) onScreen({ ...m, r: area, radius }); });
    return;
  }
  if (layout === "split" && cam) {
    const sp = { ...DEFAULT_SPLIT, ...p.camera.split };
    const gap = (sp.spacing / 100) * short;
    const camRadius = (p.camera.rounding / 100) * short * 0.5;
    // Fill crops the screen to its half; Fit keeps all of it and centres it.
    const screenIn = (box: R) => {
      if (!screen || !screen.videoWidth) return;
      const r = sp.screen === "fill" ? box : fit(box, screen.videoWidth / screen.videoHeight);
      const radius = (p.corners / 100) * Math.min(r.w, r.h) * 2;
      card(ctx, r, radius, p.shadow, short, () => onScreen({ ...drawCover(ctx, screen, r, zoom)!, r, radius }));
    };
    if (w >= h) {
      const cw = (area.w - gap) * (sp.width / 100);
      const sw = area.w - gap - cw;
      const camLeft = sp.side === "left";
      screenIn({ x: camLeft ? area.x + cw + gap : area.x, y: area.y, w: sw, h: area.h });
      cameraCard({ x: camLeft ? area.x : area.x + sw + gap, y: area.y, w: cw, h: area.h }, camRadius);
    } else {
      const ch = (area.h - gap) * (sp.width / 100);
      const camTop = sp.side === "left";
      screenIn({ x: area.x, y: camTop ? area.y + ch + gap : area.y, w: area.w, h: area.h - gap - ch });
      cameraCard({ x: area.x, y: camTop ? area.y : area.y + area.h - ch, w: area.w, h: ch }, camRadius);
    }
    return;
  }

  screenCard(area);
  if (cam && (layout === "bubble" || layout === "circle")) {
    // While a zoom pushes in, the bubble gets smaller so it covers less of what you zoomed to.
    const zoomed = zoom.s > 1 ? (zoom.s - 1) / Math.max(0.01, (p.zooms.find((z) => t >= z.start && t <= z.end)?.scale ?? zoom.s) - 1) : 0;
    const k = 1 - ((p.camera.shrink ?? 0) / 100) * Math.min(1, Math.max(0, zoomed));
    const bw = (p.camera.size / 100) * short * k;
    const bh = layout === "circle" || p.camera.shape === "square" ? bw : bw * 1.3;
    const m = Math.max(pad * 0.6, short * 0.025);
    const x = p.camera.corner.endsWith("l") ? m : w - m - bw;
    const y = p.camera.corner.startsWith("t") ? m : h - m - bh;
    const rad = layout === "circle" ? bw / 2 : (p.camera.rounding / 100) * bw;
    cameraCard({ x, y, w: bw, h: bh }, rad);
  }
}

// ── Clicks, cursor and keys ──────────────────────────────────────────────────

/** A point of the recording (shares of its frame) on the canvas, through the current zoom. */
function onCanvas(m: ScreenMap, x: number, y: number): { x: number; y: number; inside: boolean } {
  const vw = m.src.videoWidth, vh = m.src.videoHeight;
  const cx = m.r.x + (x * vw - m.sx) * (m.r.w / m.sw);
  const cy = m.r.y + (y * vh - m.sy) * (m.r.h / m.sh);
  return { x: cx, y: cy, inside: cx >= m.r.x && cx <= m.r.x + m.r.w && cy >= m.r.y && cy <= m.r.y + m.r.h };
}

const RIPPLE = 0.6;

function drawPointer(ctx: CanvasRenderingContext2D, p: Project, ev: Events, t: number, m: ScreenMap): void {
  const unit = Math.min(m.r.w, m.r.h);
  ctx.save();
  roundRect(ctx, m.r, m.radius);
  ctx.clip();
  if (p.cursor?.highlight) {
    const c = cursorAt(ev, t);
    if (c) {
      const at = onCanvas(m, c.x, c.y);
      const r = unit * 0.035;
      const g = ctx.createRadialGradient(at.x, at.y, 0, at.x, at.y, r);
      g.addColorStop(0, "rgba(255, 212, 0, 0.45)");
      g.addColorStop(0.7, "rgba(255, 212, 0, 0.28)");
      g.addColorStop(1, "rgba(255, 212, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (p.cursor?.clicks) {
    for (const c of ev.clicks) {
      const age = t - c.t;
      if (age < 0 || age > RIPPLE) continue;
      const k = age / RIPPLE;
      const at = onCanvas(m, c.x, c.y);
      const r = unit * (0.012 + 0.04 * (1 - Math.pow(1 - k, 3)));
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = "rgba(22, 103, 242, 0.22)";
      ctx.strokeStyle = "rgba(22, 103, 242, 0.9)";
      ctx.lineWidth = Math.max(1.5, unit * 0.004);
      ctx.beginPath();
      ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

const KEY_HOLD = 1.4;

function drawKeys(ctx: CanvasRenderingContext2D, w: number, h: number, ev: Events, t: number): void {
  // Keys pressed close together read as one line: "⌘K  Enter".
  const recent = ev.keys.filter((k) => k.t <= t && t - k.t < KEY_HOLD);
  if (!recent.length) return;
  const last = recent[recent.length - 1];
  const run = recent.filter((k) => last.t - k.t < 1).slice(-4);
  const age = t - last.t;
  const alpha = age > KEY_HOLD - 0.3 ? (KEY_HOLD - age) / 0.3 : Math.min(1, age / 0.08 + 0.4);
  const short = Math.min(w, h);
  const size = short * 0.04;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = `600 ${size}px Inter, "Helvetica Neue", Arial, sans-serif`;
  const gap = size * 0.4;
  const pads = run.map((k) => ctx.measureText(k.label).width + size * 1.1);
  const total = pads.reduce((a, b) => a + b, 0) + gap * (run.length - 1);
  let x = (w - total) / 2;
  const y = h - short * 0.06 - size * 1.6;
  for (let i = 0; i < run.length; i++) {
    const r = { x, y, w: pads[i], h: size * 1.6 };
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.25)";
    ctx.shadowBlur = size * 0.5;
    ctx.shadowOffsetY = size * 0.1;
    roundRect(ctx, r, size * 0.35);
    ctx.fillStyle = "rgba(10,10,10,0.84)";
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(run[i].label, r.x + r.w / 2, r.y + r.h / 2 + size * 0.04);
    x += pads[i] + gap;
  }
  ctx.restore();
}

// ── Overlays ─────────────────────────────────────────────────────────────────

const OVERLAY_IN = 0.3;

/** 0 → 1 as an overlay comes in, 1 → 0 as it goes; with "none" it simply appears. */
function presence(o: Overlay, t: number): number {
  if (t < o.start || t > o.end) return 0;
  if (o.anim === "none") return 1;
  const ramp = Math.min(OVERLAY_IN, (o.end - o.start) / 2);
  return easeInOut(Math.min(1, (t - o.start) / ramp, (o.end - t) / ramp));
}

const TEXT_STYLES: Record<TextStyle, { fg: string; bg: string | null; weight: number }> = {
  light: { fg: "#0a0a0a", bg: "rgba(255,255,255,0.94)", weight: 600 },
  dark: { fg: "#ffffff", bg: "rgba(10,10,10,0.82)", weight: 600 },
  brand: { fg: "#ffffff", bg: "#1667f2", weight: 600 },
  title: { fg: "#ffffff", bg: null, weight: 800 },
};

/** Where a text or image overlay sits on the canvas, in pixels. Shared with the stage hit test. */
export function overlayRect(ctx: CanvasRenderingContext2D, o: Overlay, w: number, h: number): R {
  const short = Math.min(w, h);
  if (o.kind === "image") {
    const img = imageFor(o.src);
    const iw = o.w * w, ih = img ? iw * (img.naturalHeight / img.naturalWidth) : iw * 0.5;
    return { x: o.x * w - iw / 2, y: o.y * h - ih / 2, w: iw, h: ih };
  }
  const st = TEXT_STYLES[o.style ?? "light"];
  const size = ((o.size ?? 5) / 100) * short;
  ctx.save();
  ctx.font = `${st.weight} ${size}px Inter, "Helvetica Neue", Arial, sans-serif`;
  const lines = (o.text || " ").split("\n");
  const tw = Math.max(...lines.map((l) => ctx.measureText(l).width));
  ctx.restore();
  const padX = st.bg ? size * 0.7 : 0, padY = st.bg ? size * 0.45 : 0;
  const bw = tw + padX * 2, bh = lines.length * size * 1.25 + padY * 2;
  return { x: o.x * w - bw / 2, y: o.y * h - bh / 2, w: bw, h: bh };
}

function drawOverlays(ctx: CanvasRenderingContext2D, w: number, h: number, p: Project, t: number, map: ScreenMap | null, selected: string | null): void {
  for (const o of p.overlays ?? []) {
    // The overlay being edited shows fully inside its time and as a ghost outside it, so a new one
    // (which starts at the playhead, fully faded) is visible straight away.
    const inside = t >= o.start && t <= o.end;
    const k = o.id === selected ? (inside ? 1 : 0.35) : presence(o, t);
    const show = k > 0;
    if (!show && o.id !== selected) continue;
    if (o.kind === "blur") { if (show) drawBlur(ctx, o, map, k); if (o.id === selected && map) outline(ctx, blurRect(o, map)); continue; }
    const r = overlayRect(ctx, o, w, h);
    if (show) {
      ctx.save();
      ctx.globalAlpha = k * (o.kind === "image" ? (o.opacity ?? 100) / 100 : 1);
      const short = Math.min(w, h);
      if (o.anim === "pop") {
        const s = 0.85 + 0.15 * k;
        ctx.translate(r.x + r.w / 2, r.y + r.h / 2); ctx.scale(s, s); ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
      } else if (o.anim === "slide") {
        ctx.translate(0, (1 - k) * short * 0.04);
      }
      if (o.kind === "image") {
        const img = imageFor(o.src);
        if (img) ctx.drawImage(img, r.x, r.y, r.w, r.h);
      } else {
        const st = TEXT_STYLES[o.style ?? "light"];
        const size = ((o.size ?? 5) / 100) * short;
        if (st.bg) {
          ctx.save();
          ctx.shadowColor = "rgba(0,0,0,0.18)";
          ctx.shadowBlur = size * 0.6;
          ctx.shadowOffsetY = size * 0.12;
          roundRect(ctx, r, size * 0.45);
          ctx.fillStyle = st.bg;
          ctx.fill();
          ctx.restore();
        } else {
          ctx.shadowColor = "rgba(0,0,0,0.45)";
          ctx.shadowBlur = size * 0.35;
          ctx.shadowOffsetY = size * 0.06;
        }
        ctx.fillStyle = st.fg;
        ctx.font = `${st.weight} ${size}px Inter, "Helvetica Neue", Arial, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const lines = (o.text || " ").split("\n");
        const top = r.y + r.h / 2 - ((lines.length - 1) * size * 1.25) / 2;
        lines.forEach((l, i) => ctx.fillText(l, r.x + r.w / 2, top + i * size * 1.25));
      }
      ctx.restore();
    }
    if (o.id === selected) outline(ctx, r);
  }
}

/** The blur box on the canvas, following the screen through zooms. */
function blurRect(o: Overlay, m: ScreenMap): R {
  const vw = m.src.videoWidth, vh = m.src.videoHeight;
  const kx = m.r.w / m.sw, ky = m.r.h / m.sh;
  return { x: m.r.x + (o.x * vw - m.sx) * kx, y: m.r.y + (o.y * vh - m.sy) * ky, w: o.w * vw * kx, h: o.h * vh * ky };
}

let pixelCanvas: HTMLCanvasElement | null = null;

function drawBlur(ctx: CanvasRenderingContext2D, o: Overlay, m: ScreenMap | null, k: number): void {
  if (!m) return;
  const vw = m.src.videoWidth, vh = m.src.videoHeight;
  const img = "image" in m.src ? m.src.image : m.src;
  const r = blurRect(o, m);
  const sx = o.x * vw, sy = o.y * vh, sw = o.w * vw, sh = o.h * vh;
  if (sw < 1 || sh < 1) return;
  ctx.save();
  roundRect(ctx, m.r, m.radius);
  ctx.clip();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  ctx.globalAlpha = k;
  const strength = o.strength ?? 50;
  if (o.mode === "pixelate") {
    const cells = Math.max(2, Math.round(40 - strength * 0.36));
    const cw = cells, ch = Math.max(1, Math.round(cells * (r.h / Math.max(1, r.w))));
    pixelCanvas ??= document.createElement("canvas");
    pixelCanvas.width = cw; pixelCanvas.height = ch;
    pixelCanvas.getContext("2d")!.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pixelCanvas, r.x, r.y, r.w, r.h);
  } else {
    const px = Math.max(2, (strength / 100) * Math.min(r.w, r.h) * 0.35);
    ctx.filter = `blur(${px}px)`;
    // Draw a little beyond the box so the blur doesn't pull in the clear edge.
    const padS = (px * 2) / (m.r.w / m.sw);
    ctx.drawImage(img, sx - padS, sy - padS, sw + padS * 2, sh + padS * 2, r.x - px * 2, r.y - px * 2, r.w + px * 4, r.h + px * 4);
  }
  ctx.restore();
}

function outline(ctx: CanvasRenderingContext2D, r: R): void {
  ctx.save();
  ctx.strokeStyle = "#1667f2";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
  ctx.setLineDash([]);
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#1667f2";
  for (const [x, y] of [[r.x + r.w + 3, r.y + r.h + 3]]) { ctx.beginPath(); ctx.rect(x - 5, y - 5, 10, 10); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

/** The canvas box of an overlay as the stage last drew it (blur boxes follow the screen). */
export function overlayBox(ctx: CanvasRenderingContext2D, o: Overlay, w: number, h: number): R | null {
  if (o.kind !== "blur") return overlayRect(ctx, o, w, h);
  return stageMap ? blurRect(o, stageMap) : null;
}

// ── Time mapping between the edited timeline (output) and the recording (source) ──

const speedOf = (c: Clip) => c.speed || 1;
/** How long a clip lasts in the edited video. */
export const clipLength = (c: Clip) => (c.end - c.start) / speedOf(c);

export const totalLength = (p: Project) => p.clips.reduce((n, c) => n + clipLength(c), 0);

export function outputToSource(p: Project, out: number): { t: number; clip: number } {
  let acc = 0;
  for (let i = 0; i < p.clips.length; i++) {
    const c = p.clips[i], len = clipLength(c);
    if (out < acc + len || i === p.clips.length - 1) return { t: Math.min(c.end, c.start + Math.max(0, out - acc) * speedOf(c)), clip: i };
    acc += len;
  }
  return { t: 0, clip: 0 };
}

export function sourceToOutput(p: Project, src: number): number | null {
  let acc = 0;
  for (const c of p.clips) {
    if (src >= c.start && src <= c.end) return acc + (src - c.start) / speedOf(c);
    acc += clipLength(c);
  }
  return null;
}
