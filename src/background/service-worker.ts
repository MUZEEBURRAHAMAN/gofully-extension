import type {
  CaptureMode,
  CaptureResult,
  CaptureRegion,
  ScrollableElementInfo,
  Settings,
} from "../types";
import { DEFAULT_SETTINGS } from "../types";
import { captureFullPage, captureVisibleArea, captureSelectedArea } from "./capture-engine";
import { captureScrollingArea } from "../capture-modes/scrolling-area";
import { createScrollCapturer } from "../capture-modes/scroll-capturer";
import type { ScrollCapturer } from "../capture-modes/scroll-capturer";
import { generatePDF } from "../export/pdf-generator";
import { addStepFromDataUrl } from "../utils/guide";
import { isSupportedCapturePage } from "../utils/url-validator";
import { dataUrlToBlob } from "../utils/image";
import { isSafeImageDataUrl } from "../utils/safe-image";
import { cancelActiveCapture } from "./stitch-capture";
import { recordCaptureCompleted } from "../utils/rate-nudge";
import { hideProgressInTab, unsuppressProgressInTab } from "../utils/progress-overlay";
import { generateThumbnail, addHistoryEntry, setHistoryText, saveFullImage, getFullImage } from "../utils/history";

// Uninstall feedback URL configuration pointing to live Vercel deployment
chrome.runtime.onInstalled.addListener(async (details) => {
  if (chrome.runtime.setUninstallURL) {
    chrome.runtime.setUninstallURL("https://gofully-extension.vercel.app/uninstall-feedback");
  }
  if (details.reason === "install") {
    chrome.tabs.create({ url: chrome.runtime.getURL("welcome.html") });
  }

  // Inject content scripts into already open tabs so shortcuts work without page reload
  try {
    const tabs = await chrome.tabs.query({ url: ["http://*/*", "https://*/*"] });
    for (const tab of tabs) {
      if (tab.id) {
        injectContentScripts(tab.id).catch(() => {});
      }
    }
  } catch {}
});

// A periodic heartbeat call isn't enough to stop Chrome from tearing down
// this MV3 service worker mid-capture — an open chrome.runtime.Port is the
// mechanism Chrome documents (and actually honors) for "this worker still
// has work in flight." The capture UI content script opens one for the
// duration of a scrolling-area capture; we don't need to do anything with
// it beyond letting it exist.
chrome.runtime.onConnect.addListener(() => {});

let lastCaptureResult: CaptureResult | null = null;
let lastCaptureBlob: Blob | null = null;
let lastCaptureDataUrl: string | null = null;
let activeCapturer: ScrollCapturer | null = null;
let isCaptureBusy = false;
let lastCaptureTimestamp = 0;

// One creation at a time: history indexing, code reading and OCR can all ask for the offscreen document
// within the same moment after a capture. Two parallel createDocument() calls make Chrome reject the
// second ("Only a single offscreen document may be created"), which used to fail that caller silently.
let offscreenCreating: Promise<void> | null = null;

async function ensureOffscreenDocument(): Promise<void> {
  const existingContexts = await (chrome.runtime as any).getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
  });
  if (existingContexts.length === 0) {
    offscreenCreating ??= chrome.offscreen
      .createDocument({
        url: "offscreen.html",
        reasons: [chrome.offscreen.Reason.BLOBS, chrome.offscreen.Reason.DOM_SCRAPING],
        justification: "Process offscreen canvas and OCR operations",
      })
      .catch((err: Error) => {
        // Another context created it between the check and the call: that is fine.
        if (!/single offscreen/i.test(String(err?.message))) throw err;
      })
      .finally(() => { offscreenCreating = null; });
    await offscreenCreating;
  }

  // chrome.offscreen.createDocument() resolving only means the document
  // exists — its script (which imports the Tesseract.js bundle and
  // instantiates a WASM module) hasn't necessarily finished loading and
  // registered its message listener yet. Sending a message immediately
  // after can fail with "Could not establish connection. Receiving end
  // does not exist." — reproduced reliably on the first OCR capture after
  // a fresh install; confirmed it's a timing issue, not a structural one
  // (a fixed 5s wait always succeeds), so poll a lightweight ping with a
  // budget generous enough to cover a cold WASM instantiation.
  for (let i = 0; i < 100; i++) {
    try {
      const pong = await chrome.runtime.sendMessage({ type: "OFFSCREEN_PING" });
      if (pong?.ok) return;
    } catch {
      // not ready yet
    }
    await new Promise((r) => setTimeout(r, 150));
  }
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  // Chunked: a 4K capture is tens of megabytes, and appending one character at
  // a time is quadratic, while a single fromCharCode(...bytes) spread blows the
  // argument limit outright.
  const CHUNK = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    parts.push(String.fromCharCode(...bytes.subarray(i, i + CHUNK)));
  }
  return `data:${blob.type};base64,${btoa(parts.join(""))}`;
}

function formatStampTimestamp(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function truncateUrl(url: string, max = 64): string {
  return url.length > max ? `${url.slice(0, max - 1)}…` : url;
}

// Runs in the service worker itself — MV3 workers support OffscreenCanvas and
// createImageBitmap natively, so this needs none of the offscreen-document
// machinery OCR/stitching use for DOM-dependent work.
async function stampCapture(result: CaptureResult): Promise<Blob> {
  const bitmap = await createImageBitmap(result.blob);
  const { width, height } = bitmap;

  // Too narrow for a legible stamp at any font size worth drawing.
  if (width < 120) {
    bitmap.close();
    return result.blob;
  }

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const fontSize = Math.max(12, Math.min(22, Math.round(width / 90)));
  ctx.font = `${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif`;

  const paddingX = fontSize * 0.9;
  const paddingY = fontSize * 0.6;
  const margin = Math.max(12, Math.round(width / 120));
  const maxTextWidth = width - margin * 2 - paddingX * 2;

  const timestampStr = formatStampTimestamp(result.timestamp);
  let urlStr = truncateUrl(result.url);
  const buildLabel = (u: string) => `${u}  ·  ${timestampStr}`;
  let label = buildLabel(urlStr);
  while (ctx.measureText(label).width > maxTextWidth && urlStr.length > 4) {
    urlStr = urlStr.replace(/…?$/, "").slice(0, -1);
    label = buildLabel(`${urlStr}…`);
  }
  // Even the timestamp alone doesn't fit — skip the stamp rather than draw
  // an unreadable clipped box.
  if (ctx.measureText(buildLabel("")).width > maxTextWidth) {
    return canvas.convertToBlob({ type: result.blob.type || "image/png" });
  }

  const textWidth = ctx.measureText(label).width;
  const boxW = textWidth + paddingX * 2;
  const boxH = fontSize + paddingY * 2;
  const boxX = margin;
  const boxY = height - boxH - margin;

  ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
  if (typeof (ctx as any).roundRect === "function") {
    ctx.beginPath();
    (ctx as any).roundRect(boxX, boxY, boxW, boxH, boxH / 4);
    ctx.fill();
  } else {
    ctx.fillRect(boxX, boxY, boxW, boxH);
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.textBaseline = "middle";
  ctx.fillText(label, boxX + paddingX, boxY + boxH / 2);

  return canvas.convertToBlob({ type: result.blob.type || "image/png" });
}

async function maybeStampCapture(result: CaptureResult): Promise<Blob> {
  try {
    const stored = await chrome.storage.sync.get("settings");
    const settings: Settings = { ...DEFAULT_SETTINGS, ...((stored.settings as Partial<Settings>) || {}) };
    if (!settings.captureStamp) return result.blob;
    return await stampCapture(result);
  } catch {
    return result.blob;
  }
}

// chrome.storage.session holds ~10MB. Large captures are kept in memory only;
// the editor falls back to asking the worker directly for them.
const SESSION_CACHE_LIMIT = 8 * 1024 * 1024;

function cacheCaptureInSession(dataUrl: string): void {
  if (dataUrl.length > SESSION_CACHE_LIMIT) {
    chrome.storage.session.remove("lastCaptureDataUrl").catch(() => {});
    return;
  }
  chrome.storage.session.set({ lastCaptureDataUrl: dataUrl }).catch(() => {});
}

// Reads each new capture's text on-device, one at a time, so history can be
// searched by what the screenshots say. Never blocks or fails a capture.
let textIndexChain: Promise<void> = Promise.resolve();

async function ocrInputFor(dataUrl: string): Promise<string> {
  const blob = await (await fetch(dataUrl)).blob();
  const bmp = await createImageBitmap(blob);
  const scale = Math.min(1, 1600 / bmp.width);
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.min(Math.round(bmp.height * scale), 2400)); // top of long pages is what people remember
  const c = new OffscreenCanvas(w, h);
  c.getContext("2d")!.drawImage(bmp, 0, 0, bmp.width, Math.min(bmp.height, Math.round(h / scale)), 0, 0, w, h);
  bmp.close();
  return blobToDataUrl(await c.convertToBlob({ type: "image/png" }));
}

function queueTextIndex(id: string, dataUrl: string): void {
  textIndexChain = textIndexChain.then(async () => {
    try {
      const stored = await chrome.storage.sync.get("settings");
      const cfg = stored.settings as Partial<Settings> | undefined;
      if (cfg?.indexCaptureText === false) return;
      const input = await ocrInputFor(dataUrl);
      await ensureOffscreenDocument();
      const resp = await chrome.runtime.sendMessage({
        type: "PERFORM_OCR",
        payload: { dataUrl: input, lang: cfg?.ocrLanguage || DEFAULT_SETTINGS.ocrLanguage },
      });
      const text = String(resp?.text || "").replace(/\s+/g, " ").trim().slice(0, 2000);
      if (text) await setHistoryText(id, text);
    } catch {
      // indexing is best-effort
    }
  });
}

async function saveToHistory(result: CaptureResult, dataUrl: string): Promise<void> {
  try {
    const thumbnail = await generateThumbnail(dataUrl);
    const id = `h_${result.timestamp}_${Math.random().toString(36).slice(2, 8)}`;
    queueTextIndex(id, dataUrl);
    await addHistoryEntry({
      id,
      thumbnail,
      url: result.url,
      title: result.title,
      mode: result.mode,
      method: result.method,
      width: result.width,
      height: result.height,
      timestamp: result.timestamp,
    });
    const cfg = ((await chrome.storage.sync.get("settings")) as { settings?: Partial<Settings> }).settings;
    if (cfg?.keepFullImages === true) await saveFullImage(id, dataUrl);
  } catch {
    // Non-critical — don't block capture flow
  }
}

/** True for GoFully's own pages (popup, editor, settings). Content scripts share the extension id but report the web page's URL. */
function fromExtensionPage(sender: chrome.runtime.MessageSender): boolean {
  return sender.id === chrome.runtime.id && typeof sender.url === "string" && sender.url.startsWith(chrome.runtime.getURL(""));
}

// The last few captures, by id, so every card in the on-page stack acts on its own capture
// rather than on whichever was taken last. Kept in memory only; a restarted worker falls back
// to the last capture in session storage.
const RECENT_LIMIT = 5;
const recentCaptures = new Map<string, { result: CaptureResult; blob: Blob; dataUrl: string }>();

// The tab the newest capture came from, so saving it can end that tab's Draw on page / Redact page session.
let lastCaptureTabId: number | undefined;

function rememberCaptureTab(tabId: number | undefined): void {
  lastCaptureTabId = tabId;
  if (tabId) chrome.storage.session.set({ lastCaptureTabId: tabId }).catch(() => {});
}

/** After a download: drawings and covers on the source page are cleared, so the next session starts fresh. */
async function resetPageSession(tabId?: number): Promise<void> {
  const target = tabId ?? lastCaptureTabId ?? ((await chrome.storage.session.get("lastCaptureTabId")) as { lastCaptureTabId?: number }).lastCaptureTabId;
  if (target) chrome.tabs.sendMessage(target, { type: "GF_SESSION_RESET" }).catch(() => {});
}

/** Stamps, caches and records a finished capture, makes it the current one, and returns its id. */
async function storeCapture(result: CaptureResult): Promise<{ captureId: string; dataUrl: string }> {
  lastCaptureBlob = await maybeStampCapture(result);
  lastCaptureDataUrl = await blobToDataUrl(lastCaptureBlob);
  lastCaptureResult = { ...result, blob: null as any };
  // Persist so the editor can load even after the worker restarts
  cacheCaptureInSession(lastCaptureDataUrl);
  recordCaptureCompleted().catch(() => {});
  saveToHistory(result, lastCaptureDataUrl).catch(() => {});
  const captureId = `c_${result.timestamp}_${Math.random().toString(36).slice(2, 8)}`;
  recentCaptures.set(captureId, { result: lastCaptureResult, blob: lastCaptureBlob, dataUrl: lastCaptureDataUrl });
  while (recentCaptures.size > RECENT_LIMIT) recentCaptures.delete(recentCaptures.keys().next().value!);
  return { captureId, dataUrl: lastCaptureDataUrl };
}

const CAPTURE_MODES: CaptureMode[] = ["full-page", "visible-area", "selected-area", "scrolling-area", "capture-text", "annotate-page", "capture-element", "measure-page", "redact-page"];

/** What a card sends back with an action so the capture survives the worker being stopped: the image and its details. */
interface CardSnapshot { dataUrl: unknown; width: unknown; height: unknown; mode: unknown; method: unknown; url: unknown; title: unknown; timestamp: unknown }

/**
 * Makes the capture a card belongs to the current one, so the existing export, pin and editor paths act on it.
 * Chrome stops this worker after about 30 seconds idle and its memory goes with it, while a card can stay on the
 * page far longer, so the card also sends its own image. Returns false when that capture can't be found, in which
 * case the caller must say so instead of quietly acting on a different capture.
 */
function useCapture(captureId: unknown, snapshot?: Partial<CardSnapshot> | null): boolean {
  if (typeof captureId !== "string") return true; // no card involved: the current capture is meant
  let entry = recentCaptures.get(captureId);
  if (!entry && snapshot && isSafeImageDataUrl(snapshot.dataUrl)) {
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);
    const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
    const blob = dataUrlToBlob(snapshot.dataUrl);
    const result: CaptureResult = {
      blob: null as any,
      width: num(snapshot.width), height: num(snapshot.height),
      mode: CAPTURE_MODES.includes(snapshot.mode as CaptureMode) ? (snapshot.mode as CaptureMode) : "visible-area",
      method: snapshot.method === "scroll-stitch" ? "scroll-stitch" : "visible-tab",
      timestamp: num(snapshot.timestamp) || Date.now(),
      url: /^https?:\/\//i.test(text(snapshot.url, 2048)) ? text(snapshot.url, 2048) : "",
      title: text(snapshot.title, 300),
    };
    entry = { result, blob, dataUrl: snapshot.dataUrl };
    recentCaptures.set(captureId, entry);
    while (recentCaptures.size > RECENT_LIMIT) recentCaptures.delete(recentCaptures.keys().next().value!);
  }
  if (!entry) return false;
  lastCaptureResult = entry.result;
  lastCaptureBlob = entry.blob;
  lastCaptureDataUrl = entry.dataUrl;
  cacheCaptureInSession(entry.dataUrl);
  return true;
}

const CAPTURE_GONE = "That capture is no longer available. Take it again.";

/**
 * A content script is only as trustworthy as the page it runs in, so a region
 * arriving over messaging is validated against the tab's real viewport before
 * any pixels are read.
 */
async function sanitizeRegion(
  tabId: number,
  region: unknown
): Promise<CaptureRegion | null> {
  const r = region as Partial<CaptureRegion> | null | undefined;
  if (!r) return null;
  const nums = [r.x, r.y, r.width, r.height];
  if (!nums.every((n) => typeof n === "number" && Number.isFinite(n))) return null;
  if (r.width! < 1 || r.height! < 1) return null;

  let viewport = { width: 0, height: 0 };
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => ({ width: window.innerWidth, height: window.innerHeight }),
    });
    viewport = result as { width: number; height: number };
  } catch {
    return null;
  }
  if (!viewport.width || !viewport.height) return null;

  const x = Math.max(0, Math.min(r.x!, viewport.width - 1));
  const y = Math.max(0, Math.min(r.y!, viewport.height - 1));
  const width = Math.max(1, Math.min(r.width!, viewport.width - x));
  const height = Math.max(1, Math.min(r.height!, viewport.height - y));
  return { x, y, width, height };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "START_CAPTURE") {
    const { mode, region, speed, tabId } = message.payload as {
      mode: CaptureMode;
      region?: CaptureRegion;
      speed?: "slow" | "medium" | "fast";
      tabId?: number;
    };

    const now = Date.now();
    if (isCaptureBusy || now - lastCaptureTimestamp < 600) {
      console.warn("[GoFully] Dropping duplicate START_CAPTURE request (busy or debounced)");
      if (isCaptureBusy && sender.tab?.id) {
        notifyTab(sender.tab.id, "A capture is already running. Wait a moment.", "info");
      }
      sendResponse({ type: "CAPTURE_BUSY", error: "A capture is already in progress" });
      return false;
    }

    const targetTabId = tabId ?? sender.tab?.id;
    const fromContentScript = !!sender.tab;

    // Ensure content scripts (including result-bar) are injected first
    if (targetTabId) {
      injectContentScripts(targetTabId).catch(() => {});
    }

    // Full-page capture triggered from the popup already shows its own
    // progress bar (popup stays open for this mode) — the in-page badge
    // would just be redundant, so only show it when there's no popup
    // around to display progress (e.g. the keyboard-shortcut path).
    const showInPageProgress = !(mode === "full-page" && !fromContentScript);

    handleCapture(mode, region, speed, targetTabId, showInPageProgress)
      .then(async (result) => {
        rememberCaptureTab(targetTabId);
        const { captureId, dataUrl } = await storeCapture(result);

        const payload = {
          captureId,
          width: result.width,
          height: result.height,
          mode: result.mode,
          method: result.method,
          url: result.url,
          title: result.title,
          timestamp: result.timestamp,
          stitch: result.stitch,
          dataUrl,
        };

        if (targetTabId) {
          await handleCaptureCompletionUI(mode, targetTabId, fromContentScript, payload);
        }

        sendResponse({ type: "CAPTURE_COMPLETE", payload });
      })
      .catch((error) => {
        if (targetTabId) {
          chrome.tabs.sendMessage(targetTabId, {
            type: "CAPTURE_ERROR_INLINE",
            payload: { message: error.message },
          }).catch(() => {});
        }
        sendResponse({
          type: "CAPTURE_ERROR",
          payload: { message: error.message },
        });
      });

    return true;
  }

  if (message.type === "CANCEL_CAPTURE") {
    cancelActiveCapture();
    sendResponse({ cancelled: true });
    return true;
  }

  if (message.type === "GET_LAST_CAPTURE") {
    sendResponse({ result: lastCaptureResult, hasBlob: !!lastCaptureBlob });
    return true;
  }

  if (message.type === "CAPTURE_DOWNLOADED") {
    if (fromExtensionPage(sender)) resetPageSession().catch(() => {});
    return false;
  }

  if (message.type === "EXPORT_CAPTURE") {
    const { format } = message.payload as { format: string };
    if (!useCapture(message.payload?.captureId, message.payload?.snapshot)) { sendResponse({ success: false, error: CAPTURE_GONE }); return false; }
    if (lastCaptureBlob) {
      handleExport(lastCaptureBlob, lastCaptureResult!, format).then((result) => {
        sendResponse(result);
        if (result.success && format !== "clipboard") resetPageSession(sender.tab?.id).catch(() => {});
      });
    } else {
      sendResponse({ error: "No capture available" });
    }
    return true;
  }

  if (message.type === "GUIDE_ADD_LAST_CAPTURE") {
    if (!useCapture(message.payload?.captureId, message.payload?.snapshot)) { sendResponse({ ok: false, error: CAPTURE_GONE }); return false; }
    (async () => {
      const dataUrl = lastCaptureDataUrl ?? ((await chrome.storage.session.get("lastCaptureDataUrl")) as any).lastCaptureDataUrl ?? null;
      if (!dataUrl) { sendResponse({ ok: false, error: "Nothing to add yet" }); return; }
      sendResponse(await addStepFromDataUrl(dataUrl, { url: lastCaptureResult?.url }));
    })();
    return true;
  }

  if (message.type === "OCR_IMAGE_WORDS") {
    // Called by extension pages (the editor): the offscreen document can only be
    // created from here, so relay the request to it.
    if (sender.id !== chrome.runtime.id) { sendResponse({ error: "Not allowed" }); return false; }
    const dataUrl = message.payload?.dataUrl;
    if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
      sendResponse({ error: "No image" });
      return false;
    }
    (async () => {
      try {
        await ensureOffscreenDocument();
        const stored = await chrome.storage.sync.get("settings");
        const lang = (stored.settings as Partial<Settings> | undefined)?.ocrLanguage || DEFAULT_SETTINGS.ocrLanguage;
        const resp = await chrome.runtime.sendMessage({ type: "PERFORM_OCR", payload: { dataUrl, lang, words: true } });
        sendResponse(resp?.error ? { error: resp.error } : { text: resp?.text || "", words: resp?.words || [] });
      } catch (err: any) {
        sendResponse({ error: err?.message || "OCR failed" });
      }
    })();
    return true;
  }

  if (message.type === "PIN_LAST_CAPTURE" || message.type === "PIN_IMAGE") {
    (async () => {
      let dataUrl: string | null = null;
      if (message.type === "PIN_IMAGE") {
        const d = message.payload?.dataUrl;
        dataUrl = typeof d === "string" && d.startsWith("data:image/") ? d : null;
      } else {
        if (!useCapture(message.payload?.captureId, message.payload?.snapshot)) { sendResponse({ ok: false, error: CAPTURE_GONE }); return; }
        dataUrl = lastCaptureDataUrl ?? ((await chrome.storage.session.get("lastCaptureDataUrl")) as any).lastCaptureDataUrl ?? null;
      }
      if (!dataUrl) { sendResponse({ ok: false, error: "Nothing to pin" }); return; }

      // The sender is either a web page (result card) or an extension page
      // (the editor) — for the editor, pin onto the tab that opened it.
      let target = message.payload?.tabId as number | undefined;
      if (!target && sender.tab?.url && /^https?:/.test(sender.tab.url)) target = sender.tab.id;
      if (!target && sender.tab?.openerTabId) target = sender.tab.openerTabId;
      if (!target) {
        const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
        target = tabs.find((t) => t.url && /^https?:/.test(t.url))?.id;
      }
      if (!target) { sendResponse({ ok: false, error: "Open the page you want to pin it on first" }); return; }
      sendResponse(await pinOnTab(target, dataUrl, message.payload?.width, message.payload?.height));
    })();
    return true;
  }

  if (message.type === "GET_CAPTURE_BLOB_URL") {
    if (lastCaptureDataUrl) {
      sendResponse({ url: lastCaptureDataUrl });
    } else {
      // SW was idle-restarted — recover from session storage
      chrome.storage.session.get("lastCaptureDataUrl").then((s) => {
        const recovered = (s as any).lastCaptureDataUrl ?? null;
        if (recovered) lastCaptureDataUrl = recovered;
        sendResponse({ url: recovered });
      }).catch(() => sendResponse({ url: null }));
    }
    return true;
  }

  if (message.type === "OPEN_EDITOR") {
    if (!useCapture(message.payload?.captureId, message.payload?.snapshot)) { sendResponse({ opened: false, error: CAPTURE_GONE }); return false; }
    // Open editor without embedding image data in the URL (avoids multi-MB
    // base64 strings appearing in browser history).
    const editorUrl = chrome.runtime.getURL("editor.html");

    (async () => {
      let targetIndex: number | undefined = undefined;
      let openerId: number | undefined = undefined;

      if (sender.tab && typeof sender.tab.index === "number") {
        targetIndex = sender.tab.index + 1;
        openerId = sender.tab.id;
      } else {
        const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (activeTab && typeof activeTab.index === "number") {
          targetIndex = activeTab.index + 1;
          openerId = activeTab.id;
        }
      }

      await chrome.tabs.create({
        url: editorUrl,
        index: targetIndex,
        openerTabId: openerId,
      });
      sendResponse({ opened: true });
    })().catch((err) => {
      console.error("Failed to open editor tab next to source:", err);
      chrome.tabs.create({ url: editorUrl });
      sendResponse({ opened: true });
    });
    return true;
  }

  if (message.type === "START_DELAYED_CAPTURE") {
    // Only an extension page (the popup) starts the timer, never a content script on a web page.
    if (!fromExtensionPage(sender)) { sendResponse({ ok: false }); return false; }
    const mode = message.payload?.mode === "full-page" ? "full-page" : "visible-area";
    const seconds = Number(message.payload?.seconds);
    const tabId = Number(message.payload?.tabId);
    if (!DELAY_CHOICES.includes(seconds) || !Number.isInteger(tabId)) { sendResponse({ ok: false, error: "Invalid delay" }); return false; }
    startDelayedCapture(mode, tabId, seconds).then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  }

  if (message.type === "CANCEL_DELAYED_CAPTURE") {
    // Esc on the page that shows the countdown.
    if (pendingDelay && sender.tab?.id === pendingDelay.tabId) cancelDelayedCapture(false);
    sendResponse({ ok: true });
    return false;
  }

  if (message.type === "AFTER_CAPTURE_ACTION") {
    // The popup took a visible-area capture and the person chose an action other than the card.
    if (!fromExtensionPage(sender)) { sendResponse({ ok: false }); return false; }
    const entry = recentCaptures.get(String(message.payload?.captureId));
    const tabId = Number(message.payload?.tabId);
    if (!entry || !Number.isInteger(tabId)) { sendResponse({ ok: false }); return false; }
    const r = entry.result;
    deliverQuickCapture(tabId, {
      captureId: String(message.payload.captureId), dataUrl: entry.dataUrl, width: r.width, height: r.height,
      mode: r.mode, method: r.method, url: r.url, title: r.title, timestamp: r.timestamp,
    }).then(() => sendResponse({ ok: true }), () => sendResponse({ ok: false }));
    return true;
  }

  if (message.type === "SCAN_CODES") {
    // A card in the on-page stack, or an extension page, asks whether a capture contains QR codes or barcodes.
    // The image comes from our own store by id, never from the page.
    // Read-only: scanning an older card must not make it the current capture.
    (async () => {
      const entry = recentCaptures.get(String(message.payload?.captureId));
      const dataUrl = entry?.dataUrl ?? (fromExtensionPage(sender) ? lastCaptureDataUrl : null);
      if (!dataUrl) { sendResponse({ codes: [] }); return; }
      try {
        await ensureOffscreenDocument();
        const resp = await chrome.runtime.sendMessage({ type: "OFFSCREEN_SCAN_CODES", payload: { dataUrl } });
        sendResponse({ codes: Array.isArray(resp?.codes) ? resp.codes : [] });
      } catch {
        sendResponse({ codes: [] });
      }
    })();
    return true;
  }

  if (message.type === "INIT_INTERACTIVE_MODE") {
    const mode = message.payload?.mode || message.mode;
    const tabId = message.payload?.tabId || message.tabId || sender.tab?.id;
    if (tabId) {
      initInteractiveMode(mode, tabId);
    }
    sendResponse({ ok: true, started: true });
    return true;
  }

  // Content script reports region selected for scrolling-area.
  // Use sender.tab?.id (not payload) to prevent a compromised content script
  // from forging a tabId and capturing a different tab.
  if (message.type === "SCROLLING_REGION_SELECTED") {
    const { speed } = message.payload;
    const tabId = sender.tab?.id;
    if (!tabId || sender.tab?.url?.startsWith("chrome-extension://")) {
      sendResponse({ started: false });
      return false;
    }
    sanitizeRegion(tabId, message.payload?.region).then(async (region) => {
    if (!region) return;
    // Keep the capture stack and toasts out of every frame of the scroll.
    await hideProgressInTab(tabId);
    return captureScrollingArea(tabId, region, speed || "medium", (progress) => {
      chrome.tabs.sendMessage(tabId, {
        type: "SCROLLING_PROGRESS",
        payload: progress,
      }).catch(() => {});
    })
      .finally(() => unsuppressProgressInTab(tabId))
      .then(async (result) => {
        rememberCaptureTab(tabId);
        await storeCapture(result);
        // Tell scrolling-area-ui to clean up before opening the review tab
        chrome.tabs.sendMessage(tabId, { type: "SCROLLING_CAPTURE_DONE" }).catch(() => {});
        await openReviewTab(tabId);
      })
      .catch((err) => {
        chrome.tabs.sendMessage(tabId, { type: "SCROLLING_CAPTURE_DONE" }).catch(() => {});
        chrome.tabs.sendMessage(tabId, {
          type: "CAPTURE_ERROR_INLINE",
          payload: { message: err.message },
        }).catch(() => {});
      });
    }).catch(() => {});
    sendResponse({ started: true });
    return true;
  }

  if (message.type === "SCROLL_START") {
    const tabId = sender.tab?.id;
    if (!tabId) { sendResponse({ started: false }); return false; }
    activeCapturer?.stop();
    activeCapturer = null;
    sanitizeRegion(tabId, message.payload?.region)
      .then(async (region) => {
        if (!region) { sendResponse({ started: false }); return; }
        await hideProgressInTab(tabId);
        return createScrollCapturer(tabId, region, (progress) => {
          chrome.tabs.sendMessage(tabId, { type: "SCROLL_PROGRESS", payload: progress }).catch(() => {});
        }).then(capturer => {
          activeCapturer = capturer;
          sendResponse({ started: true });
        });
      })
      .catch(() => sendResponse({ started: false }));
    return true;
  }

  if (message.type === "SCROLL_POLL") {
    if (!activeCapturer) { sendResponse({ progress: null }); return false; }
    activeCapturer.poll().then(progress => sendResponse({ progress }));
    return true;
  }

  if (message.type === "SCROLL_STOP") {
    activeCapturer?.stop();
    activeCapturer = null;
    if (sender.tab?.id) unsuppressProgressInTab(sender.tab.id);
    sendResponse({ stopped: true });
    return false;
  }

  if (message.type === "SCROLL_FINISH") {
    const tabId = sender.tab?.id;
    if (!tabId || !activeCapturer) { sendResponse({ success: false }); return false; }
    const capturer = activeCapturer;
    activeCapturer = null;
    capturer.finish().finally(() => unsuppressProgressInTab(tabId)).then(async (result) => {
      if (!result) { sendResponse({ success: false }); return; }
      rememberCaptureTab(tabId);
      await storeCapture(result);
      await openReviewTab(tabId);
      sendResponse({ success: true });
    }).catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }

  if (message.type === "REOPEN_HISTORY_CAPTURE") {
    if (sender.id !== chrome.runtime.id) { sendResponse({ ok: false }); return false; }
    (async () => {
      const id = String(message.payload?.id || "");
      const dataUrl = await getFullImage(id);
      if (!dataUrl) { sendResponse({ ok: false, error: "The full image is no longer stored" }); return; }
      const { getHistory } = await import("../utils/history");
      const entry = (await getHistory()).find((e) => e.id === id);
      lastCaptureBlob = await dataUrlToBlob(dataUrl);
      lastCaptureDataUrl = dataUrl;
      lastCaptureResult = entry
        ? { blob: null as any, width: entry.width, height: entry.height, mode: entry.mode as any, method: entry.method as any, timestamp: entry.timestamp, url: entry.url, title: entry.title }
        : lastCaptureResult;
      cacheCaptureInSession(dataUrl);
      await chrome.tabs.create({ url: chrome.runtime.getURL("editor.html") });
      sendResponse({ ok: true });
    })().catch(() => sendResponse({ ok: false, error: "Couldn't reopen that capture" }));
    return true;
  }

  if (message.type === "LIST_FULL_IMAGES") {
    (async () => {
      const { listFullImageIds } = await import("../utils/history");
      sendResponse({ ids: await listFullImageIds() });
    })();
    return true;
  }

  if (message.type === "GET_HISTORY") {
    (async () => {
      const { getHistory } = await import("../utils/history");
      sendResponse({ history: await getHistory() });
    })();
    return true;
  }

  if (message.type === "DELETE_HISTORY_ENTRY") {
    (async () => {
      const { deleteHistoryEntry } = await import("../utils/history");
      await deleteHistoryEntry(message.payload.id);
      sendResponse({ ok: true });
    })();
    return true;
  }

  if (message.type === "CLEAR_HISTORY") {
    (async () => {
      const { clearHistory } = await import("../utils/history");
      await clearHistory();
      sendResponse({ ok: true });
    })();
    return true;
  }

  if (message.type === "EXECUTE_OCR") {
    const { region } = message.payload as { region: CaptureRegion };
    const tabId = sender.tab?.id;
    if (!tabId) {
      sendResponse({ error: "No active tab" });
      return false;
    }

    captureSelectedArea(tabId, region)
      .then(async (result) => {
        const dataUrl = await blobToDataUrl(result.blob);
        await ensureOffscreenDocument();
        const stored = await chrome.storage.sync.get("settings");
        const ocrLang = (stored.settings as Partial<Settings> | undefined)?.ocrLanguage || DEFAULT_SETTINGS.ocrLanguage;
        const ocrResp = await chrome.runtime.sendMessage({
          type: "PERFORM_OCR",
          payload: { dataUrl, lang: ocrLang },
        });
        if (ocrResp?.error) {
          sendResponse({ error: ocrResp.error });
        } else {
          sendResponse({ text: ocrResp?.text || "" });
        }
      })
      .catch((err) => {
        console.error("OCR execution error:", err);
        sendResponse({ error: err.message || "OCR failed" });
      });
    return true;
  }

  return false;
});

/**
 * Always tells the user something when a shortcut capture can't run or fails.
 * The in-page notice needs our content script; on pages where it can't run
 * (chrome://, Web Store, a tab that is still loading) fall back to a badge on
 * the toolbar icon, which needs no extra permission.
 */
async function notifyTab(
  tabId: number,
  message: string,
  kind: "error" | "info" = "error"
): Promise<void> {
  try {
    const resp = await chrome.tabs.sendMessage(tabId, {
      type: kind === "error" ? "CAPTURE_ERROR_INLINE" : "CAPTURE_NOTICE",
      payload: { message },
    });
    if (resp?.shown) return;
  } catch {
    // no receiver on this page — use the badge below
  }
  try {
    await chrome.action.setBadgeBackgroundColor({ tabId, color: kind === "error" ? "#B42318" : "#1667F2" });
    await chrome.action.setBadgeText({ tabId, text: kind === "error" ? "!" : "…" });
    await chrome.action.setTitle({ tabId, title: `GoFully: ${message}` });
    setTimeout(() => {
      chrome.action.setBadgeText({ tabId, text: "" }).catch(() => {});
      chrome.action.setTitle({ tabId, title: "" }).catch(() => {});
    }, 4000);
  } catch {
    // tab closed meanwhile
  }
}

type CapturePayload = {
  captureId?: string;
  width: number;
  height: number;
  mode: CaptureMode;
  method: string;
  url: string;
  title: string;
  timestamp: number;
  dataUrl: string;
};

type AfterCaptureAction = Settings["defaultAction"];
const AFTER_CAPTURE_ACTIONS: AfterCaptureAction[] = ["result-bar", "auto-copy", "auto-save-png", "auto-pdf", "open-editor", "pin"];

async function readAfterCaptureAction(): Promise<AfterCaptureAction> {
  const stored = (await chrome.storage.sync.get("settings")) as { settings?: Partial<Settings> };
  const v = stored.settings?.defaultAction as unknown;
  return AFTER_CAPTURE_ACTIONS.includes(v as AfterCaptureAction) ? (v as AfterCaptureAction) : "result-bar";
}

async function clearProgressBadge(tabId: number): Promise<void> {
  await chrome.scripting.executeScript({
    target: { tabId },
    func: () => {
      if (typeof (window as any).__gofully_remove_progress === "function") (window as any).__gofully_remove_progress();
    },
  }).catch(() => {});
}

/** Shows the capture in the on-page stack (copy, save, edit, pin). Falls back to the toast. */
async function sendResultCard(tabId: number, payload: CapturePayload): Promise<void> {
  try {
    const resp = await chrome.tabs.sendMessage(tabId, { type: "SHOW_RESULT_CARD", payload });
    if (resp?.shown) return;
  } catch {
    // no receiver on this page: fall through
  }
  await sendQuickToast(tabId, payload.dataUrl);
}

/**
 * What happens after a quick capture (visible area, selected area, element) that has no popup
 * to show it: whatever "After a capture" is set to in Settings. The card is the default.
 */
async function deliverQuickCapture(tabId: number, payload: CapturePayload): Promise<void> {
  await clearProgressBadge(tabId);
  const action = await readAfterCaptureAction();
  useCapture(payload.captureId);
  switch (action) {
    case "auto-copy":
      await sendQuickToast(tabId, payload.dataUrl);
      return;
    case "auto-save-png":
    case "auto-pdf": {
      const format = action === "auto-pdf" ? "pdf" : "png";
      const r = lastCaptureBlob && lastCaptureResult
        ? await handleExport(lastCaptureBlob, lastCaptureResult, format)
        : { success: false, error: "Nothing to save" };
      await notifyTab(tabId, r.success ? `Saved as ${format.toUpperCase()} to your Downloads` : r.error || "Couldn't save the capture", r.success ? "info" : "error");
      return;
    }
    case "open-editor":
      await openEditorNextTo(tabId);
      return;
    case "pin": {
      const r = await pinOnTab(tabId, payload.dataUrl, payload.width, payload.height);
      if (!r.ok) await sendResultCard(tabId, payload);
      return;
    }
    default:
      await sendResultCard(tabId, payload);
  }
}

/** Success confirmation; if the page can't show it, tick the toolbar icon instead. */
async function sendQuickToast(tabId: number, dataUrl: string): Promise<void> {
  try {
    const resp = await chrome.tabs.sendMessage(tabId, {
      type: "QUICK_CAPTURE_TOAST",
      payload: { dataUrl },
    });
    if (resp?.shown) return;
  } catch {
    // fall through to the badge
  }
  try {
    await chrome.action.setBadgeBackgroundColor({ tabId, color: "#027A48" });
    await chrome.action.setBadgeText({ tabId, text: "✓" });
    setTimeout(() => chrome.action.setBadgeText({ tabId, text: "" }).catch(() => {}), 2500);
  } catch {
    // tab closed meanwhile
  }
}

/** Opens the editor in a new tab right after `tabId`. */
async function openEditorNextTo(tabId?: number): Promise<void> {
  const url = chrome.runtime.getURL("editor.html");
  try {
    const source = tabId ? await chrome.tabs.get(tabId) : (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
    await chrome.tabs.create({ url, index: typeof source?.index === "number" ? source.index + 1 : undefined, openerTabId: source?.id });
  } catch {
    await chrome.tabs.create({ url });
  }
}

/** Floats an image over a web page. */
async function pinOnTab(tabId: number, dataUrl: string, width?: number, height?: number): Promise<{ ok: boolean; error?: string }> {
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ["pin-overlay.js"] });
    const resp = await chrome.tabs.sendMessage(tabId, { type: "PIN_IMAGE", payload: { dataUrl, width, height } });
    return { ok: !!resp?.shown };
  } catch (err: any) {
    return { ok: false, error: err?.message || "Couldn't pin on this page" };
  }
}

/** Visible-area and full-page captures started without the popup: shortcuts and the delay timer. */
async function captureWithoutPopup(mode: "visible-area" | "full-page", tabId: number): Promise<void> {
  try {
    const result = await handleCapture(mode, undefined, undefined, tabId);
    rememberCaptureTab(tabId);
    const { captureId, dataUrl } = await storeCapture(result);
    if (mode === "full-page") {
      await openReviewTab(tabId);
      return;
    }
    await deliverQuickCapture(tabId, {
      captureId, dataUrl, width: result.width, height: result.height, mode: result.mode,
      method: result.method, url: result.url, title: result.title, timestamp: result.timestamp,
    });
  } catch (e) {
    console.error(`Capture (${mode}) failed:`, e);
    notifyTab(tabId, (e as Error)?.message || (mode === "full-page" ? "Full-page capture failed." : "Capture failed."), "error");
  }
}

// ─── Delayed capture ─────────────────────────────────────────────────────────
// The popup closes as soon as the page is clicked, so a countdown run by the popup can't capture a hover
// menu or a tooltip. The timer lives here instead: the popup starts it and closes, the page shows a small
// countdown (left out of the photo), and the capture runs when it reaches zero. Esc on the page cancels it.
const DELAY_CHOICES = [3, 5, 10];
let pendingDelay: { tabId: number; timer: ReturnType<typeof setTimeout> } | null = null;

function cancelDelayedCapture(notify = true): void {
  if (!pendingDelay) return;
  clearTimeout(pendingDelay.timer);
  const tabId = pendingDelay.tabId;
  pendingDelay = null;
  if (notify) chrome.tabs.sendMessage(tabId, { type: "HIDE_COUNTDOWN" }).catch(() => {});
}

async function startDelayedCapture(mode: "visible-area" | "full-page", tabId: number, seconds: number): Promise<{ ok: boolean; error?: string }> {
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  const support = isSupportedCapturePage(tab?.url || "");
  if (!tab || !support.supported) return { ok: false, error: support.message || "This page cannot be captured." };
  cancelDelayedCapture();
  await injectContentScripts(tabId);
  await chrome.tabs.sendMessage(tabId, { type: "SHOW_COUNTDOWN", payload: { seconds } }).catch(() => {});
  pendingDelay = {
    tabId,
    timer: setTimeout(() => {
      pendingDelay = null;
      chrome.tabs.sendMessage(tabId, { type: "HIDE_COUNTDOWN" }).catch(() => {});
      void captureWithoutPopup(mode, tabId);
    }, seconds * 1000),
  };
  return { ok: true };
}

chrome.commands.onCommand.addListener(async (command) => {
  const now = Date.now();
  if (isCaptureBusy || now - lastCaptureTimestamp < 600) {
    console.warn(`[GoFully] Dropping shortcut command: ${command} (busy or debounced)`);
    // A genuine second press while a capture runs deserves feedback; a key
    // auto-repeat inside the debounce window does not.
    if (isCaptureBusy) {
      const [busyTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (busyTab?.id) notifyTab(busyTab.id, "A capture is already running. Wait a moment.", "info");
    }
    return;
  }
  // The area picker returns its own START_CAPTURE when the user finishes the
  // drag; stamping the debounce here would swallow a quick selection.
  if (command !== "capture-selected-area") lastCaptureTimestamp = now;

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  if (!tab?.id) return;

  const support = isSupportedCapturePage(tab.url || "");
  if (!support.supported) {
    notifyTab(tab.id, support.message || "This page cannot be captured.", "error");
    return;
  }

  await injectContentScripts(tab.id);

  if (command === "capture-full-page") await captureWithoutPopup("full-page", tab.id);
  if (command === "capture-visible") await captureWithoutPopup("visible-area", tab.id);

  if (command === "capture-selected-area") {
    await initInteractiveMode("selected-area", tab.id);
  }

  if (command === "annotate-page") {
    await initInteractiveMode("annotate-page", tab.id);
  }

  if (command === "measure-page") {
    await initInteractiveMode("measure-page", tab.id);
  }
});

async function handleCapture(
  mode: CaptureMode,
  region?: CaptureRegion,
  speed?: "slow" | "medium" | "fast",
  explicitTabId?: number,
  showInPageProgress: boolean = true
): Promise<CaptureResult> {
  if (isCaptureBusy) {
    throw new Error("A capture is already in progress");
  }
  isCaptureBusy = true;
  lastCaptureTimestamp = Date.now();

  try {
    let targetTabId = explicitTabId;
    let tab: chrome.tabs.Tab | undefined;

    if (targetTabId) {
      try {
        tab = await chrome.tabs.get(targetTabId);
      } catch {}
    }

    if (!tab) {
      const [activeTab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      tab = activeTab;
      targetTabId = tab?.id;
    }

    if (!tab?.id) throw new Error("No active tab");

    const tabUrl = tab.url || "";
    const support = isSupportedCapturePage(tabUrl);

    if (!support.supported) {
      throw new Error(support.message || "This page cannot be captured.");
    }

    if (mode === "full-page" || mode === "scrolling-area") {
      await injectContentScripts(tab.id);
    }

    const sendProgress = (progress: any) => {
      chrome.runtime.sendMessage({
        type: "CAPTURE_PROGRESS",
        payload: progress,
      }).catch(() => {});

      if (targetTabId && showInPageProgress) {
        chrome.tabs.sendMessage(targetTabId, {
          type: "CAPTURE_PROGRESS",
          payload: progress,
        }).catch(() => {});
      }
    };

    switch (mode) {
      case "full-page":
        return await captureFullPage(targetTabId!, sendProgress);

      case "visible-area":
        return await captureVisibleArea(targetTabId!, sendProgress);

      case "selected-area":
        if (!region) throw new Error("Region required for selected-area mode");
        return await captureSelectedArea(targetTabId!, region);

      case "scrolling-area":
        if (!region) throw new Error("Region required for scrolling-area mode");
        return await captureScrollingArea(
          targetTabId!,
          region,
          speed || "medium",
          sendProgress
        );

      default:
        throw new Error(`Unknown capture mode: ${mode}`);
    }
  } finally {
    isCaptureBusy = false;
  }
}

async function initInteractiveMode(
  mode: CaptureMode,
  tabId: number
): Promise<void> {
  try {
    const tab = await chrome.tabs.get(tabId);
    const support = isSupportedCapturePage(tab.url || "");
    if (!support.supported) {
      chrome.runtime.sendMessage({
        type: "CAPTURE_ERROR",
        payload: { message: support.message || "Cannot capture this type of page." },
      }).catch(() => {});
      return;
    }

    await injectContentScripts(tabId);

    if (mode === "selected-area") {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["region-selector.js"],
      });
      await sleep(100);
      await chrome.tabs.sendMessage(tabId, {
        type: "START_REGION_SELECT_MODE",
        payload: { tabId },
      });
    }

    if (mode === "scrolling-area") {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["scrolling-area-ui.js"],
      });
      await sleep(100);
      await chrome.tabs.sendMessage(tabId, {
        type: "START_SCROLLING_AREA_MODE",
        payload: { tabId },
      });
    }

    if (mode === "capture-element") {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["element-picker.js"],
      });
      await chrome.tabs.sendMessage(tabId, { type: "START_ELEMENT_PICKER_MODE", payload: { tabId } });
    }

    if (mode === "annotate-page") {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["live-annotate.js"],
      });
      await chrome.tabs.sendMessage(tabId, { type: "START_ANNOTATE_MODE" });
    }

    if (mode === "measure-page") {
      await chrome.scripting.executeScript({ target: { tabId }, files: ["measure-overlay.js"] });
      await chrome.tabs.sendMessage(tabId, { type: "START_MEASURE_MODE" });
    }

    if (mode === "redact-page") {
      await chrome.scripting.executeScript({ target: { tabId }, files: ["live-redact.js"] });
      await chrome.tabs.sendMessage(tabId, { type: "START_LIVE_REDACT" });
    }

    if (mode === "capture-text") {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["ocr-overlay.js"],
      });
      await sleep(100);
      await chrome.tabs.sendMessage(tabId, {
        type: "START_OCR_MODE",
        payload: { tabId },
      });
    }
  } catch (err) {
    console.error("initInteractiveMode failed:", err);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Full-page and scrolling-area captures open a dedicated review tab — a big
 * preview with proper export actions. Visible-area stays instant via the
 * popup's own result card. Selected-area also stays instant, but its popup
 * closes before the user draws the region, so it shows the same result card
 * in-page instead (see handleCaptureCompletionUI).
 */
async function openReviewTab(openerTabId: number): Promise<void> {
  try {
    // The final CAPTURE_PROGRESS "done" event (sent via the fire-and-forget
    // chrome.tabs.sendMessage in handleCapture's sendProgress) is what
    // normally clears the in-page progress badge, but that delivery isn't
    // guaranteed to land before this runs. showResultBarOnTab() used to mask
    // this by always clearing the badge itself via a reliable
    // scripting.executeScript call; do the same here so the badge can't be
    // left stuck on the source page once a review tab opens.
    await chrome.scripting.executeScript({
      target: { tabId: openerTabId },
      func: () => {
        if (typeof (window as any).__gofully_remove_progress === "function") {
          (window as any).__gofully_remove_progress();
        }
      },
    }).catch(() => {});

    const openerTab = await chrome.tabs.get(openerTabId).catch(() => null);
    const captureId = `cap_${Date.now()}`;
    await chrome.tabs.create({
      url: chrome.runtime.getURL(`review.html?id=${captureId}`),
      index: typeof openerTab?.index === "number" ? openerTab.index + 1 : undefined,
      openerTabId,
    });
  } catch (err) {
    console.error("openReviewTab failed:", err);
  }
}

/**
 * Routes a completed capture to the right post-capture UI: a review tab for full-page and
 * scrolling-area captures, and the "After a capture" action (the card by default) for quick
 * captures started on the page. Quick captures started from the popup are shown by the popup,
 * which has the result in hand.
 */
async function handleCaptureCompletionUI(
  mode: CaptureMode,
  targetTabId: number,
  fromContentScript: boolean,
  payload: CapturePayload
): Promise<void> {
  if (mode === "full-page" || mode === "scrolling-area") {
    await openReviewTab(targetTabId);
    return;
  }
  // Selected area and element: the popup closed itself before the person drew the region.
  if (mode === "selected-area" || fromContentScript) {
    await deliverQuickCapture(targetTabId, payload);
    return;
  }
  // Popup-triggered: the popup shows its own confirmation, but the fire-and-forget CAPTURE_PROGRESS
  // "done" message to the tab isn't a guaranteed delivery, so clear any in-page badge here too.
  await clearProgressBadge(targetTabId);
}

async function injectContentScripts(tabId: number): Promise<void> {
  try {
    // These scripts register message listeners as soon as they run, so injecting them into a page that already
    // has them (every page opened after the extension was installed) would stack a duplicate on every capture.
    const [probe] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => typeof (window as unknown as Record<string, unknown>).__gofully_hide_sticky === "function",
    });
    if (probe?.result) return;
    await chrome.scripting.executeScript({
      target: { tabId },
      files: [
        "page-analyzer.js",
        "sticky-manager.js",
        "lazy-loader.js",
        "result-bar.js",
      ],
    });
  } catch {
    // Already injected via manifest
  }
}

async function handleExport(
  blob: Blob,
  result: CaptureResult,
  format: string
): Promise<{ success: boolean; error?: string }> {
  try {
    switch (format) {
      case "clipboard": {
        return { success: true };
      }

      case "png": {
        const domain = getDomain(result.url);
        const filename = generateFilename(domain, "png");
        const dataUrl = await blobToDataUrl(blob);
        await chrome.downloads.download({
          url: dataUrl,
          filename,
          saveAs: false,
        });
        return { success: true };
      }

      case "pdf": {
        const domain = getDomain(result.url);
        const filename = generateFilename(domain, "pdf");
        const pdfBlob = await generatePDF(blob, "a4");
        const pdfDataUrl = await blobToDataUrl(pdfBlob);
        await chrome.downloads.download({
          url: pdfDataUrl,
          filename,
          saveAs: false,
        });
        return { success: true };
      }

      case "webp": {
        const domain = getDomain(result.url);
        const filename = generateFilename(domain, "webp");
        const bitmap = await createImageBitmap(blob);
        // WebP stops at 16383 px a side; a longer page is saved as PNG rather than shrunk and blurred.
        if (bitmap.width > 16383 || bitmap.height > 16383) return handleExport(blob, result, "png");
        const oc = new OffscreenCanvas(bitmap.width, bitmap.height);
        oc.getContext("2d")!.drawImage(bitmap, 0, 0);
        const webpBlob = await oc.convertToBlob({ type: "image/webp", quality: 0.92 });
        const webpDataUrl = await blobToDataUrl(webpBlob);
        await chrome.downloads.download({
          url: webpDataUrl,
          filename,
          saveAs: false,
        });
        return { success: true };
      }

      case "jpg": {
        const domain = getDomain(result.url);
        const filename = generateFilename(domain, "jpg");
        const bitmap = await createImageBitmap(blob);
        const oc = new OffscreenCanvas(bitmap.width, bitmap.height);
        oc.getContext("2d")!.drawImage(bitmap, 0, 0);
        const jpgBlob = await oc.convertToBlob({ type: "image/jpeg", quality: 0.92 });
        const jpgDataUrl = await blobToDataUrl(jpgBlob);
        await chrome.downloads.download({
          url: jpgDataUrl,
          filename,
          saveAs: false,
        });
        return { success: true };
      }

      default:
        return { success: false, error: `Unknown format: ${format}` };
    }
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "unknown";
  }
}

function generateFilename(domain: string, ext: "png" | "pdf" | "webp" | "jpg"): string {
  const now = new Date();
  const ts = now.toISOString().replace(/[-:T]/g, "").slice(0, 14);
  const clean = domain.replace(/[^a-zA-Z0-9.-]/g, "_").slice(0, 50);
  return `gofully-${clean}-${ts}.${ext}`;
}
