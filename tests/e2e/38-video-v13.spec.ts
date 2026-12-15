import { test, expect, skipWithoutAac, seedRecording, openStudio, seekBy } from "../fixtures/video";
import type { Page } from "@playwright/test";

// TS-VID-V13: v1.3 recording features.
//   Mic cleanup  noise suppression and echo cancellation switches on the recorder
//   Crash-safe   chunks backed up while recording; recover or discard after a crash
//   Waveform     the recording's sound drawn on every clip in the timeline

const STALE_WAIT = 7000; // a session is an orphan once it has been silent for 6 s

async function liveSessions(page: Page): Promise<{ id: string; activeMs: number }[]> {
  return page.evaluate(() => new Promise((resolve) => {
    const req = indexedDB.open("gofully-video-live", 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("sessions", { keyPath: "id" });
      req.result.createObjectStore("chunks", { keyPath: "key" });
    };
    req.onsuccess = () => {
      const q = req.result.transaction("sessions").objectStore("sessions").getAll();
      q.onsuccess = () => { req.result.close(); resolve(q.result); };
    };
    req.onerror = () => resolve([]);
  }));
}

async function liveChunkCount(page: Page): Promise<number> {
  return page.evaluate(() => new Promise((resolve) => {
    const req = indexedDB.open("gofully-video-live", 1);
    req.onsuccess = () => {
      if (!req.result.objectStoreNames.contains("chunks")) { req.result.close(); return resolve(0); }
      const q = req.result.transaction("chunks").objectStore("chunks").count();
      q.onsuccess = () => { req.result.close(); resolve(q.result); };
    };
    req.onerror = () => resolve(0);
  }));
}

/** Start a camera-only recording with no countdown on a fresh recorder page. */
async function startRecording(page: Page, base: string): Promise<void> {
  await page.goto(`${base}/recorder.html?mode=camera`);
  await page.selectOption("#countdown", "0");
  await page.click("#startBtn");
  await expect(page.locator("#stopBtn")).toBeVisible({ timeout: 15000 });
}

/** Record for a few seconds, then lose the tab without Stop (as a crash or a closed window would). */
async function crashDuringRecording(page: Page, base: string, seconds = 3): Promise<void> {
  const tab = await page.context().newPage();
  await startRecording(tab, base);
  await tab.waitForTimeout(seconds * 1000);
  await tab.close({ runBeforeUnload: false });
  await page.waitForTimeout(STALE_WAIT);
}

test.describe("TS-VID-V13 mic cleanup", () => {
  test("TC-VID-V13-001 the recorder shows Noise suppression and Echo cancellation, both on by default", async ({ vpage, base }) => {
    await vpage.goto(`${base}/recorder.html`);
    await expect(vpage.locator("#cleanRow")).toBeVisible();
    await expect(vpage.locator("#micNs")).toBeChecked();
    await expect(vpage.locator("#micEc")).toBeChecked();
  });

  test("TC-VID-V13-002 turning a switch off is remembered on the next visit", async ({ vpage, base }) => {
    await vpage.goto(`${base}/recorder.html`);
    await vpage.uncheck("#micNs");
    await vpage.reload();
    await expect(vpage.locator("#micNs")).not.toBeChecked();
    await expect(vpage.locator("#micEc")).toBeChecked();
  });

  test("TC-VID-V13-003 the switches are applied to the microphone Chrome opens", async ({ vpage, base }) => {
    await vpage.addInitScript(() => {
      const w = window as unknown as { __audio: MediaTrackConstraints[] };
      w.__audio = [];
      const orig = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = (c) => { if (c?.audio && typeof c.audio === "object") w.__audio.push(c.audio); return orig(c); };
    });
    await vpage.goto(`${base}/recorder.html`);
    await expect.poll(() => vpage.evaluate(() => (window as unknown as { __audio: unknown[] }).__audio.length)).toBeGreaterThan(0);
    await vpage.uncheck("#micEc");
    await expect.poll(() => vpage.evaluate(() => {
      const a = (window as unknown as { __audio: MediaTrackConstraints[] }).__audio;
      return a[a.length - 1];
    })).toMatchObject({ echoCancellation: false, noiseSuppression: true });
  });

  test("TC-VID-V13-004 the cleanup row hides when No microphone is chosen", async ({ vpage, base }) => {
    await vpage.goto(`${base}/recorder.html`);
    await expect(vpage.locator("#cleanRow")).toBeVisible();
    await vpage.selectOption("#micSelect", "");
    await expect(vpage.locator("#cleanRow")).toBeHidden();
  });
});

test.describe("TS-VID-V13 crash-safe recording", () => {
  test("TC-VID-V13-010 chunks are written to disk while recording", async ({ vpage, base }) => {
    await startRecording(vpage, base);
    await vpage.waitForTimeout(2600);
    expect(await liveChunkCount(vpage)).toBeGreaterThanOrEqual(2);
    const [s] = await liveSessions(vpage);
    expect(s.activeMs).toBeGreaterThan(1000);
    await vpage.click("#stopBtn");
    await expect(vpage).toHaveURL(/studio\.html\?id=/, { timeout: 20000 });
  });

  test("TC-VID-V13-011 a clean Stop leaves no backup behind", async ({ vpage, base }) => {
    await startRecording(vpage, base);
    await vpage.waitForTimeout(1500);
    await vpage.click("#stopBtn");
    await expect(vpage).toHaveURL(/studio\.html\?id=/, { timeout: 20000 });
    await expect.poll(() => liveSessions(vpage)).toHaveLength(0);
    expect(await liveChunkCount(vpage)).toBe(0);
  });

  test("TC-VID-V13-012 Discard leaves no backup behind", async ({ vpage, base }) => {
    await startRecording(vpage, base);
    await vpage.waitForTimeout(1500);
    vpage.once("dialog", (d) => void d.accept());
    await vpage.click("#discardBtn");
    await expect(vpage.locator("#startBtn")).toBeVisible();
    await expect.poll(() => liveSessions(vpage)).toHaveLength(0);
  });

  test("TC-VID-V13-013 after a crash the recorder offers to recover, and Recover opens it in the Studio", async ({ vpage, base }) => {
    await crashDuringRecording(vpage, base, 3);
    await vpage.goto(`${base}/recorder.html`);
    const bar = vpage.locator("#recoverBar");
    await expect(bar).toBeVisible();
    await expect(bar).toContainText("didn't finish saving");
    await vpage.click("#recoverBtn");
    await expect(vpage).toHaveURL(/studio\.html\?id=/, { timeout: 15000 });
    await expect(vpage.locator("#recTitle")).toContainText("Recovered recording");
    // Chunks are saved every second, so a crash loses at most the last second of a 3 s take.
    await expect(vpage.locator("#recMeta")).toContainText(/00:0[1-3]/);
    await expect.poll(() => liveSessions(vpage)).toHaveLength(0);
  });

  test("TC-VID-V13-014 the recovered video plays the recorded footage", async ({ vpage, base }) => {
    await crashDuringRecording(vpage, base, 3);
    await vpage.goto(`${base}/recorder.html`);
    await vpage.click("#recoverBtn");
    await expect(vpage.locator("#studio")).toBeVisible({ timeout: 15000 });
    await seekBy(vpage, 1);
    // The fake camera is green: the recovered footage fills the preview.
    await expect.poll(() => vpage.evaluate(() => {
      const c = document.getElementById("preview") as HTMLCanvasElement;
      const [r, g, b] = c.getContext("2d")!.getImageData(c.width / 2, c.height / 2, 1, 1).data;
      return g > r + 40 && g > b + 40;
    }), { timeout: 5000 }).toBe(true);
  });

  test("TC-VID-V13-015 Discard on the recovery banner throws the backup away", async ({ vpage, base }) => {
    await crashDuringRecording(vpage, base, 2);
    await vpage.goto(`${base}/recorder.html`);
    await expect(vpage.locator("#recoverBar")).toBeVisible();
    vpage.once("dialog", (d) => void d.accept());
    await vpage.click("#recoverDiscardBtn");
    await expect(vpage.locator("#recoverBar")).toBeHidden();
    await expect.poll(() => liveSessions(vpage)).toHaveLength(0);
  });

  test("TC-VID-V13-016 the Studio library offers recovery too", async ({ vpage, base }) => {
    await crashDuringRecording(vpage, base, 2);
    await vpage.goto(`${base}/studio.html`);
    await expect(vpage.locator("#libRecover")).toBeVisible();
    await expect(vpage.locator("#libRecoverText")).toContainText("didn't finish saving");
    await vpage.click("#libRecoverBtn");
    await expect(vpage).toHaveURL(/studio\.html\?id=/, { timeout: 15000 });
    await expect(vpage.locator("#studio")).toBeVisible();
  });

  test("TC-VID-V13-017 a recording still running in another tab is not offered for recovery", async ({ vpage, base }) => {
    const tab = await vpage.context().newPage();
    await startRecording(tab, base);
    await tab.waitForTimeout(STALE_WAIT); // longer than the stale window, but chunks keep arriving
    await vpage.goto(`${base}/recorder.html`);
    await vpage.waitForTimeout(500);
    await expect(vpage.locator("#recoverBar")).toBeHidden();
    await tab.click("#stopBtn");
    await expect(tab).toHaveURL(/studio\.html\?id=/, { timeout: 20000 });
  });
});

test.describe("TS-VID-V13 waveform", () => {
  test("TC-VID-V13-020 a recording with sound shows a waveform on its own sound lane", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const wave = vpage.locator("#audLane .aud .wave");
    await expect(wave).toHaveCount(1, { timeout: 10000 });
    await expect(wave).toHaveCSS("background-image", /data:image\/png/);
  });

  test("TC-VID-V13-021 a recording without sound shows no waveform", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3, audio: false }));
    await vpage.waitForTimeout(1500);
    await expect(vpage.locator("#audLane .aud .wave")).toHaveCount(0);
  });

  test("TC-VID-V13-022 after a split each clip shows its own part of the waveform", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 6 }));
    await expect(vpage.locator("#audLane .aud .wave")).toHaveCount(1, { timeout: 10000 });
    await vpage.keyboard.press("Home");
    await seekBy(vpage, 3);
    await vpage.keyboard.press("s");
    const waves = vpage.locator("#audLane .aud .wave");
    await expect(waves).toHaveCount(2);
    const pos = await waves.evaluateAll((els) => els.map((e) => (e as HTMLElement).style.backgroundPosition));
    expect(pos[0]).not.toBe(pos[1]);
  });

  test("TC-VID-V13-023 turning Audio off dims the waveform", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    const wave = vpage.locator("#audLane .aud .wave");
    await expect(wave).toHaveCount(1, { timeout: 10000 });
    await vpage.locator("#audioOn").uncheck({ force: true });
    await expect(vpage.locator("#audLane")).toHaveClass(/off/);
  });

  test("TC-VID-V13-024 the waveform has real bars, not a flat line", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await expect(vpage.locator("#audLane .aud .wave")).toHaveCount(1, { timeout: 10000 });
    const tallest = await vpage.locator("#audLane .aud .wave").evaluate(async (el) => {
      const url = getComputedStyle(el).backgroundImage.slice(5, -2);
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width; c.height = img.height;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let maxH = 0;
      for (let x = 0; x < c.width; x += 3) {
        let h = 0;
        for (let y = 0; y < c.height; y++) if (d[(y * c.width + x) * 4 + 3] > 100) h++;
        maxH = Math.max(maxH, h);
      }
      return maxH / c.height;
    });
    expect(tallest).toBeGreaterThan(0.5);
  });
});

// ── Faster export ────────────────────────────────────────────────────────────
import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

function probeFile(file: string): { width: number; height: number; fps: number; duration: number; audio: boolean; vcodec: string; frames: number } {
  const out = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", file]).toString());
  const v = out.streams.find((s: { codec_type: string }) => s.codec_type === "video");
  const [n, d] = String(v.avg_frame_rate || v.r_frame_rate).split("/").map(Number);
  return { width: v.width, height: v.height, fps: d ? n / d : n, duration: Number(out.format.duration), audio: out.streams.some((s: { codec_type: string }) => s.codec_type === "audio"), vcodec: v.codec_name, frames: Number(v.nb_read_frames) };
}

async function exportSettings(page: Page, format: "mp4" | "webm", quality: "720" | "1080", fps: "30" | "60"): Promise<void> {
  await page.click("#exOptBtn");
  await page.click(`#fmtSeg button[data-v="${format}"]`);
  await page.click(`#qSeg button[data-v="${quality}"]`);
  await page.click(`#fpsSeg button[data-v="${fps}"]`);
  await page.keyboard.press("Escape");
}

async function timedExport(page: Page): Promise<{ file: string; ms: number }> {
  const dl = page.waitForEvent("download", { timeout: 90000 });
  const t0 = Date.now();
  await page.click("#exportBtn");
  const d = await dl;
  const ms = Date.now() - t0;
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "gf-fast-")), "out.bin");
  await d.saveAs(file);
  return { file, ms };
}

test.describe("TS-VID-V13 faster export", () => {
  test("TC-VID-V13-030 MP4 export takes the fast path and keeps an exact frame rate", async ({ vpage, base }) => {
    await skipWithoutAac(vpage);
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3, width: 640, height: 360 }));
    await exportSettings(vpage, "mp4", "720", "30");
    const { file } = await timedExport(vpage);
    await expect(vpage.locator("body")).toHaveAttribute("data-export-path", "fast");
    const p = probeFile(file);
    expect(p.vcodec).toBe("h264");
    expect([p.width, p.height]).toEqual([1280, 720]);
    expect(p.fps).toBeCloseTo(30, 1); // the real-time exporter could drift to 29; frame-by-frame can't
    expect(p.audio).toBe(true);
    expect(Math.abs(p.frames - 90)).toBeLessThanOrEqual(2);
  });

  test("TC-VID-V13-031 WebM export takes the fast path with VP9 and Opus", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2 }));
    await exportSettings(vpage, "webm", "720", "30");
    const { file } = await timedExport(vpage);
    await expect(vpage.locator("body")).toHaveAttribute("data-export-path", "fast");
    const p = probeFile(file);
    expect(p.vcodec).toBe("vp9");
    expect(p.audio).toBe(true);
  });

  test("TC-VID-V13-032 the fast path is quicker than the recording is long", async ({ vpage, base }) => {
    await skipWithoutAac(vpage);
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 8, width: 640, height: 360 }));
    await exportSettings(vpage, "mp4", "720", "30");
    const { file, ms } = await timedExport(vpage);
    await expect(vpage.locator("body")).toHaveAttribute("data-export-path", "fast");
    expect(probeFile(file).duration).toBeGreaterThan(7.4);
    expect(ms).toBeLessThan(8000 * 0.75); // real time would be 8 s plus setup
  });

  test("TC-VID-V13-033 a cut is left out and the length matches the edit", async ({ vpage, base }) => {
    await skipWithoutAac(vpage);
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await exportSettings(vpage, "mp4", "720", "30");
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await vpage.keyboard.press("Delete");
    const { file } = await timedExport(vpage);
    await expect(vpage.locator("body")).toHaveAttribute("data-export-path", "fast");
    const p = probeFile(file);
    expect(p.duration).toBeGreaterThan(1.6);
    expect(p.duration).toBeLessThan(2.5);
  });

  test("TC-VID-V13-034 a sped-up clip with sound uses the real-time exporter so the pitch stays right", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await exportSettings(vpage, "mp4", "720", "30");
    await vpage.locator("#clipLane .clip").click();
    await vpage.click('#speedSeg button[data-v="2"]');
    const { file } = await timedExport(vpage);
    await expect(vpage.locator("body")).toHaveAttribute("data-export-path", "realtime");
    expect(probeFile(file).duration).toBeLessThan(2.7);
  });

  test("TC-VID-V13-035 a sped-up clip without sound still takes the fast path", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await exportSettings(vpage, "mp4", "720", "30");
    await vpage.locator("#audioOn").uncheck({ force: true });
    await vpage.locator("#clipLane .clip").click();
    await vpage.click('#speedSeg button[data-v="2"]');
    const { file } = await timedExport(vpage);
    await expect(vpage.locator("body")).toHaveAttribute("data-export-path", "fast");
    const p = probeFile(file);
    expect(p.duration).toBeGreaterThan(1.6);
    expect(p.duration).toBeLessThan(2.4);
    expect(p.audio).toBe(false);
  });

  test("TC-VID-V13-036 the exported picture is the edit: screen + camera bubble on the chosen background", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2, mode: "screen-camera", width: 640, height: 360 }));
    await vpage.click('#bgGrid .sw[data-v="black"]');
    await exportSettings(vpage, "mp4", "720", "30");
    const { file } = await timedExport(vpage);
    const png = file + ".png";
    execFileSync("ffmpeg", ["-v", "error", "-ss", "1", "-i", file, "-frames:v", "1", "-y", png]);
    const colours = await vpage.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width; c.height = img.height;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      const at = (fx: number, fy: number) => Array.from(g.getImageData(Math.round(fx * c.width), Math.round(fy * c.height), 1, 1).data).slice(0, 3);
      return { corner: at(0.01, 0.01), middle: at(0.4, 0.5), bubble: at(0.88, 0.82) };
    }, fs.readFileSync(png).toString("base64"));
    expect(Math.max(...colours.corner)).toBeLessThan(30);                                   // black background
    expect(colours.middle[2]).toBeGreaterThan(colours.middle[0] + 40);                       // blue screen footage
    expect(colours.bubble[0]).toBeGreaterThan(colours.bubble[2] + 40);                       // orange camera bubble
  });

  test("TC-VID-V13-037 Cancel stops a fast export without downloading", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 10, width: 640, height: 360 }));
    await exportSettings(vpage, "mp4", "1080", "60");
    let downloaded = false;
    vpage.on("download", () => { downloaded = true; });
    await vpage.click("#exportBtn");
    await expect(vpage.locator("#exportBtn")).toHaveClass(/run/);
    await vpage.waitForTimeout(400);
    await vpage.click("#exportBtn");
    await expect(vpage.locator("#status")).toContainText("cancelled", { timeout: 15000 });
    await vpage.waitForTimeout(1000);
    expect(downloaded).toBe(false);
  });
});

// ── Start bar ────────────────────────────────────────────────────────────────
test.describe("TS-VID-V13 start bar", () => {
  async function openBar(page: Page, base: string, mode = "camera"): Promise<Page> {
    await page.goto(`${base}/popup.html`);
    await page.waitForTimeout(300);
    await page.click("#kindVideo");
    const [bar] = await Promise.all([page.context().waitForEvent("page"), page.click(`.rec-btn[data-rec="${mode}"]`)]);
    await bar.waitForLoadState("domcontentloaded");
    return bar;
  }

  test("TC-VID-V13-040 the popup's record buttons open the recorder as a small floating window", async ({ vpage, base }) => {
    const bar = await openBar(vpage, base);
    expect(new URL(bar.url()).searchParams.get("bar")).toBe("1");
    await expect(bar.locator("body")).toHaveClass(/\bbar\b/);
    const type = await bar.evaluate(async () => { const t = await chrome.tabs.getCurrent(); return (await chrome.windows.get(t!.windowId)).type; });
    expect(type).toBe("popup"); // (headless Chrome reports every window at full size, so the width isn't checked)
    await expect(bar.locator(".top")).toBeHidden();
    await expect(bar.locator("#startBtn")).toBeVisible();
  });

  test("TC-VID-V13-041 once recording, the bar shows only the slim controls", async ({ vpage, base }) => {
    const bar = await openBar(vpage, base);
    await bar.selectOption("#countdown", "0");
    await bar.click("#startBtn");
    await expect(bar.locator("#stopBtn")).toBeVisible({ timeout: 15000 });
    await expect(bar.locator(".setup")).toBeHidden();
    await expect(bar.locator("#pauseBtn")).toBeVisible();
    await expect(bar.locator(".live .note")).toBeHidden();
    await bar.waitForTimeout(1500);
    // Stop opens the edit in a full tab and the bar closes itself
    const [studio] = await Promise.all([bar.context().waitForEvent("page"), bar.click("#stopBtn")]);
    await expect(studio).toHaveURL(/studio\.html\?id=/, { timeout: 20000 });
    await expect.poll(() => bar.isClosed(), { timeout: 10000 }).toBe(true);
    const type = await studio.evaluate(async () => { const t = await chrome.tabs.getCurrent(); return (await chrome.windows.get(t!.windowId)).type; });
    expect(type).toBe("normal");
  });

  test("TC-VID-V13-042 opened directly as a tab, the recorder keeps the full page layout", async ({ vpage, base }) => {
    await vpage.goto(`${base}/recorder.html`);
    await expect(vpage.locator("body")).not.toHaveClass(/\bbar\b/);
    await expect(vpage.locator(".top")).toBeVisible();
  });
});

// ── Translations ─────────────────────────────────────────────────────────────
test.describe("TS-VID-V13 translations", () => {
  async function setLanguage(page: Page, base: string, language: string): Promise<void> {
    if (!page.url().startsWith(base)) await page.goto(`${base}/studio.html`);
    await page.evaluate(async (language) => {
      const cur = ((await chrome.storage.sync.get("settings")).settings as object) || {};
      await chrome.storage.sync.set({ settings: { ...cur, language } });
    }, language);
  }
  test.afterEach(async ({ vpage, base }) => { await setLanguage(vpage, base, "system"); });

  for (const [lang, start, studio, rec] of [
    ["de", "Aufnahme starten", "Exportieren", "Aufnahmen"],
    ["es", "Empezar a grabar", "Exportar", "Grabaciones"],
    ["fr", "Démarrer l'enregistrement", "Exporter", "Enregistrements"],
    ["pt", "Começar a gravar", "Exportar", "Gravações"],
  ] as const) {
    test(`TC-VID-V13-05x the recorder and Studio speak ${lang}`, async ({ vpage, base }) => {
      await setLanguage(vpage, base, lang);
      await vpage.goto(`${base}/recorder.html`);
      await expect(vpage.locator("#startBtn")).toContainText(start);
      await expect(vpage.locator("#libraryLink")).toHaveText(rec);
      await expect(vpage.locator("html")).toHaveAttribute("lang", lang);
      await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2 }));
      await expect(vpage.locator("#exLab")).toHaveText(studio);
    });
  }

  test("TC-VID-V13-055 text set later is translated too: status, counts and dialogs", async ({ vpage, base }) => {
    await setLanguage(vpage, base, "de");
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await expect(vpage.locator("#zoomSum")).toHaveText("0 Zooms");
    await vpage.keyboard.press("Home");
    await vpage.keyboard.press("z");
    await vpage.keyboard.press("Escape");
    await expect(vpage.locator("#zoomSum")).toHaveText("1 Zoom");
    await expect(vpage.locator("#playBtn")).toHaveAttribute("title", "Abspielen (Leertaste)");
    await vpage.goto(`${base}/studio.html`);
    await vpage.locator("#libGrid .rec .gb").first().click();
    await expect(vpage.locator(".confirm")).toContainText("Diese Aufnahme löschen?");
  });

  test("TC-VID-V13-056 the popup's Video tab follows the language", async ({ vpage, base }) => {
    await setLanguage(vpage, base, "fr");
    await vpage.goto(`${base}/popup.html`);
    await vpage.click("#kindVideo");
    await expect(vpage.locator("#kindVideo")).toContainText("Vidéo");
    await expect(vpage.locator('.rec-btn[data-rec="screen"] .m-name')).toHaveText("Enregistrer l'écran");
    await expect(vpage.locator("#recLibraryBtn")).toHaveText("Mes enregistrements");
  });

  test("TC-VID-V13-057 English stays English, and an unsupported language falls back to English", async ({ vpage, base }) => {
    await setLanguage(vpage, base, "ja");
    await vpage.goto(`${base}/recorder.html`);
    await expect(vpage.locator("#startBtn")).toContainText("Start recording");
  });
});
