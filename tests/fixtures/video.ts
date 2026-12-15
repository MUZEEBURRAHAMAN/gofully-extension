// Shared fixture for the video features (popup Video tab, recorder, Video Studio, library).
//
// One Chromium per worker, launched with Chrome's fake camera, microphone and screen share so
// recording runs unattended. Each test gets a fresh extension page with the video state wiped
// (recordings, saved styles, folded sections, popup tab and recording options).
//
// Studio tests don't record live: `seedRecording` builds real WebM tracks in the page (a canvas
// with a frame counter and a moving block, plus a 440 Hz tone) and writes them to the same
// IndexedDB store the recorder uses. That keeps each test to a couple of seconds and makes the
// footage predictable.

import { test as base, chromium, type BrowserContext, type Page } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const pathToExtension = path.resolve(__dirname, "../../dist");

export type Mode = "screen" | "screen-camera" | "camera";

export interface SeedOptions {
  seconds?: number;
  mode?: Mode;
  audio?: boolean;
  width?: number;
  height?: number;
  title?: string;
  /** Minutes in the past, so several seeds sort in a known order. */
  ageMinutes?: number;
  project?: unknown;
  /** Tracked clicks, cursor and keys, as a tab recording would carry. */
  events?: unknown;
}

export const test = base.extend<{ base: string; vpage: Page }, { vctx: BrowserContext; extId: string }>({
  vctx: [async ({}, use) => {
    const headed = process.env.HEADED === "true";
    const ctx = await chromium.launchPersistentContext("", {
      headless: false,
      acceptDownloads: true,
      viewport: { width: 1440, height: 900 },
      args: [
        ...(headed ? [] : ["--headless=new"]),
        `--disable-extensions-except=${pathToExtension}`,
        `--load-extension=${pathToExtension}`,
        "--no-sandbox",
        "--use-fake-ui-for-media-stream",
        "--use-fake-device-for-media-stream",
        "--auto-select-desktop-capture-source=Entire screen",
        "--autoplay-policy=no-user-gesture-required",
      ],
    });
    await use(ctx);
    await ctx.close();
  }, { scope: "worker" }],

  extId: [async ({ vctx }, use) => {
    let [sw] = vctx.serviceWorkers();
    if (!sw) sw = await vctx.waitForEvent("serviceworker");
    await use(sw.url().split("/")[2]);
  }, { scope: "worker" }],

  base: async ({ extId }, use) => { await use(`chrome-extension://${extId}`); },

  vpage: async ({ vctx, base }, use) => {
    const page = await vctx.newPage();
    await page.goto(`${base}/studio.html`);
    await resetVideoState(page);
    await use(page);
    // Bound every close: a Studio tab opened by a recording can fail to close on the CI runner (the trace shows
    // page.close() never returning), and an unbounded wait here fails a test whose assertions all passed. The
    // context is torn down with the worker, so a tab that will not close is safe to leave.
    const closeQuickly = (p: Page) => Promise.race([p.close().catch(() => {}), new Promise<void>((r) => setTimeout(r, 5000))]);
    await closeQuickly(page);
    for (const p of vctx.pages()) if (p !== page && !p.isClosed()) await closeQuickly(p);
  },
});

export { expect } from "@playwright/test";

/** Wipe every piece of video state the extension keeps. Run on an extension page. */
export async function resetVideoState(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => {
      const req = indexedDB.open("gofully-video", 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("recordings")) req.result.createObjectStore("recordings", { keyPath: "id" }); };
      req.onsuccess = () => {
        const tx = req.result.transaction("recordings", "readwrite");
        tx.objectStore("recordings").clear();
        tx.oncomplete = () => { req.result.close(); resolve(); };
      };
      req.onerror = () => resolve();
    });
    await new Promise<void>((resolve) => { const d = indexedDB.deleteDatabase("gofully-video-live"); d.onsuccess = d.onerror = d.onblocked = () => resolve(); });
    localStorage.removeItem("gfStudioFolded");
    localStorage.removeItem("gfMicNs");
    localStorage.removeItem("gfMicEc");
    // Export tests check the export itself; the naming sheet has its own tests (39, V14-05x).
    localStorage.setItem("gfExportAskName", "0");
    // The first-visit tour has its own tests; elsewhere it would cover the Studio.
    localStorage.setItem("gfStudioTourDone", "1");
    await chrome.storage.local.remove(["gfVideoStyles", "gfVideoDefaultLook", "popupKind", "recMic", "recSys", "recCountdown"]);
  });
}

/** Build a recording in the page and store it like the recorder does. Returns its id. */
export async function seedRecording(page: Page, opts: SeedOptions = {}): Promise<string> {
  return page.evaluate(async (o) => {
    const seconds = o.seconds ?? 3;
    const mode = o.mode ?? "screen";
    const audio = o.audio ?? true;
    const W = o.width ?? 640, H = o.height ?? 360;

    const track = (w: number, h: number, hue: number) => {
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const g = c.getContext("2d")!;
      let n = 0;
      const t0 = performance.now();
      const paint = () => {
        const t = (performance.now() - t0) / 1000;
        g.fillStyle = `hsl(${hue} 60% 35%)`;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#fff";
        g.font = `bold ${Math.round(h / 6)}px sans-serif`;
        g.fillText(`${t.toFixed(1)}s #${n++}`, w * 0.05, h * 0.25);
        g.fillStyle = "#ffd400";
        g.fillRect(((t * 0.3) % 1) * (w - h / 4), h * 0.6, h / 4, h / 4);
      };
      paint();
      const timer = setInterval(paint, 33);
      return { stream: c.captureStream(30), stop: () => clearInterval(timer) };
    };

    const ac = audio ? new AudioContext() : null;
    let tone: MediaStreamTrack | null = null;
    if (ac) {
      const osc = ac.createOscillator();
      osc.frequency.value = 440;
      const dest = ac.createMediaStreamDestination();
      osc.connect(dest);
      osc.start();
      tone = dest.stream.getAudioTracks()[0];
    }

    const record = (s: MediaStream) => new Promise<Blob>((resolve) => {
      const type = s.getAudioTracks().length ? "video/webm;codecs=vp8,opus" : "video/webm;codecs=vp8";
      const mr = new MediaRecorder(s, { mimeType: type });
      const parts: Blob[] = [];
      mr.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      mr.onstop = () => resolve(new Blob(parts, { type: "video/webm" }));
      mr.start(500);
      setTimeout(() => mr.stop(), seconds * 1000);
    });

    const scr = mode !== "camera" ? track(W, H, 210) : null;
    const cam = mode !== "screen" ? track(320, 240, 20) : null;
    if (tone) (scr ?? cam)!.stream.addTrack(tone);
    const [screen, camera] = await Promise.all([scr ? record(scr.stream) : null, cam ? record(cam.stream) : null]);
    scr?.stop(); cam?.stop();
    void ac?.close();

    const createdAt = Date.now() - (o.ageMinutes ?? 0) * 60_000;
    const id = `rec-test-${createdAt}-${Math.random().toString(36).slice(2, 7)}`;
    const rec = {
      id, createdAt, duration: seconds,
      width: mode === "camera" ? 320 : W, height: mode === "camera" ? 240 : H,
      mode, title: o.title ?? `Recording · test ${id.slice(-5)}`,
      screen, camera, hasAudio: audio, ...(o.project ? { project: o.project } : {}), ...(o.events ? { events: o.events } : {}),
    };
    await new Promise<void>((resolve, reject) => {
      const req = indexedDB.open("gofully-video", 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("recordings")) req.result.createObjectStore("recordings", { keyPath: "id" }); };
      req.onsuccess = () => {
        const tx = req.result.transaction("recordings", "readwrite");
        tx.objectStore("recordings").put(rec);
        tx.oncomplete = () => { req.result.close(); resolve(); };
        tx.onerror = () => reject(tx.error);
      };
    });
    return id;
  }, opts);
}

export interface StoredRecording {
  id: string; mode: Mode; duration: number; width: number; height: number; title: string;
  hasAudio: boolean; screenBytes: number; cameraBytes: number; project: any;
}

/** Every stored recording, newest first, with blob sizes instead of blobs. */
export async function listStored(page: Page): Promise<StoredRecording[]> {
  return page.evaluate(() => new Promise<any[]>((resolve) => {
    const req = indexedDB.open("gofully-video", 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("recordings")) req.result.createObjectStore("recordings", { keyPath: "id" }); };
    req.onsuccess = () => {
      const get = req.result.transaction("recordings").objectStore("recordings").getAll();
      get.onsuccess = () => {
        req.result.close();
        resolve(get.result.sort((a: any, b: any) => b.createdAt - a.createdAt).map((r: any) => ({
          id: r.id, mode: r.mode, duration: r.duration, width: r.width, height: r.height, title: r.title,
          hasAudio: r.hasAudio, screenBytes: r.screen?.size ?? 0, cameraBytes: r.camera?.size ?? 0, project: r.project ?? null,
        })));
      };
    };
  }));
}

/** Open a recording in the Studio and wait until the timeline and preview are ready. */
export async function openStudio(page: Page, base: string, id: string): Promise<void> {
  await page.goto(`${base}/studio.html?id=${encodeURIComponent(id)}`);
  await page.locator("#studio:not(.hidden)").waitFor();
  await page.locator("#clipLane .clip").first().waitFor();
  await page.waitForFunction(() => (document.getElementById("time")?.textContent || "").includes("/"));
}

/** Wait for the debounced autosave to land, then return the stored project. */
export async function savedProject(page: Page, id: string): Promise<any> {
  await page.waitForTimeout(700);
  return (await listStored(page)).find((r) => r.id === id)?.project;
}

/** Studio timeline counters read from the DOM. */
export async function timeline(page: Page): Promise<{ clips: number; zooms: number; now: string; total: string }> {
  return page.evaluate(() => {
    const [now, total] = (document.getElementById("time")!.textContent || "").split("/").map((s) => s.trim());
    return { clips: document.querySelectorAll("#clipLane .clip").length, zooms: document.querySelectorAll("#zoomLane .zoom").length, now, total };
  });
}

/** "00:04.5" → 4.5 */
export const secs = (t: string) => { const [m, s] = t.split(":"); return Number(m) * 60 + Number(s); };

/** Move the playhead with the arrow keys (0.1 s per press, 1 s with Shift). */
export async function seekBy(page: Page, seconds: number): Promise<void> {
  // A focused slider would take the arrow keys, so let go of focus first.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.locator("#preview").hover();
  const whole = Math.trunc(seconds), tenths = Math.round((seconds - whole) * 10);
  for (let i = 0; i < Math.abs(whole); i++) await page.keyboard.press(whole > 0 ? "Shift+ArrowRight" : "Shift+ArrowLeft");
  for (let i = 0; i < Math.abs(tenths); i++) await page.keyboard.press(tenths > 0 ? "ArrowRight" : "ArrowLeft");
  await page.waitForTimeout(150);
}

/** RGB of the Studio preview at a fraction of its width and height. */
export async function previewPixel(page: Page, fx: number, fy: number): Promise<[number, number, number]> {
  return page.evaluate(([x, y]) => {
    const c = document.getElementById("preview") as HTMLCanvasElement;
    const d = c.getContext("2d")!.getImageData(Math.round(x * (c.width - 1)), Math.round(y * (c.height - 1)), 1, 1).data;
    return [d[0], d[1], d[2]] as [number, number, number];
  }, [fx, fy]);
}

/** Seeded camera footage is orange, screen footage is blue. */
export const isCameraColour = ([r, g, b]: number[]) => r > b + 40 && r > g + 40 && g < 150; // orange, not the yellow block
export const isScreenColour = ([r, g, b]: number[]) => b > r + 40 && b > g;

/** Preview canvas size in pixels. */
export const previewSize = (page: Page) => page.evaluate(() => {
  const c = document.getElementById("preview") as HTMLCanvasElement;
  return { w: c.width, h: c.height };
});

/**
 * Skip a test that needs the MP4 fast path when this browser cannot encode AAC.
 * Playwright's bundled Chromium on Linux (the GitHub runners) has no AAC encoder, so the studio
 * correctly falls back to real-time export and writes VP9 into the MP4. Desktop Chrome has the encoder.
 */
export async function skipWithoutAac(page: Page): Promise<void> {
  const ok = await page.evaluate(async () => {
    try {
      const r = await AudioEncoder.isConfigSupported({ codec: "mp4a.40.2", sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 });
      return !!r.supported;
    } catch { return false; }
  });
  test.skip(!ok, "this Chromium has no AAC encoder (the fast MP4 path needs one)");
}
