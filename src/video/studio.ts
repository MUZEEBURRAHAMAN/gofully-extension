// Video Studio: re-edit a recording without touching the original tracks. The stage sits over
// the timeline dock, with one inspector beside both. The inspector is a short list (saved styles, canvas, frame, then each
// feature as a section whose switch folds its controls away); a zoom or clip clicked on the
// timeline gets a page of its own with a link back. Export is pinned at the foot and fills as a
// progress bar while it runs.

import { ICONS } from "../ui/ds/icons";
import { getRecording, listRecordings, deleteRecording, saveProject, renameRecording, formatTime, type Recording } from "./recordings-db";
import { orphanedSessions, recoverSession, discardSession } from "./live-store";
import { fastExport, FastExportUnsupported } from "./fast-export";
import { translatePage, tr } from "./i18n";
import { startTour, type TourStep } from "./tour";
import {
  BACKGROUNDS, compose, canvasSize, defaultProject, normalizeProject, totalLength, clipLength,
  outputToSource, sourceToOutput, type Project, type Zoom, type Look,
  type LayoutBlock, type Overlay, loadImages, overlayBox, imageFor, autoZooms, type Events,
} from "./compose";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const id = new URLSearchParams(location.search).get("id");
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** In-page confirm: native dialogs look out of place next to the Studio. */
function ask(text: string, okLabel: string): Promise<boolean> {
  return new Promise((resolve) => {
    const wrap = document.createElement("div");
    wrap.className = "confirm";
    wrap.innerHTML = `<div role="alertdialog" aria-modal="true"><p></p><nav><button class="gf-btn gf-btn--secondary gf-btn--md" type="button">Cancel</button><button class="gf-btn gf-btn--danger gf-btn--md" type="button"></button></nav></div>`;
    wrap.querySelector("p")!.textContent = text;
    const [no, yes] = wrap.querySelectorAll("button");
    yes.textContent = okLabel;
    const done = (v: boolean) => { wrap.remove(); resolve(v); };
    no.addEventListener("click", () => done(false));
    yes.addEventListener("click", () => done(true));
    wrap.addEventListener("keydown", (e) => { if (e.key === "Escape") done(false); });
    document.body.append(wrap);
    (yes as HTMLButtonElement).focus();
  });
}

// ── Library ──────────────────────────────────────────────────────────────────

async function poster(blob: Blob): Promise<string> {
  const url = URL.createObjectURL(blob);
  try {
    const v = document.createElement("video");
    v.muted = true;
    v.src = url;
    await new Promise((r, j) => { v.onloadeddata = r; v.onerror = j; });
    v.currentTime = 0.4;
    await new Promise((r) => { v.onseeked = r; setTimeout(r, 1500); });
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = Math.round(480 * (v.videoHeight / v.videoWidth || 0.625));
    c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.7);
  } catch {
    return "";
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** A recording whose tab crashed or closed before Stop: offer to turn its backup into a recording. */
async function offerRecovery(): Promise<void> {
  const [s] = await orphanedSessions();
  const bar = $("libRecover");
  if (!s) { bar.classList.add("hidden"); return; }
  const when = new Date(s.startedAt).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  $("libRecoverText").textContent = tr("A {time} recording from {when} didn't finish saving.", { time: formatTime(s.activeMs / 1000), when });
  bar.classList.remove("hidden");
  $("libRecoverBtn").onclick = async () => {
    const id = await recoverSession(s);
    if (id) location.href = `studio.html?id=${encodeURIComponent(id)}`; else void offerRecovery();
  };
  $("libRecoverDiscard").onclick = async () => {
    if (!(await ask("Throw away the unsaved recording? It can't be recovered.", "Discard"))) return;
    await discardSession(s.id);
    void offerRecovery();
  };
}

async function showLibrary(): Promise<void> {
  $("library").classList.remove("hidden");
  void offerRecovery();
  if (new URLSearchParams(location.search).has("missing")) {
    $("libMissing").classList.remove("hidden");
    history.replaceState(null, "", "studio.html"); // a reload shouldn't repeat the message
  }
  $("recTitle").textContent = "Video Studio";
  const grid = $("libGrid");
  const recs = await listRecordings();
  const count = () => {
    const n = grid.querySelectorAll(".rec").length;
    $("recMeta").textContent = n ? tr(n === 1 ? "{n} recording on this device" : "{n} recordings on this device", { n }) : "";
  };
  if (!recs.length) {
    $("libSearch").classList.add("hidden");
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><b class="gf-t-heading">No recordings yet</b><span>Record your screen, your camera or both. Everything stays on this device.</span><a class="gf-btn gf-btn--primary gf-btn--md" href="recorder.html">New recording</a></div>`;
    return;
  }
  for (const r of recs) {
    const el = document.createElement("article");
    el.className = "rec";
    el.tabIndex = 0;
    el.dataset.title = r.title.toLowerCase();
    el.innerHTML = `<div class="thumb"><em></em></div><div class="meta"><div><b></b><span></span></div><button class="gb" type="button" aria-label="Delete recording" title="Delete"><i class="gf-icon" data-icon="delete" data-size="16"></i></button></div>`;
    el.querySelector("em")!.textContent = formatTime(r.duration);
    el.querySelector("b")!.textContent = r.title;
    el.querySelector(".meta span")!.textContent = r.mode === "camera" ? "Camera" : r.mode === "screen-camera" ? "Screen + camera" : "Screen";
    const open = () => { location.href = `studio.html?id=${encodeURIComponent(r.id)}`; };
    el.addEventListener("click", open);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
    el.querySelector("button")!.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (!(await ask("Delete this recording? It can't be recovered.", "Delete"))) return;
      await deleteRecording(r.id);
      el.remove();
      count();
    });
    grid.append(el);
    const src = r.screen || r.camera;
    if (src) void poster(src).then((p) => { if (p) (el.querySelector(".thumb") as HTMLElement).style.backgroundImage = `url("${p}")`; });
  }
  count();
  $<HTMLInputElement>("libSearch").addEventListener("input", (e) => {
    const q = (e.target as HTMLInputElement).value.trim().toLowerCase();
    grid.querySelectorAll<HTMLElement>(".rec").forEach((el) => el.classList.toggle("hidden", !!q && !el.dataset.title!.includes(q)));
  });
}

// ── Editor state ─────────────────────────────────────────────────────────────

let rec: Recording;
let project: Project;
let screenV: HTMLVideoElement | null = null;
let cameraV: HTMLVideoElement | null = null;
let master: HTMLVideoElement;
let duration = 0;
let outTime = 0;
let playing = false;
let curClip = 0;
let selClip = -1;
let selZoom: string | null = null;
let selLayout: string | null = null;
let selOverlay: string | null = null;
let undo: string[] = [];
let redo: string[] = [];
let saveTimer = 0;
let strip = "";
/** The sound of the recording as an image as wide as the whole recording, drawn under each clip. */
let wave = "";
let tz = 1;                         // timeline zoom: 1 = the whole edit fits
let previewBg: string | null = null; // background under the pointer in the swatch grid

/** Tracked clicks, cursor and keys, when the recording has them. */
const evs = (): Events | null => (rec?.events as Events | undefined) ?? null;

const canvas = $<HTMLCanvasElement>("preview");
const ctx = canvas.getContext("2d")!;

function makeVideo(blob: Blob, muted: boolean): HTMLVideoElement {
  const v = document.createElement("video");
  v.src = URL.createObjectURL(blob);
  v.muted = muted;
  v.playsInline = true;
  v.preload = "auto";
  return v;
}

const ready = (v: HTMLVideoElement) => new Promise<void>((r) => {
  if (v.readyState >= 2) return r();
  v.addEventListener("loadeddata", () => r(), { once: true });
  v.addEventListener("error", () => r(), { once: true });
});

/** MediaRecorder WebM files report no duration until Chrome has scanned to the end. */
async function realDuration(v: HTMLVideoElement): Promise<number> {
  if (isFinite(v.duration) && v.duration > 0) return v.duration;
  await new Promise<void>((r) => {
    const done = () => { v.removeEventListener("durationchange", check); r(); };
    const check = () => { if (isFinite(v.duration)) done(); };
    v.addEventListener("durationchange", check);
    v.currentTime = 1e9;
    setTimeout(done, 3000);
  });
  const d = v.duration;
  v.currentTime = 0;
  return isFinite(d) && d > 0 ? d : 0;
}

const seekTo = (v: HTMLVideoElement, t: number) => new Promise<void>((r) => {
  if (Math.abs(v.currentTime - t) < 0.02) return r();
  const done = () => { v.removeEventListener("seeked", done); r(); };
  v.addEventListener("seeked", done);
  v.currentTime = t;
  setTimeout(done, 1200);
});

const others = () => (cameraV && cameraV !== master ? [cameraV] : []);

// ── History and autosave ─────────────────────────────────────────────────────

function commit(): void {
  undo.push(JSON.stringify(project));
  if (undo.length > 100) undo.shift();
  redo = [];
}

function changed(): void {
  syncPanel();
  renderTimeline();
  draw();
  applyAudio();
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(async () => {
    await saveProject(rec.id, project);
    const s = $("saved");
    s.classList.add("on");
    setTimeout(() => s.classList.remove("on"), 1400);
  }, 400);
}

function edit(fn: () => void): void { commit(); fn(); changed(); }

function step(from: string[], to: string[]): void {
  const prev = from.pop();
  if (!prev) return;
  to.push(JSON.stringify(project));
  project = normalizeProject(JSON.parse(prev));
  outTime = Math.min(outTime, totalLength(project));
  if (selClip >= project.clips.length) selClip = -1;
  if (selZoom && !project.zooms.some((z) => z.id === selZoom)) selZoom = null;
  if (selLayout && !project.layouts!.some((z) => z.id === selLayout)) selLayout = null;
  if (selOverlay && !project.overlays!.some((z) => z.id === selOverlay)) selOverlay = null;
  void seekOut(outTime);
  changed();
}

// ── Preview ──────────────────────────────────────────────────────────────────

const viewProject = (): Project => (previewBg ? { ...project, background: previewBg } : project);

function sizePreview(): void {
  const { w, h } = canvasSize(project, rec.width, rec.height, 720);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
}

function draw(): void {
  sizePreview();
  compose(ctx, canvas.width, canvas.height, viewProject(), screenV, cameraV, master.currentTime, { out: outTime, selected: selOverlay, events: evs() });
  $("time").innerHTML = `<b>${formatTime(outTime, true)}</b> / ${formatTime(totalLength(project), true)}`;
  placePlayhead();
}

function applyAudio(): void {
  const a = project.audio!;
  master.muted = !a.enabled || !rec.hasAudio;
  master.volume = clamp(a.volume / 100, 0, 1);
}

function setRate(clip: number): void {
  const r = project.clips[clip]?.speed || 1;
  [master, ...others()].forEach((v) => { v.playbackRate = r; });
}

async function seekOut(out: number): Promise<void> {
  outTime = clamp(out, 0, totalLength(project));
  // Move the readout and playhead now; the frame follows when the seek lands.
  $("time").innerHTML = `<b>${formatTime(outTime, true)}</b> / ${formatTime(totalLength(project), true)}`;
  placePlayhead();
  const { t, clip } = outputToSource(project, outTime);
  curClip = clip;
  setRate(clip);
  await Promise.all([master, ...others()].map((v) => seekTo(v, t)));
  draw();
}

function loop(): void {
  if (!playing) return;
  const t = master.currentTime;
  const c = project.clips[curClip];
  if (!c) { pause(); return; }
  if (t >= c.end - 0.01 || master.ended) {
    if (curClip + 1 < project.clips.length) {
      curClip++;
      const next = project.clips[curClip];
      [master, ...others()].forEach((v) => { v.currentTime = next.start; });
      setRate(curClip);
      outTime = sourceToOutput(project, next.start) ?? outTime;
    } else {
      pause();
      outTime = totalLength(project);
      draw();
      return;
    }
  } else {
    outTime = sourceToOutput(project, Math.max(c.start, t)) ?? outTime;
  }
  for (const v of others()) if (Math.abs(v.currentTime - t) > 0.15) v.currentTime = t;
  draw();
  followPlayhead();
  requestAnimationFrame(loop);
}

async function play(): Promise<void> {
  if (outTime >= totalLength(project) - 0.05) await seekOut(0);
  playing = true;
  setPlayIcon();
  await Promise.all([master, ...others()].map((v) => v.play())).catch(() => {});
  requestAnimationFrame(loop);
}

function pause(): void {
  playing = false;
  [master, ...others()].forEach((v) => v.pause());
  setPlayIcon();
}

const ICON_PLAY = ICONS.play.replace("<svg ", '<svg width="18" height="18" aria-hidden="true" ');
const ICON_PAUSE = ICONS.pause.replace("<svg ", '<svg width="18" height="18" aria-hidden="true" ');
function setPlayIcon(): void {
  const b = $("playBtn");
  b.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
  b.setAttribute("aria-label", playing ? "Pause" : "Play");
  b.title = playing ? "Pause (Space)" : "Play (Space)";
}

// ── Timeline ─────────────────────────────────────────────────────────────────

const scroller = $("lanesScroll");
const lanes = $("lanes");
const clipLane = $("clipLane");
const zoomLane = $("zoomLane");
const audLane = $("audLane");

const EYE_ON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_OFF = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.6 3.6M6.6 6.6C3.6 8.6 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>`;
/** An eye switch: open eye when the track is in the video, crossed out when it's left out. */
function setEye(b: HTMLElement, on: boolean, what: "Sound" | "Video"): void {
  b.innerHTML = on ? EYE_ON : EYE_OFF;
  b.setAttribute("aria-pressed", String(on));
  const label = tr(on ? `${what} on: click to turn it off` : `${what} off: click to turn it on`);
  b.setAttribute("aria-label", label);
  b.title = label;
}
const layLane = $("layLane");
const ovLane = $("ovLane");
const laneW = () => lanes.clientWidth;
const pps = () => laneW() / Math.max(0.5, totalLength(project));

function setTimelineZoom(next: number, anchorX?: number): void {
  const prev = tz;
  tz = clamp(next, 1, 64);
  const ax = anchorX ?? scroller.clientWidth / 2;
  const at = (scroller.scrollLeft + ax) / Math.max(1, laneW());
  lanes.style.width = `${tz * 100}%`;
  scroller.scrollLeft = at * laneW() - ax;
  $("fitBtn").classList.toggle("on", tz > 1.001);
  if (prev !== tz) renderTimeline();
}

function placePlayhead(): void {
  $("playhead").style.left = `${outTime * pps()}px`;
  $("readout").textContent = formatTime(outTime, true);
}

function followPlayhead(): void {
  if (tz <= 1) return;
  const x = outTime * pps();
  const left = scroller.scrollLeft, right = left + scroller.clientWidth;
  if (x < left + 24 || x > right - 48) scroller.scrollLeft = x - 48;
}

function renderRuler(): void {
  const ruler = $("ruler");
  ruler.innerHTML = "";
  const total = totalLength(project);
  const k = pps();
  const major = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300].find((s) => s * k >= 80) ?? 600;
  const minor = major / (major >= 5 ? 5 : 2);
  for (let s = 0; s <= total + 0.001; s += minor) {
    const isMajor = Math.abs(s / major - Math.round(s / major)) < 1e-6;
    const tick = document.createElement("i");
    if (!isMajor) tick.className = "minor";
    tick.style.left = `${s * k}px`;
    ruler.append(tick);
    if (isMajor) {
      const lab = document.createElement("span");
      lab.style.left = `${s * k}px`;
      lab.textContent = major < 1 ? formatTime(s, true) : formatTime(s);
      ruler.append(lab);
    }
  }
}

/** Drag helper: calls move(dx in seconds) while the pointer is down; a click without movement is not an edit. */
function drag(e: PointerEvent, move: (ds: number) => void): void {
  e.preventDefault();
  e.stopPropagation();
  const x0 = e.clientX;
  const k = pps();
  let moved = false;
  const onMove = (ev: PointerEvent) => {
    if (!moved && Math.abs(ev.clientX - x0) < 3) return;
    if (!moved) { moved = true; commit(); }
    move((ev.clientX - x0) / k);
    renderTimeline();
    draw();
  };
  const onUp = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    if (moved) changed(); else { syncPanel(); renderTimeline(); draw(); }
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
}

type SelKind = "clip" | "zoom" | "layout" | "overlay";
function select(kind: SelKind | null, v?: number | string): void {
  selClip = kind === "clip" ? (v as number) : -1;
  selZoom = kind === "zoom" ? (v as string) : null;
  selLayout = kind === "layout" ? (v as string) : null;
  selOverlay = kind === "overlay" ? (v as string) : null;
  draw();
  syncPanel();
  renderTimeline();
}

function renderTimeline(): void {
  renderRuler();
  clipLane.querySelectorAll(".clip").forEach((n) => n.remove());
  audLane.querySelectorAll(".aud").forEach((n) => n.remove());
  // Eye switches: the lanes they control fade when off.
  const soundOn = project.audio!.enabled, videoOn = !project.videoHidden;
  audLane.classList.toggle("off", !soundOn);
  clipLane.classList.toggle("off", !videoOn);
  setEye($("audioEye"), soundOn, "Sound");
  setEye($("videoEye"), videoOn, "Video");
  audLane.classList.toggle("hidden", !rec.hasAudio);
  $("gAud").classList.toggle("hidden", !rec.hasAudio);
  zoomLane.querySelectorAll(".zoom").forEach((n) => n.remove());
  const k = pps();
  let x = 0;
  project.clips.forEach((c, i) => {
    const sp = c.speed || 1;
    const w = clipLength(c) * k;
    const el = document.createElement("div");
    el.className = `clip${i === selClip ? " sel" : ""}`;
    el.style.left = `${x + 1}px`;
    el.style.width = `${Math.max(6, w - 2)}px`;
    if (strip) {
      el.style.backgroundImage = `url("${strip}")`;
      el.style.backgroundSize = `${(duration * k) / sp}px 100%`;
      el.style.backgroundPosition = `${(-c.start * k) / sp}px 0`;
    }
    el.innerHTML = `<span class="name"></span>${sp !== 1 ? `<span class="speed">${Number(sp)}×</span>` : ""}<span class="handle l"></span><span class="handle r"></span>`;
    // The sound of this clip, on its own lane right under it.
    if (rec.hasAudio) {
      const a = document.createElement("div");
      a.className = `aud${i === selClip ? " sel" : ""}`;
      a.style.left = `${x + 1}px`;
      a.style.width = `${Math.max(6, w - 2)}px`;
      a.title = tr("Sound of clip {n}", { n: i + 1 });
      if (wave) {
        const wv = document.createElement("span");
        wv.className = "wave";
        wv.style.backgroundImage = `url("${wave}")`;
        wv.style.backgroundSize = `${(duration * k) / sp}px 100%`;
        wv.style.backgroundPosition = `${(-c.start * k) / sp}px 0`;
        a.append(wv);
      }
      a.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        const r = audLane.getBoundingClientRect();
        void seekOut((e.clientX - r.left) / k);
        select("clip", i);
      });
      audLane.append(a);
    }
    el.querySelector(".name")!.textContent = w > 56 ? (i === 0 ? rec.title.replace(/^Recording · /, "") : tr("Clip {n}", { n: i + 1 })) : "";
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || (e.target as HTMLElement).classList.contains("handle")) return;
      const r = clipLane.getBoundingClientRect();
      void seekOut((e.clientX - r.left) / k);
      select("clip", i);
    });
    const [hl, hr] = el.querySelectorAll<HTMLElement>(".handle");
    hl.addEventListener("pointerdown", (e) => {
      selClip = i; selZoom = null;
      const s0 = c.start;
      drag(e, (ds) => { c.start = clamp(s0 + ds * sp, 0, c.end - 0.3); });
    });
    hr.addEventListener("pointerdown", (e) => {
      selClip = i; selZoom = null;
      const e0 = c.end;
      drag(e, (ds) => { c.end = clamp(e0 + ds * sp, c.start + 0.3, duration); });
    });
    clipLane.append(el);
    x += w;
  });

  $("zoomHint").classList.toggle("hidden", project.zooms.length > 0);
  for (const z of project.zooms) {
    const a = sourceToOutput(project, z.start);
    if (a === null) continue;
    const b = sourceToOutput(project, z.end) ?? a + (z.end - z.start);
    const el = document.createElement("div");
    el.className = `zoom${z.id === selZoom ? " sel" : ""}`;
    el.style.left = `${a * k}px`;
    el.style.width = `${Math.max(24, (b - a) * k - 2)}px`;
    el.style.opacity = project.zoomEnabled ? "" : ".45";
    el.innerHTML = `<span class="handle l"></span><span>${(b - a) * k > 44 ? `${Number(z.scale).toFixed(1)}×` : ""}</span><span class="handle r"></span>`;
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || (e.target as HTMLElement).classList.contains("handle")) return;
      selZoom = z.id; selClip = -1;
      const s0 = z.start, e0 = z.end;
      drag(e, (ds) => {
        const len = e0 - s0;
        z.start = clamp(s0 + ds, 0, duration - len);
        z.end = z.start + len;
      });
    });
    const [hl, hr] = el.querySelectorAll<HTMLElement>(".handle");
    hl.addEventListener("pointerdown", (e) => { selZoom = z.id; selClip = -1; const s0 = z.start; drag(e, (ds) => { z.start = clamp(s0 + ds, 0, z.end - 0.4); }); });
    hr.addEventListener("pointerdown", (e) => { selZoom = z.id; selClip = -1; const e0 = z.end; drag(e, (ds) => { z.end = clamp(e0 + ds, z.start + 0.4, duration); }); });
    zoomLane.append(el);
  }
  renderBlocks(layLane, project.layouts!, "lay", selLayout, (b) => tr(LAYOUT_NAMES[(b as LayoutBlock).layout] ?? ""), "layout");
  renderBlocks(ovLane, project.overlays!, "ov", selOverlay, (b) => overlayLabel(b as Overlay), "overlay");
  $("layHint").classList.toggle("hidden", project.layouts!.length > 0);
  $("ovHint").classList.toggle("hidden", project.overlays!.length > 0);
  placePlayhead();
}

const overlayLabel = (o: Overlay) => o.kind === "text" ? (o.text || tr("Text")).split("\n")[0] : o.kind === "image" ? tr("Image") : o.mode === "pixelate" ? tr("Pixelate") : tr("Blur");

/** Timed blocks (layout changes, overlays): drag to move, drag the edges to trim, click to open. */
function renderBlocks(lane: HTMLElement, items: { id: string; start: number; end: number }[], cls: string, selId: string | null, label: (b: { id: string }) => string, kind: SelKind): void {
  lane.querySelectorAll(".zoom").forEach((n) => n.remove());
  const k = pps();
  for (const z of items) {
    const a = sourceToOutput(project, z.start);
    if (a === null) continue;
    const b = sourceToOutput(project, z.end) ?? a + (z.end - z.start);
    const el = document.createElement("div");
    el.className = `zoom ${cls}${z.id === selId ? " sel" : ""}`;
    el.dataset.id = z.id;
    el.style.left = `${a * k}px`;
    el.style.width = `${Math.max(24, (b - a) * k - 2)}px`;
    el.innerHTML = `<span class="handle l"></span><span class="lbl-t"></span><span class="handle r"></span>`;
    el.querySelector(".lbl-t")!.textContent = (b - a) * k > 44 ? label(z) : "";
    const pick = () => { selZoom = null; selClip = -1; selLayout = kind === "layout" ? z.id : null; selOverlay = kind === "overlay" ? z.id : null; };
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || (e.target as HTMLElement).classList.contains("handle")) return;
      pick();
      const s0 = z.start, e0 = z.end;
      drag(e, (ds) => { const len = e0 - s0; z.start = clamp(s0 + ds, 0, duration - len); z.end = z.start + len; });
    });
    const [hl, hr] = el.querySelectorAll<HTMLElement>(".handle");
    hl.addEventListener("pointerdown", (e) => { pick(); const s0 = z.start; drag(e, (ds) => { z.start = clamp(s0 + ds, 0, z.end - 0.4); }); });
    hr.addEventListener("pointerdown", (e) => { pick(); const e0 = z.end; drag(e, (ds) => { z.end = clamp(e0 + ds, z.start + 0.4, duration); }); });
    lane.append(el);
  }
}

/** Scrub from the ruler or an empty part of a lane; the playhead opens its head into a time readout. */
function scrub(e: PointerEvent): void {
  if (e.button !== 0) return;
  const target = e.target as HTMLElement;
  if (target.closest(".clip, .zoom")) return;
  if (target.closest(".lane") && !target.closest(".ruler")) select(null);
  const dock = document.querySelector(".dock")!;
  dock.classList.add("scrubbing");
  const seek = (ev: PointerEvent) => {
    const r = lanes.getBoundingClientRect();
    void seekOut((ev.clientX - r.left) / pps());
  };
  seek(e);
  const up = () => {
    dock.classList.remove("scrubbing");
    window.removeEventListener("pointermove", seek);
    window.removeEventListener("pointerup", up);
  };
  window.addEventListener("pointermove", seek);
  window.addEventListener("pointerup", up);
}

async function buildStrip(): Promise<void> {
  const src = rec.screen || rec.camera;
  if (!src) return;
  const v = makeVideo(src, true);
  await ready(v);
  const n = Math.min(40, Math.max(8, Math.round(duration / 1.5)));
  const th = 48, tw = Math.round(th * (rec.width / rec.height || 16 / 9));
  const c = document.createElement("canvas");
  c.width = tw * n;
  c.height = th;
  const g = c.getContext("2d")!;
  for (let i = 0; i < n; i++) {
    await seekTo(v, ((i + 0.5) / n) * duration);
    g.drawImage(v, i * tw, 0, tw, th);
  }
  URL.revokeObjectURL(v.src);
  strip = c.toDataURL("image/jpeg", 0.6);
  renderTimeline();
}

/** Decode the sound once and draw its loudness as bars, for the waveform on each clip. */
async function buildWave(): Promise<void> {
  const src = rec.screen && rec.mode !== "camera" ? rec.screen : rec.camera;
  if (!rec.hasAudio || !src) return;
  let data: AudioBuffer;
  try {
    const ctx = new OfflineAudioContext(1, 1, 44100);
    data = await ctx.decodeAudioData(await src.arrayBuffer());
  } catch {
    return; // no decodable sound: the clips simply show no waveform
  }
  const ch = data.getChannelData(0);
  const len = Math.min(data.duration, duration || data.duration);
  const bars = Math.max(20, Math.min(3000, Math.round(len * 25))); // 25 bars a second, capped
  const per = Math.max(1, Math.floor((len * data.sampleRate) / bars));
  const peaks = new Float32Array(bars);
  let max = 0;
  for (let i = 0; i < bars; i++) {
    let sum = 0, n = 0;
    const from = i * per;
    for (let j = 0; j < per; j += 4) { const v = ch[from + j] || 0; sum += v * v; n++; }
    peaks[i] = Math.sqrt(sum / Math.max(1, n)); // RMS reads closer to how loud it sounds than the peak
    max = Math.max(max, peaks[i]);
  }
  const H = 32, bw = 3;
  const c = document.createElement("canvas");
  c.width = bars * bw;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1667f2";
  for (let i = 0; i < bars; i++) {
    const h = max ? Math.max(1, (peaks[i] / max) * (H - 2)) : 1;
    g.fillRect(i * bw, (H - h) / 2, bw - 1, h);
  }
  wave = c.toDataURL("image/png");
  renderTimeline();
}

// ── Editing actions ──────────────────────────────────────────────────────────

function split(): void {
  const { t, clip } = outputToSource(project, outTime);
  const c = project.clips[clip];
  if (t - c.start < 0.2 || c.end - t < 0.2) return;
  edit(() => {
    project.clips.splice(clip, 1, { ...c, end: t }, { ...c, start: t });
    selClip = clip + 1;
    selZoom = null;
  });
}

const canDelete = () => !!selZoom || !!selLayout || !!selOverlay || (selClip >= 0 && project.clips.length > 1);

function removeSelected(): void {
  if (selLayout) {
    edit(() => { project.layouts = project.layouts!.filter((z) => z.id !== selLayout); selLayout = null; });
  } else if (selOverlay) {
    edit(() => { project.overlays = project.overlays!.filter((z) => z.id !== selOverlay); selOverlay = null; });
  } else if (selZoom) {
    edit(() => { project.zooms = project.zooms.filter((z) => z.id !== selZoom); selZoom = null; });
  } else if (selClip >= 0 && project.clips.length > 1) {
    edit(() => { project.clips.splice(selClip, 1); selClip = -1; });
    void seekOut(Math.min(outTime, totalLength(project)));
  }
}

/** At the very end there is nothing left to put an item on, so step back to the last three seconds. */
function leaveEnd(): void {
  if (totalLength(project) - outTime < 1) void seekOut(Math.max(0, totalLength(project) - 3));
}

function addZoom(): void {
  leaveEnd();
  const { t } = outputToSource(project, outTime);
  // Inside an existing zoom: open that one rather than stacking a second on top of it.
  const inside = project.zooms.find((q) => t >= q.start && t < q.end);
  if (inside) { select("zoom", inside.id); return; }
  // A new zoom stops where the next one begins, so blocks never overlap.
  const next = project.zooms.filter((q) => q.start > t).reduce((m, q) => Math.min(m, q.start), Infinity);
  const z: Zoom = { id: `z${Date.now()}`, start: t, end: Math.min(duration, t + 2.5, next), scale: 1.5, x: 0.5, y: 0.5 };
  if (z.end - z.start < 0.6) return;
  edit(() => {
    project.zoomEnabled = true;
    project.zooms.push(z);
    project.zooms.sort((a, b) => a.start - b.start);
    selZoom = z.id;
    selClip = -1;
  });
}

/** A free stretch of `items` starting at the playhead, up to `want` seconds long, or null. */
function freeSpan(items: { start: number; end: number }[], want: number): { start: number; end: number } | null {
  const { t } = outputToSource(project, outTime);
  if (items.some((q) => t >= q.start && t < q.end)) return null;
  const next = items.filter((q) => q.start > t).reduce((m, q) => Math.min(m, q.start), Infinity);
  const end = Math.min(duration, t + want, next);
  return end - t >= 0.6 ? { start: t, end } : null;
}

function addLayout(): void {
  leaveEnd();
  const { t } = outputToSource(project, outTime);
  const inside = project.layouts!.find((q) => t >= q.start && t < q.end);
  if (inside) { select("layout", inside.id); return; }
  const span = freeSpan(project.layouts!, 3);
  if (!span) return;
  // The first change is usually a full-camera intro; after that, the layout you're not using.
  const layout = project.camera.layout === "camera" ? "bubble" : "camera";
  const b: LayoutBlock = { id: `l${Date.now()}`, ...span, layout };
  edit(() => {
    project.camera.enabled = true;
    project.layouts!.push(b);
    project.layouts!.sort((x, y) => x.start - y.start);
    selLayout = b.id; selZoom = null; selClip = -1; selOverlay = null;
  });
}

function addOverlay(kind: Overlay["kind"], src?: string): void {
  leaveEnd();
  const { t } = outputToSource(project, outTime);
  const end = Math.min(duration, t + (kind === "blur" ? Math.max(3, duration - t) : 3));
  if (end - t < 0.4) return;
  const base = { id: `o${Date.now()}`, start: t, end, anim: kind === "blur" ? "none" as const : "fade" as const };
  const o: Overlay = kind === "text" ? { ...base, kind, x: 0.5, y: 0.82, w: 0, h: 0, text: tr("Your text"), style: "light", size: 5 }
    : kind === "image" ? { ...base, kind, x: 0.86, y: 0.14, w: 0.16, h: 0, src, opacity: 100 }
    : { ...base, kind, x: 0.35, y: 0.35, w: 0.3, h: 0.12, mode: "blur", strength: 60 };
  edit(() => {
    project.overlays!.push(o);
    project.overlays!.sort((x, y) => x.start - y.start);
    selOverlay = o.id; selZoom = null; selClip = -1; selLayout = null;
  });
  if (kind === "text") requestAnimationFrame(() => { const ta = $<HTMLTextAreaElement>("ovText"); ta.focus(); ta.select(); });
}

/** Read a picked image file as a data URL no larger than `max` pixels on its long side. */
async function readImage(file: File, max: number): Promise<string | null> {
  if (!file.type.startsWith("image/")) return null;
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (file.type === "image/svg+xml" || (img.naturalWidth <= max && img.naturalHeight <= max && file.size < 600_000)) {
      return await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result)); fr.onerror = () => r(null); fr.readAsDataURL(file); });
    }
    const k = max / Math.max(img.naturalWidth, img.naturalHeight);
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * Math.min(1, k));
    c.height = Math.round(img.naturalHeight * Math.min(1, k));
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    // Logos keep their transparency; photos are smaller as JPEG.
    return file.type === "image/png" || file.type === "image/webp" ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.88);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function pickFile(input: HTMLInputElement): Promise<File | null> {
  return new Promise((resolve) => {
    input.value = "";
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.click();
  });
}

async function addImageOverlay(): Promise<void> {
  const f = await pickFile($<HTMLInputElement>("ovFile"));
  if (!f) return;
  const src = await readImage(f, 1200);
  if (!src) return;
  imageFor(src);
  await loadImages({ ...project, overlays: [{ id: "", start: 0, end: 0, kind: "image", x: 0, y: 0, w: 0, h: 0, src }] });
  addOverlay("image", src);
}

const isEdited = () => project.clips.length !== 1 || project.clips[0].start > 0.01 || project.clips[0].end < duration - 0.01 || (project.clips[0].speed || 1) !== 1;

// ── Context menu on the lanes ────────────────────────────────────────────────

const ctxMenu = $("ctxMenu");
function closeMenus(): void {
  ctxMenu.classList.add("hidden");
  $("addMenu").classList.add("hidden");
  $("addBtn").setAttribute("aria-expanded", "false");
  $("exMenu").classList.add("hidden");
  $("exOptBtn").setAttribute("aria-expanded", "false");
}

lanes.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const target = e.target as HTMLElement;
  const r = lanes.getBoundingClientRect();
  const zoomEl = target.closest(".zoom");
  if (!zoomEl) void seekOut((e.clientX - r.left) / pps());
  const items: [string, string, () => void, boolean][] = [
    ["Add zoom at playhead", "Z", addZoom, true],
    ["Add text at playhead", "T", () => addOverlay("text"), true],
    ["Add blur box at playhead", "", () => addOverlay("blur"), !!rec.screen],
    ...(rec.camera && rec.screen ? [["Change camera layout here", "", addLayout, true] as [string, string, () => void, boolean]] : []),
    ["Split at playhead", "S", split, true],
    ["Delete selection", "⌫", removeSelected, canDelete()],
  ];
  ctxMenu.innerHTML = "";
  for (const [label, key, fn, enabled] of items) {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "menuitem");
    b.disabled = !enabled;
    b.innerHTML = "<span></span><kbd></kbd>";
    b.querySelector("kbd")!.textContent = key;
    b.querySelector("span")!.textContent = label;
    b.addEventListener("click", () => { closeMenus(); fn(); });
    ctxMenu.append(b);
  }
  ctxMenu.classList.remove("hidden");
  const mw = ctxMenu.offsetWidth, mh = ctxMenu.offsetHeight;
  ctxMenu.style.left = `${Math.min(e.clientX, innerWidth - mw - 8)}px`;
  // Open at the cursor and slide up only as far as the window needs, so the menu covers the lanes
  // it was opened on rather than the transport and time readout above them.
  ctxMenu.style.top = `${Math.max(8, Math.min(e.clientY, innerHeight - mh - 8))}px`;
  (ctxMenu.querySelector("button:not(:disabled)") as HTMLButtonElement | null)?.focus();
});

// ── Inspector ────────────────────────────────────────────────────────────────

const segs: (() => void)[] = [];

function seg(idEl: string, get: () => string, set: (v: string) => void): void {
  const el = $(idEl);
  el.querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.addEventListener("click", () => edit(() => set(b.dataset.v!))));
  segs.push(() => el.querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === get()))));
}

function slider(idEl: string, get: () => number, set: (v: number) => void, fmt: (v: number) => string): void {
  const input = $<HTMLInputElement>(idEl);
  const out = $(`${idEl}Out`);
  input.addEventListener("pointerdown", commit);
  input.addEventListener("keydown", commit);
  // The field behind a slider fills to show where the value sits in its range.
  const field = input.closest<HTMLElement>(".field");
  const fill = () => field?.style.setProperty("--p", `${((Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100}%`);
  input.addEventListener("input", () => { set(Number(input.value)); out.textContent = fmt(Number(input.value)); fill(); draw(); applyAudio(); renderTimeline(); drawPad(); });
  input.addEventListener("change", changed);
  segs.push(() => { input.value = String(get()); out.textContent = fmt(get()); fill(); });
}

function toggle(idEl: string, get: () => boolean, set: (v: boolean) => void): void {
  const input = $<HTMLInputElement>(idEl);
  input.addEventListener("change", () => edit(() => set(input.checked)));
  segs.push(() => {
    input.checked = get();
    input.closest(".sec")!.classList.toggle("off", !get());
  });
}

// Folded sections are remembered across recordings.
const FOLD_KEY = "gfStudioFolded";
function folded(): string[] {
  try { return JSON.parse(localStorage.getItem(FOLD_KEY) || "[]"); } catch { return []; }
}
function initFolding(): void {
  const f = folded();
  document.querySelectorAll<HTMLElement>(".sec[data-sec]").forEach((sec) => {
    const name = sec.dataset.sec!;
    sec.classList.toggle("open", !f.includes(name));
    sec.querySelectorAll("[data-fold]").forEach((b) => b.addEventListener("click", () => {
      const open = sec.classList.toggle("open");
      const list = folded().filter((n) => n !== name);
      if (!open) list.push(name);
      try { localStorage.setItem(FOLD_KEY, JSON.stringify(list)); } catch { /* storage off */ }
      sec.querySelector(".chev")!.setAttribute("aria-label", tr(open ? "Collapse {name}" : "Expand {name}", { name: tr(name) }));
    }));
  });
}

const LAYOUT_NAMES: Record<string, string> = { bubble: "Bubble", circle: "Circle", split: "Split", camera: "Camera only", screen: "Screen only" };
const CORNER_NAMES: Record<string, string> = { tl: "Top left", tr: "Top right", bl: "Bottom left", br: "Bottom right" };
const isDefaultFrame = () => project.padding === 6 && project.corners === 2 && project.shadow === 45;

function initPanel(): void {
  const bgGrid = $("bgGrid");
  for (const b of BACKGROUNDS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sw";
    btn.title = b.name;
    btn.setAttribute("aria-label", tr("{name} background", { name: b.name }));
    btn.style.background = b.css;
    btn.dataset.v = b.id;
    // Hovering a background previews it on the stage.
    btn.addEventListener("pointerenter", () => { previewBg = b.id; draw(); });
    btn.addEventListener("pointerleave", () => { previewBg = null; draw(); });
    bgGrid.append(btn);
  }
  seg("bgGrid", () => project.background, (v) => { project.background = v; previewBg = null; });
  // Your own picture: the last tile opens a file picker, and shows the picture once you have one.
  const own = document.createElement("button");
  own.type = "button";
  own.className = "sw add";
  own.id = "bgOwn";
  own.title = tr("Your own image");
  own.setAttribute("aria-label", tr("Use your own image as the background"));
  own.innerHTML = `<i class="gf-icon" data-icon="image" data-size="16"></i>`;
  own.querySelector("i")!.outerHTML = ICONS.image.replace("<svg ", '<svg width="16" height="16" aria-hidden="true" ');
  own.addEventListener("click", async () => {
    // With a picture already chosen, the first click selects it; picking a new one is a second click.
    if (project.bgImage && project.background !== "image") { edit(() => { project.background = "image"; }); return; }
    const f = await pickFile($<HTMLInputElement>("bgFile"));
    if (!f) return;
    const src = await readImage(f, 2400);
    if (!src) return;
    imageFor(src);
    await loadImages({ ...project, background: "image", bgImage: src });
    edit(() => { project.bgImage = src; project.background = "image"; });
  });
  bgGrid.append(own);
  segs.push(() => {
    own.setAttribute("aria-pressed", String(project.background === "image"));
    own.style.background = project.bgImage ? `center / cover url("${project.bgImage}")` : "";
    own.classList.toggle("add", !project.bgImage);
    own.style.color = project.bgImage ? "transparent" : "";
  });
  $<HTMLInputElement>("lookDefault").addEventListener("change", async (e) => {
    const on = (e.target as HTMLInputElement).checked;
    defaultLook = on ? lookOf(project) : null;
    try {
      if (defaultLook) await chrome.storage.local.set({ [DEFAULT_LOOK_KEY]: defaultLook });
      else await chrome.storage.local.remove(DEFAULT_LOOK_KEY);
    } catch { /* storage off */ }
  });
  segs.push(() => { $<HTMLInputElement>("lookDefault").checked = !!defaultLook && sameLook(defaultLook, project); });

  const cur = () => project.cursor!;
  for (const [idEl, key] of [["curClicks", "clicks"], ["curHighlight", "highlight"], ["curKeys", "keys"]] as const) {
    const box = $<HTMLInputElement>(idEl);
    box.addEventListener("change", () => edit(() => { cur()[key] = box.checked; }));
    segs.push(() => { box.checked = cur()[key]; });
  }
  $("autoZoomBtn").addEventListener("click", () => {
    const ev = evs();
    if (!ev) return;
    edit(() => {
      const mine = project.zooms.filter((z) => !z.auto);
      project.zooms = [...mine, ...autoZooms(ev, duration, mine)].sort((a, b) => a.start - b.start);
      project.zoomEnabled = true;
    });
  });
  const zoomFollow = $<HTMLInputElement>("zoomFollow");
  zoomFollow.addEventListener("change", () => edit(() => { const z = project.zooms.find((q) => q.id === selZoom); if (z) z.follow = zoomFollow.checked; }));
  segs.push(() => { zoomFollow.checked = !!project.zooms.find((q) => q.id === selZoom)?.follow; });

  toggle("fadeOn", () => project.transition!.kind === "fade", (v) => { project.transition!.kind = v ? "fade" : "none"; });
  slider("fadeLen", () => project.transition!.duration, (v) => { project.transition!.duration = v; }, (v) => `${v.toFixed(1)} s`);

  const selL = () => project.layouts!.find((z) => z.id === selLayout);
  seg("laySeg", () => selL()?.layout ?? "", (v) => { const b = selL(); if (b) b.layout = v as LayoutBlock["layout"]; });
  $("layDel").addEventListener("click", removeSelected);
  $("layBack").addEventListener("click", () => select(null));

  const selO = () => project.overlays!.find((z) => z.id === selOverlay);
  const ta = $<HTMLTextAreaElement>("ovText");
  ta.addEventListener("focus", commit);
  ta.addEventListener("input", () => { const o = selO(); if (o) { o.text = ta.value; draw(); renderTimeline(); } });
  ta.addEventListener("change", changed);
  segs.push(() => { const o = selO(); if (o && document.activeElement !== ta) ta.value = o.text ?? ""; });
  seg("ovStyleSeg", () => selO()?.style ?? "light", (v) => { const o = selO(); if (o) o.style = v as Overlay["style"]; });
  slider("ovSize", () => selO()?.size ?? 5, (v) => { const o = selO(); if (o) o.size = v; }, (v) => `${v}%`);
  slider("ovWidth", () => Math.round((selO()?.w ?? 0.16) * 100), (v) => { const o = selO(); if (o) o.w = v / 100; }, (v) => `${v}%`);
  slider("ovOpacity", () => selO()?.opacity ?? 100, (v) => { const o = selO(); if (o) o.opacity = v; }, (v) => `${v}%`);
  seg("ovModeSeg", () => selO()?.mode ?? "blur", (v) => { const o = selO(); if (o) o.mode = v as Overlay["mode"]; });
  slider("ovStrength", () => selO()?.strength ?? 60, (v) => { const o = selO(); if (o) o.strength = v; }, (v) => `${v}%`);
  seg("ovAnimSeg", () => selO()?.anim ?? "fade", (v) => { const o = selO(); if (o) o.anim = v as Overlay["anim"]; });
  $("ovReplace").addEventListener("click", async () => {
    const f = await pickFile($<HTMLInputElement>("ovFile"));
    const o = selO();
    if (!f || !o) return;
    const src = await readImage(f, 1200);
    if (!src) return;
    imageFor(src);
    await loadImages({ ...project, overlays: [{ ...o, src }] });
    edit(() => { o.src = src; });
  });
  $("ovDel").addEventListener("click", removeSelected);
  $("ovBack").addEventListener("click", () => select(null));
  initStageDrag();
  seg("canvasSeg", () => project.canvas, (v) => { project.canvas = v as Project["canvas"]; });
  slider("padding", () => project.padding, (v) => { project.padding = v; }, (v) => `${v}%`);
  slider("corners", () => project.corners, (v) => { project.corners = v; }, (v) => `${v}%`);
  slider("shadow", () => project.shadow, (v) => { project.shadow = v; }, (v) => `${v}%`);
  $("frameReset").addEventListener("click", () => edit(() => { project.padding = 6; project.corners = 2; project.shadow = 45; }));

  toggle("camOn", () => project.camera.enabled, (v) => { project.camera.enabled = v; });
  seg("layoutGrid", () => project.camera.layout, (v) => { project.camera.layout = v as Project["camera"]["layout"]; project.camera.enabled = true; });
  seg("cornerSeg", () => project.camera.corner, (v) => { project.camera.corner = v as Project["camera"]["corner"]; });
  seg("shapeSeg", () => project.camera.shape, (v) => { project.camera.shape = v as Project["camera"]["shape"]; });
  slider("camSize", () => project.camera.size, (v) => { project.camera.size = v; }, (v) => `${v}%`);
  slider("camRound", () => project.camera.rounding, (v) => { project.camera.rounding = v; }, (v) => `${v}%`);
  slider("camShrink", () => project.camera.shrink ?? 30, (v) => { project.camera.shrink = v; }, (v) => `${v}%`);
  const sp = () => project.camera.split!;
  seg("splitSideSeg", () => sp().side, (v) => { sp().side = v as "left" | "right"; });
  seg("splitScreenSeg", () => sp().screen, (v) => { sp().screen = v as "fit" | "fill"; });
  slider("splitWidth", () => sp().width, (v) => { sp().width = v; }, (v) => `${v}%`);
  slider("splitSpacing", () => sp().spacing, (v) => { sp().spacing = v; }, (v) => `${v}%`);
  slider("splitRound", () => project.camera.rounding, (v) => { project.camera.rounding = v; }, (v) => `${v}%`);

  toggle("zoomOn", () => project.zoomEnabled !== false, (v) => { project.zoomEnabled = v; });
  $("zoomAdd").addEventListener("click", addZoom);
  toggle("audioOn", () => project.audio!.enabled, (v) => { project.audio!.enabled = v; renderTimeline(); });
  $("audioEye").addEventListener("click", () => edit(() => { project.audio!.enabled = !project.audio!.enabled; }));
  $("videoEye").addEventListener("click", () => edit(() => { project.videoHidden = !project.videoHidden; }));
  slider("volume", () => project.audio!.volume, (v) => { project.audio!.volume = v; }, (v) => `${v}%`);

  const selZ = () => project.zooms.find((z) => z.id === selZoom);
  slider("zoomScale", () => selZ()?.scale ?? 1.5, (v) => { const z = selZ(); if (z) z.scale = v; }, (v) => `${v.toFixed(2)}×`);
  $("zoomDel").addEventListener("click", removeSelected);
  $("zoomBack").addEventListener("click", () => select(null));
  seg("speedSeg", () => String(project.clips[selClip]?.speed || 1), (v) => {
    const c = project.clips[selClip];
    if (c) { if (Number(v) === 1) delete c.speed; else c.speed = Number(v); }
    setRate(curClip);
  });
  $("clipSplit").addEventListener("click", split);
  $("clipDel").addEventListener("click", removeSelected);
  $("clipBack").addEventListener("click", () => select(null));

  seg("fmtSeg", () => project.export.format, (v) => { project.export.format = v as "mp4" | "webm"; });
  seg("qSeg", () => String(project.export.quality), (v) => { project.export.quality = Number(v) as 720 | 1080 | 0; });
  seg("fpsSeg", () => String(project.export.fps), (v) => { project.export.fps = Number(v) as 30 | 60; });
  const ask = $<HTMLInputElement>("askName");
  ask.addEventListener("change", () => setAskForName(ask.checked));
  segs.push(() => { ask.checked = askForName(); });
  initExportDialog();
  initFolding();
  initDockResize();
  initPad();
}

function syncPanel(): void {
  segs.forEach((f) => f());
  const hasBoth = !!(rec.camera && rec.screen);
  // Camera-only recordings have nothing to lay out. Screen-only ones explain how to add a camera.
  $("camSec").classList.toggle("hidden", !rec.screen);
  $("camNone").classList.toggle("hidden", hasBoth);
  $("camBody").style.display = hasBoth ? "flex" : "none";
  $("camOn").closest<HTMLElement>(".tog")!.classList.toggle("hidden", !hasBoth);
  // "Camera off" folds the controls away; with no camera at all, keep the note visible instead.
  if (!hasBoth) $("camSec").classList.remove("off");
  $("audioSec").classList.toggle("hidden", !rec.hasAudio);
  const lay = project.camera.layout;
  $("bubbleOpts").style.display = lay === "bubble" || lay === "circle" ? "flex" : "none";
  $("shapeWrap").style.visibility = lay === "circle" ? "hidden" : "";
  $("camRoundField").classList.toggle("hidden", lay === "circle");
  $("splitOpts").style.display = lay === "split" ? "flex" : "none";
  $("frameReset").classList.toggle("hidden", isDefaultFrame());
  $("frameSum").textContent = `${BACKGROUNDS.find((b) => b.id === project.background)?.name ?? ""} · ${project.padding}%`;
  $("camSum").textContent = !hasBoth ? tr("No camera") : !project.camera.enabled ? "" : `${tr(LAYOUT_NAMES[lay])}${lay === "bubble" || lay === "circle" ? ` · ${tr(CORNER_NAMES[project.camera.corner])}` : lay === "split" ? ` · ${project.camera.split!.side === "left" ? "Left" : "Right"}` : ""}`;
  $("zoomSum").textContent = project.zoomEnabled !== false ? tr(project.zooms.length === 1 ? "{n} zoom" : "{n} zooms", { n: project.zooms.length }) : "";
  $("audioSum").textContent = project.audio!.enabled ? `${project.audio!.volume}%` : "";

  // Which page the inspector shows: a selected zoom or clip wins over the look.
  const z = project.zooms.find((q) => q.id === selZoom);
  const lb = project.layouts!.find((q) => q.id === selLayout);
  const ov = project.overlays!.find((q) => q.id === selOverlay);
  const page = z ? "zoomPage" : lb ? "layPage" : ov ? "ovPage" : selClip >= 0 ? "clipPage" : "lookPage";
  for (const p of ["lookPage", "zoomPage", "layPage", "ovPage", "clipPage"]) $(p).classList.toggle("hidden", p !== page);
  const timing = (b: { start: number; end: number }) => {
    const a = sourceToOutput(project, b.start) ?? 0, e = sourceToOutput(project, b.end) ?? a;
    return `${formatTime(a, true)} · ${(e - a).toFixed(1)} s`;
  };
  if (lb) $("layTiming").textContent = timing(lb);
  if (ov) {
    $("ovTiming").textContent = timing(ov);
    $("ovTitle").textContent = tr(ov.kind === "text" ? "Text" : ov.kind === "image" ? "Image" : "Blur box");
    $("ovTextOpts").style.display = ov.kind === "text" ? "flex" : "none";
    $("ovImageOpts").style.display = ov.kind === "image" ? "flex" : "none";
    $("ovBlurOpts").style.display = ov.kind === "blur" ? "flex" : "none";
    $("ovAnimOpts").style.display = ov.kind === "blur" ? "none" : "flex";
    $("ovHelp").textContent = tr(ov.kind === "blur" ? "Drag the box on the video over what to hide; drag the corner square to resize. It stays put when you zoom." : "Drag it on the video to move it; drag the corner square to resize.");
  }
  const ev = evs();
  $("curSec").classList.toggle("hidden", !ev);
  $("followRow").classList.toggle("hidden", !ev?.moves.length);
  if (ev) {
    const autos = project.zooms.filter((z) => z.auto).length;
    $("curSum").textContent = tr(ev.clicks.length === 1 ? "{n} click" : "{n} clicks", { n: ev.clicks.length });
    const clicks = tr(ev.clicks.length === 1 ? "{n} click" : "{n} clicks", { n: ev.clicks.length });
    const keys = tr(ev.keys.length === 1 ? "{n} shortcut" : "{n} shortcuts", { n: ev.keys.length });
    $("curNote").textContent = tr("Recorded in the tab: {clicks} and {keys}. Typing is never recorded.", { clicks, keys });
    $<HTMLButtonElement>("autoZoomBtn").disabled = !ev.clicks.length;
    $("autoZoomBtn").lastChild!.textContent = tr(autos ? "Redo auto zoom ({n})" : "Auto zoom on clicks", { n: autos });
  }
  // The layout lane only means something with both a screen and a camera.
  const both = !!(rec.camera && rec.screen);
  layLane.classList.toggle("hidden", !both);
  $("gLay").classList.toggle("hidden", !both);
  $("cutSum").textContent = project.transition!.kind === "fade" ? `${project.transition!.duration.toFixed(1)} s` : "";
  $("cutSec").classList.toggle("hidden", project.clips.length < 2 && project.transition!.kind !== "fade");
  if (z) {
    const a = sourceToOutput(project, z.start) ?? 0, b = sourceToOutput(project, z.end) ?? a;
    $("zoomTiming").textContent = `${formatTime(a, true)} · ${(b - a).toFixed(1)} s`;
    drawPad();
  }
  if (selClip >= 0) {
    const c = project.clips[selClip];
    $("clipTiming").textContent = `${formatTime(clipLength(c), true)}${(c.speed || 1) !== 1 ? tr(" at {x}×", { x: c.speed! }) : ""}`;
    $<HTMLButtonElement>("clipDel").disabled = project.clips.length < 2;
  }

  $<HTMLButtonElement>("undoBtn").disabled = !undo.length;
  $<HTMLButtonElement>("redoBtn").disabled = !redo.length;
  $("delBtn").classList.toggle("on", canDelete());
  $("resetBtn").classList.toggle("on", isEdited());
  renderStatus();
  renderStyles();
}

// ── Timeline height: drag the top edge of the dock, remembered across recordings ──

const DOCK_KEY = "gfStudioDockClip";
function initDockResize(): void {
  const dock = $("dock"), grip = $("dockGrip");
  const apply = (clipH: number) => {
    const h = clamp(Math.round(clipH), 56, 160);
    dock.style.setProperty("--clip-h", `${h}px`);
    dock.style.setProperty("--zoom-h", `${Math.round(h * 0.6)}px`);
    grip.setAttribute("aria-valuenow", String(h));
    requestAnimationFrame(() => { renderTimeline(); draw(); });
    return h;
  };
  let current = 72;
  try { current = Number(localStorage.getItem(DOCK_KEY)) || 72; } catch { /* storage off */ }
  current = apply(current);
  const save = () => { try { localStorage.setItem(DOCK_KEY, String(current)); } catch { /* storage off */ } };
  grip.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    dock.classList.add("resizing");
    const y0 = e.clientY, h0 = current;
    // The clip lane takes 1 part and the zoom lane 0.6, so the dock grows 1.6× the lane change.
    const move = (ev: PointerEvent) => { current = apply(h0 + (y0 - ev.clientY) / 1.6); };
    const up = () => { dock.classList.remove("resizing"); grip.removeEventListener("pointermove", move); grip.removeEventListener("pointerup", up); save(); };
    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", up);
  });
  grip.addEventListener("dblclick", () => { current = apply(72); save(); });
  grip.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    e.stopPropagation();
    current = apply(current + (e.key === "ArrowUp" ? 8 : -8));
    save();
  });
}

// ── Zoom target pad ──────────────────────────────────────────────────────────

let padImage = "";
function initPad(): void {
  const pad = $("zoomPad");
  pad.style.aspectRatio = `${rec.width || 16} / ${rec.height || 10}`;
  const set = (e: PointerEvent) => {
    const z = project.zooms.find((q) => q.id === selZoom);
    if (!z) return;
    const r = pad.getBoundingClientRect();
    z.x = clamp((e.clientX - r.left) / r.width, 0, 1);
    z.y = clamp((e.clientY - r.top) / r.height, 0, 1);
    drawPad();
    draw();
  };
  pad.addEventListener("pointerdown", (e) => {
    commit();
    pad.setPointerCapture(e.pointerId);
    set(e);
    const move = (ev: PointerEvent) => set(ev);
    const up = () => { pad.removeEventListener("pointermove", move); pad.removeEventListener("pointerup", up); changed(); };
    pad.addEventListener("pointermove", move);
    pad.addEventListener("pointerup", up);
  });
  pad.addEventListener("keydown", (e) => {
    const z = project.zooms.find((q) => q.id === selZoom);
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!z || !d) return;
    e.preventDefault();
    e.stopPropagation();
    edit(() => { z.x = clamp(z.x + d[0] * 0.02, 0, 1); z.y = clamp(z.y + d[1] * 0.02, 0, 1); });
  });
}

/** The dot is the subject; the box is the part of the screen still in view at this zoom. */
function drawPad(): void {
  const z = project.zooms.find((q) => q.id === selZoom);
  if (!z) return;
  const pad = $("zoomPad");
  const src = screenV || cameraV;
  if (src && src.videoWidth && !padImage) {
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = Math.round(320 * (src.videoHeight / src.videoWidth));
    c.getContext("2d")!.drawImage(src, 0, 0, c.width, c.height);
    padImage = c.toDataURL("image/jpeg", 0.7);
    pad.style.backgroundImage = `url("${padImage}")`;
  }
  const w = 1 / z.scale, h = 1 / z.scale;
  const x = clamp(z.x - w / 2, 0, 1 - w), y = clamp(z.y - h / 2, 0, 1 - h);
  Object.assign($("padArea").style, { left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` });
  Object.assign($("padDot").style, { left: `${z.x * 100}%`, top: `${z.y * 100}%` });
  pad.setAttribute("aria-valuetext", `${Math.round(z.x * 100)}% across, ${Math.round(z.y * 100)}% down`);
}

// ── Saved styles: thumbnails of this recording wearing each look ─────────────

interface SavedStyle { id: string; name: string; look: Look; builtIn?: boolean }
const STYLE_KEY = "gfVideoStyles";
const BUILT_IN: SavedStyle[] = [
  { id: "default", name: "Default", builtIn: true, look: { canvas: "original", background: "blue-skies", padding: 6, corners: 2, shadow: 45, camera: null as never } },
  { id: "clean", name: "Clean", builtIn: true, look: { canvas: "original", background: "white", padding: 8, corners: 3, shadow: 30, camera: null as never } },
  { id: "night", name: "Night", builtIn: true, look: { canvas: "original", background: "midnight", padding: 6, corners: 2, shadow: 70, camera: null as never } },
  { id: "social", name: "Social", builtIn: true, look: { canvas: "9:16", background: "sunset", padding: 5, corners: 3, shadow: 50, camera: null as never } },
];
let saved: SavedStyle[] = [];
let stylesKey = "";

async function loadStyles(): Promise<void> {
  try {
    const got = await chrome.storage.local.get(STYLE_KEY);
    saved = Array.isArray(got[STYLE_KEY]) ? got[STYLE_KEY] : [];
  } catch { saved = []; }
}
const storeStyles = () => chrome.storage.local.set({ [STYLE_KEY]: saved }).catch(() => {});

const lookOf = (p: Project): Look => ({ canvas: p.canvas, background: p.background, padding: p.padding, corners: p.corners, shadow: p.shadow, camera: { ...p.camera }, ...(p.background === "image" ? { bgImage: p.bgImage } : {}) });
const sameLook = (a: Look, p: Project) => a.canvas === p.canvas && a.background === p.background && a.padding === p.padding && a.corners === p.corners && a.shadow === p.shadow && (a.background !== "image" || a.bgImage === p.bgImage);

/** The look new recordings open with, if you chose one. */
const DEFAULT_LOOK_KEY = "gfVideoDefaultLook";
let defaultLook: Look | null = null;
async function loadDefaultLook(): Promise<void> {
  try { defaultLook = ((await chrome.storage.local.get(DEFAULT_LOOK_KEY))[DEFAULT_LOOK_KEY] as Look | undefined) ?? null; } catch { defaultLook = null; }
}

function applyLook(l: Look): void {
  edit(() => {
    Object.assign(project, { canvas: l.canvas, background: l.background, padding: l.padding, corners: l.corners, shadow: l.shadow });
    if (l.bgImage) project.bgImage = l.bgImage;
    if (l.camera && rec.camera && rec.screen) project.camera = { ...l.camera, enabled: project.camera.enabled };
  });
}

function renderStyles(): void {
  const all = [...BUILT_IN, ...saved];
  const key = JSON.stringify([all.map((s) => s.id), lookOf(project), master.currentTime.toFixed(1)]);
  if (key === stylesKey) return;
  stylesKey = key;
  const box = $("styles");
  box.innerHTML = "";
  for (const s of all) {
    const b = document.createElement("div");
    b.className = `style${sameLook(s.look, project) ? " on" : ""}`;
    b.innerHTML = `<button type="button" style="all:unset;cursor:pointer;display:flex;flex-direction:column;gap:4px"><canvas width="152" height="96"></canvas><span></span></button>`;
    b.querySelector("span")!.textContent = s.name;
    if (!s.builtIn) {
      const x = document.createElement("button");
      x.className = "x";
      x.type = "button";
      x.textContent = "✕";
      x.setAttribute("aria-label", `Delete style ${s.name}`); // the name is typed by the person: never put it in HTML
      b.append(x);
    }
    b.firstElementChild!.setAttribute("aria-label", tr("Apply style {name}", { name: tr(s.name) }));
    const cv = b.querySelector("canvas")!;
    const p: Project = { ...project, ...s.look, camera: s.look.camera && rec.camera && rec.screen ? { ...s.look.camera, enabled: project.camera.enabled } : project.camera, zooms: [] };
    const { w, h } = canvasSize(p, rec.width, rec.height, 96);
    const g = cv.getContext("2d")!;
    g.fillStyle = "#fff0";
    g.clearRect(0, 0, 152, 96);
    const scale = Math.min(152 / w, 96 / h);
    g.save();
    g.translate((152 - w * scale) / 2, (96 - h * scale) / 2);
    g.scale(scale, scale);
    compose(g, w, h, p, screenV, cameraV, master.currentTime);
    g.restore();
    b.firstElementChild!.addEventListener("click", () => applyLook(s.look));
    b.querySelector(".x")?.addEventListener("click", async (e) => {
      e.stopPropagation();
      saved = saved.filter((q) => q.id !== s.id);
      await storeStyles();
      stylesKey = "";
      renderStyles();
    });
    box.append(b);
  }
  const add = document.createElement("div");
  add.className = "style";
  add.innerHTML = `<button type="button" style="all:unset;cursor:pointer;display:flex;flex-direction:column;gap:4px" aria-label="Save the current look as a style"><span class="newtile"><i class="gf-icon" data-icon="add" data-size="18"></i></span><span>Save style</span></button>`;
  add.querySelector(".newtile")!.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
  add.firstElementChild!.addEventListener("click", async () => {
    const n = saved.length + 1;
    saved.push({ id: `s${Date.now()}`, name: `Style ${n}`, look: lookOf(project) });
    await storeStyles();
    stylesKey = "";
    renderStyles();
    $("styles").scrollLeft = 1e6;
  });
  box.append(add);
}

// ── Export: render the edit in real time to a canvas stream ─────────────────

let exporting = false;
let cancelExport = false;
let lastDownload: number | null = null;
let statusOverride = "";
/** Which exporter ran last ("fast" or "realtime"); kept on <body data-export-path> for support and tests. */
let lastExportPath = "";

function renderStatus(): void {
  if (exporting) $("xLeft").textContent = statusOverride;
  if (statusOverride) { $("status").textContent = statusOverride; return; }
  const short = project.export.quality || Math.min(rec.width, rec.height);
  const { w, h } = canvasSize(project, rec.width, rec.height, short);
  $("status").textContent = `${project.export.format.toUpperCase()} · ${w}×${h} · ${project.export.fps} fps · ${formatTime(totalLength(project))}`;
}

function pickExportType(fmt: "mp4" | "webm"): { type: string; ext: string } {
  const mp4 = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4"];
  const webm = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  for (const t of fmt === "mp4" ? [...mp4, ...webm] : webm) if (MediaRecorder.isTypeSupported(t)) return { type: t, ext: t.startsWith("video/mp4") ? "mp4" : "webm" };
  return { type: "", ext: "webm" };
}

function setProgress(f: number): void {
  const pct = Math.round(clamp(f, 0, 1) * 100);
  $("exFill").style.transform = `scaleX(${clamp(f, 0, 1)})`;
  $("exLab").textContent = tr("Exporting {n}%", { n: pct });
  $("xBar").style.width = `${pct}%`;
  $("xPct").textContent = `${pct}%`;
}

/** Export: with "Show these options every time" on, the dialog comes first; otherwise go straight on. */
async function exportVideo(): Promise<void> {
  if (exporting) { cancelExport = true; return; }
  if (askForName()) { openExportDialog(); return; }
  await runExport(defaultBase());
}

async function runExport(base: string): Promise<void> {
  exportBase = base;
  pause();
  closeMenus();
  exporting = true;
  cancelExport = false;
  const cap = $("exportBtn");
  cap.classList.remove("done");
  cap.classList.add("run");
  $("showBtn").classList.add("hidden");
  const short = project.export.quality || Math.min(rec.width, rec.height);
  const { w, h } = canvasSize(project, rec.width, rec.height, short);

  await loadImages(project);
  // Fast path: decode, paint and encode without playing the video. Falls back to real time below.
  setProgress(0);
  const fastStart = performance.now();
  try {
    const res = await fastExport({
      rec, project, width: w, height: h,
      cancelled: () => cancelExport,
      onProgress: (f) => {
        setProgress(f);
        const el = (performance.now() - fastStart) / 1000;
        statusOverride = f > 0.02 ? tr("{time} left", { time: formatTime(Math.max(0, (el / f) * (1 - f))) }) : tr("Exporting…");
        renderStatus();
      },
    });
    if (!res) { statusOverride = "Export cancelled"; finishExport(false); return; }
    const name = await saveExport(res.blob, res.ext);
    if (name === null) { statusOverride = tr("Export not saved"); finishExport(false); return; }
    statusOverride = tr("Saved {name}", { name });
    lastExportPath = "fast";
    document.body.dataset.exportPath = lastExportPath;
    finishExport(true);
    return;
  } catch (err) {
    if (cancelExport) { statusOverride = "Export cancelled"; finishExport(false); return; }
    if (!(err instanceof FastExportUnsupported)) console.warn("Fast export failed, using real-time export", err);
    document.body.dataset.exportFallback = (err as Error)?.message || String(err);
  }
  lastExportPath = "realtime";
  document.body.dataset.exportPath = lastExportPath;

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const octx = out.getContext("2d")!;
  // Fresh elements: an element can feed Web Audio only once.
  const sv = rec.screen ? makeVideo(rec.screen, false) : null;
  const cv = rec.camera ? makeVideo(rec.camera, !!rec.screen) : null;
  const m = (sv || cv)!;
  const extra = cv && cv !== m ? [cv] : [];
  await Promise.all([sv, cv].filter(Boolean).map((v) => ready(v!)));

  const stream = out.captureStream(project.export.fps);
  let ac: AudioContext | null = null;
  if (rec.hasAudio && project.audio!.enabled) {
    ac = new AudioContext();
    const dest = ac.createMediaStreamDestination();
    const gain = ac.createGain();
    gain.gain.value = project.audio!.volume / 100;
    ac.createMediaElementSource(m).connect(gain).connect(dest);
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
  } else {
    m.muted = true;
  }
  const { type, ext } = pickExportType(project.export.format);
  const mr = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: w * h * project.export.fps * 0.12 });
  const chunks: Blob[] = [];
  mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };

  const total = totalLength(project);
  let done = 0;
  setProgress(0);
  let ok = false;

  try {
    for (const c of project.clips) {
      if (cancelExport) break;
      const sp = c.speed || 1;
      await Promise.all([m, ...extra].map((v) => seekTo(v, c.start)));
      [m, ...extra].forEach((v) => { v.playbackRate = sp; });
      compose(octx, w, h, project, sv, cv, m.currentTime, { out: done, events: evs() });
      if (mr.state === "inactive") mr.start(1000); else mr.resume();
      await Promise.all([m, ...extra].map((v) => v.play()));
      await new Promise<void>((resolve) => {
        // Recorded WebM often ends a little before the measured duration, and frame
        // callbacks stop when it does, so a clip also ends on "ended" or when time stalls.
        let finished = false;
        let lastT = -1;
        let stalledSince = 0;
        const finish = () => {
          if (finished) return;
          finished = true;
          clearInterval(watchdog);
          m.removeEventListener("ended", finish);
          resolve();
        };
        const watchdog = window.setInterval(() => {
          if (m.currentTime !== lastT) { lastT = m.currentTime; stalledSince = performance.now(); return; }
          if (performance.now() - stalledSince > 1500) finish();
        }, 250);
        m.addEventListener("ended", finish);
        const tick = () => {
          if (finished) return;
          if (cancelExport || m.currentTime >= c.end - 0.005 || m.ended) return finish();
          for (const v of extra) if (Math.abs(v.currentTime - m.currentTime) > 0.12) v.currentTime = m.currentTime;
          const at = done + (m.currentTime - c.start) / sp;
          compose(octx, w, h, project, sv, cv, m.currentTime, { out: at, events: evs() });
          setProgress(at / total);
          statusOverride = tr("{time} left · keep this tab open", { time: formatTime(Math.max(0, total - at)) });
          renderStatus();
          requestAnimationFrame(tick);
        };
        tick();
      });
      [m, ...extra].forEach((v) => v.pause());
      if (mr.state === "recording") mr.pause();
      done += clipLength(c);
    }
    const stopped = new Promise((r) => { mr.onstop = r; });
    if (mr.state !== "inactive") mr.stop();
    await stopped;
    if (!cancelExport) {
      const blob = new Blob(chunks, { type: type || "video/webm" });
      const name = await saveExport(blob, ext);
      if (name === null) statusOverride = tr("Export not saved");
      else { statusOverride = tr("Saved {name}", { name }); ok = true; }
    } else {
      statusOverride = "Export cancelled";
    }
  } catch (err) {
    statusOverride = tr("Export failed: {msg}. Try WebM or a lower resolution.", { msg: (err as Error).message || "unknown error" });
  } finally {
    void ac?.close();
    [sv, cv].forEach((v) => { if (v) { v.pause(); URL.revokeObjectURL(v.src); } });
    finishExport(ok);
  }
}

// ── The export dialog ────────────────────────────────────────────────────────

const ASK_KEY = "gfExportAskName";
const askForName = () => { try { return localStorage.getItem(ASK_KEY) !== "0"; } catch { return true; } };
const setAskForName = (on: boolean) => { try { localStorage.setItem(ASK_KEY, on ? "1" : "0"); } catch { /* storage off */ } };

/** A file name the OS accepts: no path characters, no trailing dots or spaces, not too long. */
const cleanName = (s: string) => s.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-").replace(/\s+/g, " ").trim().replace(/[. ]+$/, "").slice(0, 120);
const defaultBase = () => cleanName(rec.title.replace(/·/g, "-")) || "GoFully recording";
/** The name (without extension) the running export is saved under. */
let exportBase = "";

/** Save the export under the chosen name, and keep that name as the recording's title. */
async function saveExport(blob: Blob, ext: string): Promise<string | null> {
  const base = exportBase || defaultBase();
  const name = `${base}.${ext}`;
  lastDownload = await download(blob, name);
  if (base !== defaultBase()) {
    rec.title = base;
    $("recTitle").textContent = base;
    document.title = `${base} · GoFully`;
    void renameRecording(rec.id, base);
  }
  return name;
}

const dlg = () => $("exportDialog");
const dialogOpen = () => !dlg().classList.contains("hidden");

function exportState(state: "setup" | "run" | "done"): void {
  $("xSetup").classList.toggle("hidden", state !== "setup");
  $("xRun").classList.toggle("hidden", state !== "run");
  $("xDone").classList.toggle("hidden", state !== "done");
  $("xStart").classList.toggle("hidden", state !== "setup");
  $("xShow").classList.toggle("hidden", state !== "done" || lastDownload === null);
  $("xCancel").textContent = tr(state === "setup" ? "Cancel" : state === "run" ? "Cancel export" : "Done");
  $("xTitle").textContent = tr(state === "setup" ? "Export your video" : state === "run" ? "Exporting your video" : "Your video is ready");
}

/** Size, length and a rough file size for the settings chosen. */
function renderExportInfo(): void {
  const short = project.export.quality || Math.min(rec.width, rec.height);
  const { w, h } = canvasSize(project, rec.width, rec.height, short);
  const secs = totalLength(project);
  const sound = rec.hasAudio && project.audio!.enabled;
  const mb = ((w * h * project.export.fps * 0.12 + (sound ? 160_000 : 0)) * secs) / 8 / 1_000_000;
  $("xInfo").textContent = tr("{w} × {h} · {time} · about {mb} MB", { w, h, time: formatTime(secs), mb: mb < 10 ? mb.toFixed(1) : Math.round(mb) });
  $("xExt").textContent = `.${project.export.format}`;
  $<HTMLInputElement>("xSound").checked = project.audio!.enabled;
  $("xSoundRow").classList.toggle("hidden", !rec.hasAudio);
}

function openExportDialog(): void {
  pause();
  closeMenus();
  // The preview is the frame under the playhead, drawn the way it will be exported.
  const pv = $<HTMLCanvasElement>("xPreview");
  const { w, h } = canvasSize(project, rec.width, rec.height, 360);
  pv.width = w;
  pv.height = h;
  compose(pv.getContext("2d")!, w, h, project, screenV, cameraV, master.currentTime, { out: outTime, events: evs() });
  const name = $<HTMLInputElement>("xName");
  name.value = defaultBase();
  $<HTMLInputElement>("xAsk").checked = true;
  exportState("setup");
  renderExportInfo();
  dlg().classList.remove("hidden");
  name.focus();
  name.select();
}

function closeExportDialog(): void {
  dlg().classList.add("hidden");
  $("exportBtn").focus();
}

function initExportDialog(): void {
  seg("xFmt", () => project.export.format, (v) => { project.export.format = v as "mp4" | "webm"; });
  seg("xQ", () => String(project.export.quality), (v) => { project.export.quality = Number(v) as 720 | 1080 | 0; });
  seg("xFps", () => String(project.export.fps), (v) => { project.export.fps = Number(v) as 30 | 60; });
  segs.push(() => { if (dialogOpen()) renderExportInfo(); });
  $<HTMLInputElement>("xSound").addEventListener("change", (e) => edit(() => { project.audio!.enabled = (e.target as HTMLInputElement).checked; }));
  const name = $<HTMLInputElement>("xName");
  name.addEventListener("input", () => { ($("xStart") as HTMLButtonElement).disabled = !cleanName(name.value); });
  $("xStart").addEventListener("click", () => {
    const base = cleanName(name.value);
    if (!base) return;
    setAskForName($<HTMLInputElement>("xAsk").checked);
    exportState("run");
    setProgress(0);
    void runExport(base);
  });
  $("xCancel").addEventListener("click", () => {
    if (exporting) { cancelExport = true; return; }
    closeExportDialog();
  });
  $("xShow").addEventListener("click", () => { if (lastDownload !== null) chrome.downloads.show(lastDownload); });
  dlg().addEventListener("keydown", (e) => {
    e.stopPropagation(); // the Studio's shortcuts stay out of the way
    if (e.key === "Escape") { e.preventDefault(); if (exporting) cancelExport = true; else closeExportDialog(); }
    else if (e.key === "Enter" && !$("xStart").classList.contains("hidden") && (e.target as HTMLElement).tagName !== "BUTTON") { e.preventDefault(); $("xStart").click(); }
  });
  dlg().addEventListener("click", (e) => { if (e.target === dlg() && !exporting) closeExportDialog(); });
}

/** Reset the export capsule after either exporter finishes, fails or is cancelled. */
function finishExport(ok: boolean): void {
  if (dialogOpen()) {
    if (ok) {
      $("xSaved").textContent = statusOverride;
      exportState("done");
    } else if (/failed/i.test(statusOverride)) {
      $("xSaved").textContent = statusOverride;
      exportState("done");
    } else {
      closeExportDialog(); // cancelled
    }
  }
  const cap = $("exportBtn");
  exporting = false;
  cap.classList.remove("run");
  $("exFill").style.transform = "scaleX(0)";
  if (ok) {
    // A green check flashes on the capsule, and Show in folder melts out beside it.
    cap.classList.add("done");
    $("exLab").textContent = "Exported";
    $("showBtn").classList.toggle("hidden", lastDownload === null);
    setTimeout(() => { cap.classList.remove("done"); $("exLab").textContent = "Export"; }, 1800);
  } else {
    $("exLab").textContent = "Export";
  }
  renderStatus();
  setTimeout(() => { statusOverride = ""; renderStatus(); }, 6000);
}

/** Save through chrome.downloads when available, so Show in folder can find the file. */
async function download(blob: Blob, name: string): Promise<number | null> {
  const url = URL.createObjectURL(blob);
  setTimeout(() => URL.revokeObjectURL(url), 120_000);
  try {
    if (chrome?.downloads?.download) return await chrome.downloads.download({ url, filename: name });
  } catch { /* fall back to a link */ }
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  return null;
}

// ── Moving overlays on the stage ─────────────────────────────────────────────

function initStageDrag(): void {
  const stage = $("stage");
  const toCanvas = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height };
  };
  const showing = () => {
    const t = master.currentTime;
    return project.overlays!.filter((o) => (t >= o.start && t <= o.end) || o.id === selOverlay);
  };
  const hit = (pt: { x: number; y: number }) => {
    const list = showing();
    // The selected one first, then the top-most.
    const order = [...list.filter((o) => o.id === selOverlay), ...list.filter((o) => o.id !== selOverlay).reverse()];
    for (const o of order) {
      const b = overlayBox(ctx, o, canvas.width, canvas.height);
      if (!b) continue;
      const corner = Math.abs(pt.x - (b.x + b.w + 3)) < 12 && Math.abs(pt.y - (b.y + b.h + 3)) < 12 && o.id === selOverlay;
      if (corner || (pt.x >= b.x - 4 && pt.x <= b.x + b.w + 4 && pt.y >= b.y - 4 && pt.y <= b.y + b.h + 4)) return { o, b, corner };
    }
    return null;
  };
  canvas.addEventListener("pointermove", (e) => {
    if (e.buttons) return;
    const h = hit(toCanvas(e));
    canvas.style.cursor = !h ? "" : h.corner ? "nwse-resize" : "move";
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const p0 = toCanvas(e);
    const h = hit(p0);
    if (!h) { if (selOverlay) select(null); return; }
    e.preventDefault();
    pause();
    if (selOverlay !== h.o.id) select("overlay", h.o.id);
    const o = h.o;
    const W = canvas.width, H = canvas.height;
    const start = { x: o.x, y: o.y, w: o.w, h: o.h, size: o.size ?? 5 };
    // Blur boxes are measured on the recording: convert canvas pixels through the box's current scale.
    const bx = o.kind === "blur" ? h.b.w / Math.max(1e-6, o.w) : W;
    const by = o.kind === "blur" ? h.b.h / Math.max(1e-6, o.h) : H;
    let moved = false;
    canvas.setPointerCapture(e.pointerId);
    stage.classList.add("ov-drag");
    const move = (ev: PointerEvent) => {
      const p = toCanvas(ev);
      const dx = p.x - p0.x, dy = p.y - p0.y;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      if (!moved) { moved = true; commit(); }
      if (h.corner) {
        if (o.kind === "text") o.size = clamp(start.size * (1 + (dx + dy) / Math.max(40, h.b.w + h.b.h)), 2, 14);
        else if (o.kind === "image") o.w = clamp(start.w + (dx * 2) / W, 0.04, 0.8);
        else { o.w = clamp(start.w + dx / bx, 0.02, 1 - o.x); o.h = clamp(start.h + dy / by, 0.02, 1 - o.y); }
      } else if (o.kind === "blur") {
        o.x = clamp(start.x + dx / bx, 0, 1 - o.w);
        o.y = clamp(start.y + dy / by, 0, 1 - o.h);
      } else {
        o.x = clamp(start.x + dx / W, 0.02, 0.98);
        o.y = clamp(start.y + dy / H, 0.02, 0.98);
      }
      draw();
    };
    const up = () => {
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      stage.classList.remove("ov-drag");
      if (moved) changed();
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
  });
}

// ── First-visit tour ─────────────────────────────────────────────────────────

const TOUR_KEY = "gfStudioTourDone";
const el = (id: string) => () => document.getElementById(id);
const TOUR: TourStep[] = [
  { target: el("stage"), title: "Your video", body: "This is exactly what you'll export. Drag text and images around right here, and press Space to play." },
  { target: () => $("playBtn").closest<HTMLElement>(".cluster"), title: "Play and jump", body: "Play, pause, or jump to the start or end. The arrow keys move the playhead a tenth of a second; with Shift, a whole second." },
  { target: el("clipLane"), title: "Your recording", body: "Drag either end of a clip to trim it. Press S to split at the playhead, and click a clip to speed it up or delete it. The eye hides the video." },
  { target: el("audLane"), title: "Sound", body: "The sound has its own lane, so you can see where people talk. Its eye turns the sound off or on for the whole video." },
  { target: el("zoomLane"), title: "Zooms", body: "Press Z to zoom in at the playhead, then click the zoom to aim it. Recorded a tab? Auto zoom places them where you clicked." },
  { target: el("layLane"), title: "Camera layout", body: "Switch the camera for part of the video: a full-camera intro, a bubble, a split, or hide it." },
  { target: el("ovLane"), title: "Text, images and blur", body: "Press T for text, or use Add for an image, a logo or a blur box over something private." },
  { target: () => $("splitBtn").closest<HTMLElement>(".cluster"), title: "Edit tools", body: "Split, delete, undo and redo. Everything is saved on this device as you go." },
  { target: el("addBtn"), title: "Add", body: "Everything you can put on the timeline: zooms, camera layouts, text, images and blur boxes." },
  { target: el("lookPage"), title: "The look", body: "Styles, canvas size, background, padding, corners, shadow, camera, clicks and keys, fades and sound. Changes show on the video straight away." },
  { target: el("exportBtn"), title: "Export", body: "Name the file, pick the format, resolution and frame rate, and save an MP4 or WebM. It's made on your device." },
];

function runTour(): void {
  select(null);
  pause();
  startTour(TOUR, () => { try { localStorage.setItem(TOUR_KEY, "1"); } catch { /* storage off */ } });
}

// ── Inspector visibility ─────────────────────────────────────────────────────

function setInspector(show: boolean): void {
  const foot = $("foot");
  $("studio").classList.toggle("no-insp", !show);
  $("inspBtn").setAttribute("aria-pressed", String(show));
  $("inspBtn").title = tr(show ? "Hide inspector (⌘I)" : "Show inspector (⌘I)");
  // With the inspector hidden, Export floats over the stage instead.
  if (show) { foot.classList.remove("float-foot"); $("side").append(foot); }
  else { foot.classList.add("float-foot"); $("stage").append(foot); }
  requestAnimationFrame(() => { renderTimeline(); draw(); });
}

// ── Boot ─────────────────────────────────────────────────────────────────────

async function openEditor(recId: string): Promise<void> {
  const r = await getRecording(recId);
  if (!r) { location.replace("studio.html?missing=1"); return; } // deleted, or a link from another device
  rec = r;
  duration = r.duration;
  screenV = r.screen ? makeVideo(r.screen, false) : null;
  cameraV = r.camera ? makeVideo(r.camera, !!r.screen) : null;
  master = (screenV || cameraV)!;
  await Promise.all([screenV, cameraV].filter(Boolean).map((v) => ready(v!)));
  const real = await realDuration(master);
  if (real) duration = Math.min(duration || real, real);
  if (!r.width && master.videoWidth) { rec.width = master.videoWidth; rec.height = master.videoHeight; }

  await loadDefaultLook();
  project = normalizeProject((r.project as Project) || defaultProject(duration, !!(r.camera && r.screen), !r.screen));
  if (!r.project && defaultLook) {
    const l = defaultLook;
    Object.assign(project, { canvas: l.canvas, background: l.background, padding: l.padding, corners: l.corners, shadow: l.shadow });
    if (l.bgImage) project.bgImage = l.bgImage;
    if (l.camera && r.camera && r.screen) project.camera = { ...project.camera, ...l.camera, enabled: true };
  }
  await loadImages(project);
  $("recTitle").textContent = r.title;
  $("recMeta").textContent = `${formatTime(duration)} · ${r.width}×${r.height}`;
  document.title = `${r.title} · GoFully`;
  $("studio").classList.remove("hidden");
  $("inspBtn").classList.remove("hidden");

  await loadStyles();
  initPanel();
  applyAudio();
  syncPanel();
  renderTimeline();
  await seekOut(0);
  void buildStrip();
  void buildWave();
  setPlayIcon();
  $("tourBtn").classList.remove("hidden");
  $("tourBtn").addEventListener("click", runTour);
  // The first time someone opens the Studio, show them around once everything has drawn.
  let toured = true;
  try { toured = localStorage.getItem(TOUR_KEY) === "1"; } catch { /* storage off: don't nag */ }
  if (!toured) setTimeout(runTour, 600);

  $("playBtn").addEventListener("click", () => (playing ? pause() : void play()));
  $("startBtn").addEventListener("click", () => { pause(); void seekOut(0); scroller.scrollLeft = 0; });
  $("endBtn").addEventListener("click", () => { pause(); void seekOut(totalLength(project)); scroller.scrollLeft = 1e9; });
  $("splitBtn").addEventListener("click", split);
  $("delBtn").addEventListener("click", removeSelected);
  $("undoBtn").addEventListener("click", () => step(undo, redo));
  $("redoBtn").addEventListener("click", () => step(redo, undo));
  $("resetBtn").addEventListener("click", () => edit(() => { project.clips = [{ start: 0, end: duration }]; selClip = -1; }));
  $("fitBtn").addEventListener("click", () => setTimelineZoom(1));
  $("tzIn").addEventListener("click", () => setTimelineZoom(tz * 1.6));
  $("tzOut").addEventListener("click", () => setTimelineZoom(tz / 1.6));
  $("addBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    const m = $("addMenu");
    const open = m.classList.contains("hidden");
    closeMenus();
    m.classList.toggle("hidden", !open);
    $("addBtn").setAttribute("aria-expanded", String(open));
    if (open) (m.querySelector("button") as HTMLButtonElement).focus();
  });
  $("addMenu").querySelector('[data-add="zoom"]')!.addEventListener("click", () => { closeMenus(); addZoom(); });
  $("addMenu").querySelector('[data-add="layout"]')!.addEventListener("click", () => { closeMenus(); addLayout(); });
  $("addMenu").querySelector('[data-add="text"]')!.addEventListener("click", () => { closeMenus(); addOverlay("text"); });
  $("addMenu").querySelector('[data-add="image"]')!.addEventListener("click", () => { closeMenus(); void addImageOverlay(); });
  $("addMenu").querySelector('[data-add="blur"]')!.addEventListener("click", () => { closeMenus(); addOverlay("blur"); });
  $<HTMLButtonElement>("addMenu").querySelector<HTMLButtonElement>('[data-add="layout"]')!.hidden = !(rec.camera && rec.screen);
  $<HTMLButtonElement>("addMenu").querySelector<HTMLButtonElement>('[data-add="blur"]')!.hidden = !rec.screen;
  $("exportBtn").addEventListener("click", () => void exportVideo());
  $("exOptBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    const m = $("exMenu");
    const open = m.classList.contains("hidden");
    closeMenus();
    m.classList.toggle("hidden", !open);
    $("exOptBtn").setAttribute("aria-expanded", String(open));
  });
  $("exMenu").addEventListener("click", (e) => e.stopPropagation());
  $("showBtn").addEventListener("click", () => { if (lastDownload !== null) chrome.downloads.show(lastDownload); });
  $("rawBtn").addEventListener("click", () => {
    const src = rec.screen || rec.camera;
    if (src) void download(src, `${rec.title.replace(/[^\w -]+/g, "-")}.webm`);
    closeMenus();
  });
  $("inspBtn").addEventListener("click", () => setInspector($("studio").classList.contains("no-insp")));
  lanes.addEventListener("pointerdown", scrub);
  scroller.addEventListener("wheel", (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const r = scroller.getBoundingClientRect();
    setTimelineZoom(tz * Math.pow(2, -e.deltaY / 220), e.clientX - r.left);
  }, { passive: false });
  document.addEventListener("click", (e) => { if (!(e.target as HTMLElement).closest(".menu")) closeMenus(); });
  window.addEventListener("resize", () => { renderTimeline(); draw(); });
  window.addEventListener("keydown", (e) => {
    if ((e.target as HTMLElement).closest("input:not([type=range]):not([type=checkbox]), select, textarea, .confirm")) return;
    const mod = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();
    if (e.key === "Escape") { closeMenus(); select(null); }
    else if (e.key === " " && (e.target as HTMLElement).closest("button, a, select, [role=slider], input")) { /* let the focused control take Space */ }
    else if (e.key === " ") { e.preventDefault(); playing ? pause() : void play(); }
    else if (mod && k === "z") { e.preventDefault(); e.shiftKey ? step(redo, undo) : step(undo, redo); }
    else if (mod && k === "i") { e.preventDefault(); $("inspBtn").click(); }
    else if (mod && (k === "=" || k === "+")) { e.preventDefault(); setTimelineZoom(tz * 1.6); }
    else if (mod && k === "-") { e.preventDefault(); setTimelineZoom(tz / 1.6); }
    else if (mod && k === "0") { e.preventDefault(); setTimelineZoom(1); }
    else if (mod) return;
    else if (k === "s") { e.preventDefault(); split(); }
    else if (k === "z") { e.preventDefault(); addZoom(); }
    else if (k === "t") { e.preventDefault(); addOverlay("text"); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeSelected(); }
    else if ((e.key === "Home" || e.key === "End") && (e.target as HTMLElement).matches("input[type=range]")) { /* the slider's own keys */ }
    else if (e.key === "Home") { void seekOut(0); }
    else if (e.key === "End") { void seekOut(totalLength(project)); }
    else if (e.key === "ArrowLeft" && !(e.target as HTMLElement).matches("input[type=range]")) { void seekOut(outTime - (e.shiftKey ? 1 : 0.1)); }
    else if (e.key === "ArrowRight" && !(e.target as HTMLElement).matches("input[type=range]")) { void seekOut(outTime + (e.shiftKey ? 1 : 0.1)); }
  });
  master.addEventListener("seeked", () => { if (!playing) { draw(); padImage = ""; } });
}

void translatePage();
if (id) void openEditor(id); else void showLibrary();
