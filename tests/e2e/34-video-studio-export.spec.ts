import { test, expect, skipWithoutAac, seedRecording, openStudio, timeline, secs, seekBy } from "../fixtures/video";
import type { Page } from "@playwright/test";
import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

// TS-VID-EXP: Export from the Studio. The status line, settings menu, the capsule that fills as a
// progress bar, cancel, Show in folder, Download original, and the exported file itself, which is
// checked with ffprobe (container, size, frame rate, duration, sound).

const hasFfprobe = (() => { try { execFileSync("ffprobe", ["-version"], { stdio: "ignore" }); return true; } catch { return false; } })();

interface Probe { width: number; height: number; fps: number; duration: number; audio: boolean; vcodec: string }
function probe(file: string): Probe {
  const out = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file]).toString());
  const v = out.streams.find((s: any) => s.codec_type === "video");
  const [n, d] = String(v.avg_frame_rate || v.r_frame_rate).split("/").map(Number);
  return { width: v.width, height: v.height, fps: d ? n / d : n, duration: Number(out.format.duration), audio: out.streams.some((s: any) => s.codec_type === "audio"), vcodec: v.codec_name };
}

async function setExport(page: Page, opts: { format?: "mp4" | "webm"; quality?: "720" | "1080" | "0"; fps?: "30" | "60" }): Promise<void> {
  await page.click("#exOptBtn");
  if (opts.format) await page.click(`#fmtSeg button[data-v="${opts.format}"]`);
  if (opts.quality) await page.click(`#qSeg button[data-v="${opts.quality}"]`);
  if (opts.fps) await page.click(`#fpsSeg button[data-v="${opts.fps}"]`);
  await page.keyboard.press("Escape");
}

/** Click Export and save the file; returns its local path. */
async function exportFile(page: Page, timeout = 60000): Promise<string> {
  const dl = page.waitForEvent("download", { timeout });
  await page.click("#exportBtn");
  const d = await dl;
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "gf-export-")), "out.bin");
  await d.saveAs(file);
  return file;
}

const head = (file: string, n = 12) => fs.readFileSync(file).subarray(0, n);

test.describe("TS-VID-EXP export settings and status", () => {
  test("TC-VID-EXP-001 the status line names format, size, frame rate and length", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3, width: 640, height: 360 }));
    await expect(vpage.locator("#status")).toHaveText(/^MP4 · 1920×1080 · 60 fps · 00:0[23]$/);
  });

  test("TC-VID-EXP-002 the settings menu opens and closes from its button, Escape and an outside click", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.click("#exOptBtn");
    await expect(vpage.locator("#exMenu")).toBeVisible();
    await expect(vpage.locator("#exOptBtn")).toHaveAttribute("aria-expanded", "true");
    await vpage.keyboard.press("Escape");
    await expect(vpage.locator("#exMenu")).toBeHidden();
    await vpage.click("#exOptBtn");
    await vpage.mouse.click(10, 70);
    await expect(vpage.locator("#exMenu")).toBeHidden();
    await vpage.click("#exOptBtn");
    await vpage.click("#exOptBtn");
    await expect(vpage.locator("#exMenu")).toBeHidden();
  });

  test("TC-VID-EXP-003 the menu offers MP4/WebM, 720p/1080p/Original, 30/60 fps and the original file", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.click("#exOptBtn");
    await expect(vpage.locator("#fmtSeg button")).toHaveText(["MP4", "WebM"]);
    await expect(vpage.locator("#qSeg button")).toHaveText(["720p", "1080p", "Original"]);
    await expect(vpage.locator("#fpsSeg button")).toHaveText(["30 fps", "60 fps"]);
    await expect(vpage.locator("#rawBtn")).toHaveText("Download original recording");
  });

  test("TC-VID-EXP-004 clicks inside the menu don't close it", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.click("#exOptBtn");
    await vpage.click('#qSeg button[data-v="720"]');
    await vpage.click('#fpsSeg button[data-v="30"]');
    await expect(vpage.locator("#exMenu")).toBeVisible();
  });

  test("TC-VID-EXP-005 changing settings updates the status line", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { width: 640, height: 360 }));
    await setExport(vpage, { format: "webm", quality: "720", fps: "30" });
    await expect(vpage.locator("#status")).toHaveText(/^WEBM · 1280×720 · 30 fps/);
  });

  test("TC-VID-EXP-006 Original resolution uses the recording's own size", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { width: 640, height: 360 }));
    await setExport(vpage, { quality: "0" });
    await expect(vpage.locator("#status")).toHaveText(/· 640×360 ·/);
  });

  test("TC-VID-EXP-007 the canvas shape changes the export size", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { width: 640, height: 360 }));
    await vpage.click('#canvasSeg button[data-v="9:16"]');
    await expect(vpage.locator("#status")).toHaveText(/· 1080×1920 ·/);
  });

  test("TC-VID-EXP-008 export settings are saved with the project", async ({ vpage, base }) => {
    const id = await seedRecording(vpage);
    await openStudio(vpage, base, id);
    await setExport(vpage, { format: "webm", quality: "720", fps: "30" });
    await vpage.waitForTimeout(700);
    await openStudio(vpage, base, id);
    await expect(vpage.locator("#status")).toHaveText(/^WEBM · \d+×720 · 30 fps/);
  });

  test("TC-VID-EXP-009 the status line follows the edited length", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator("#clipLane .clip").click();
    await vpage.click('#speedSeg button[data-v="0.5"]');
    await expect(vpage.locator("#status")).toHaveText(/· 00:0[78]$/);
  });
});

test.describe("TS-VID-EXP exporting", () => {
  test.skip(!hasFfprobe, "ffprobe is needed to inspect exported files");

  test("TC-VID-EXP-020 MP4 export downloads an H.264 MP4 with sound at the chosen size and rate", async ({ vpage, base }) => {
    await skipWithoutAac(vpage);
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2, width: 640, height: 360 }));
    await setExport(vpage, { format: "mp4", quality: "720", fps: "30" });
    const file = await exportFile(vpage);
    expect(head(file).subarray(4, 8).toString()).toBe("ftyp");
    const p = probe(file);
    expect([p.width, p.height]).toEqual([1280, 720]);
    expect(p.vcodec).toBe("h264");
    expect(Math.round(p.fps)).toBe(30);
    expect(p.audio).toBe(true);
  });

  test("TC-VID-EXP-021 WebM export downloads a WebM file", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2 }));
    await setExport(vpage, { format: "webm", quality: "720", fps: "30" });
    const file = await exportFile(vpage);
    expect(head(file, 4).toString("hex")).toBe("1a45dfa3");
    expect(["vp8", "vp9"]).toContain(probe(file).vcodec);
  });

  test("TC-VID-EXP-022 the exported length matches the edit", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await setExport(vpage, { quality: "720", fps: "30" });
    const total = secs((await timeline(vpage)).total);
    const p = probe(await exportFile(vpage));
    expect(Math.abs(p.duration - total)).toBeLessThan(0.6);
  });

  test("TC-VID-EXP-023 a deleted section is left out of the export", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await setExport(vpage, { quality: "720", fps: "30" });
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await vpage.keyboard.press("Delete");
    const p = probe(await exportFile(vpage));
    expect(p.duration).toBeLessThan(2.8);
  });

  test("TC-VID-EXP-024 a 2× clip exports at half its length", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await setExport(vpage, { quality: "720", fps: "30" });
    await vpage.locator("#clipLane .clip").click();
    await vpage.click('#speedSeg button[data-v="2"]');
    const p = probe(await exportFile(vpage));
    expect(p.duration).toBeGreaterThan(1.4);
    expect(p.duration).toBeLessThan(2.7);
  });

  test("TC-VID-EXP-025 sound switched off exports a silent video", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2 }));
    await setExport(vpage, { quality: "720", fps: "30" });
    await vpage.locator("#audioOn").uncheck();
    expect(probe(await exportFile(vpage)).audio).toBe(false);
  });

  test("TC-VID-EXP-026 a recording without sound exports without an audio track", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2, audio: false }));
    await setExport(vpage, { quality: "720", fps: "30" });
    expect(probe(await exportFile(vpage)).audio).toBe(false);
  });

  test("TC-VID-EXP-027 a 9:16 canvas exports a portrait video", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2 }));
    await setExport(vpage, { quality: "720", fps: "30" });
    await vpage.click('#canvasSeg button[data-v="9:16"]');
    const p = probe(await exportFile(vpage));
    expect([p.width, p.height]).toEqual([720, 1280]);
  });

  test("TC-VID-EXP-028 camera-only recordings export", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2, mode: "camera" }));
    await setExport(vpage, { quality: "720", fps: "30" });
    const p = probe(await exportFile(vpage));
    expect(p.duration).toBeGreaterThan(1);
    expect(p.audio).toBe(true);
  });

  test("TC-VID-EXP-029 screen + camera recordings export", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2, mode: "screen-camera" }));
    await setExport(vpage, { quality: "720", fps: "30" });
    expect(probe(await exportFile(vpage)).duration).toBeGreaterThan(1);
  });

  // Fast export finishes short clips in well under a second, so the tests that watch an export
  // in progress use a longer recording at 1080p 60 fps.
  test("TC-VID-EXP-030 while exporting the capsule fills, counts up and offers Cancel", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 15 }));
    await setExport(vpage, { quality: "1080", fps: "60" });
    const dl = vpage.waitForEvent("download", { timeout: 60000 });
    await vpage.click("#exportBtn");
    await expect(vpage.locator("#exportBtn")).toHaveClass(/\brun\b/);
    await expect(vpage.locator("#exLab")).toHaveText(/^Exporting \d+%$/);
    await expect(vpage.locator("#status")).toHaveText(/left/);
    await vpage.locator("#exportBtn").hover();
    await expect(vpage.locator("#exportBtn .cancel")).toBeVisible();
    await dl;
  });

  test("TC-VID-EXP-031 when done the capsule flashes Exported, Show in folder appears and the status names the file", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2, title: "Recording · Demo take" }));
    await setExport(vpage, { quality: "720", fps: "30" });
    await exportFile(vpage);
    await expect(vpage.locator("#exportBtn")).toHaveClass(/\bdone\b/);
    await expect(vpage.locator("#exLab")).toHaveText("Exported");
    await expect(vpage.locator("#showBtn")).toBeVisible();
    await expect(vpage.locator("#status")).toHaveText("Saved Recording - Demo take.mp4");
    await expect(vpage.locator("#exLab")).toHaveText("Export", { timeout: 4000 });
  });

  test("TC-VID-EXP-032 clicking the capsule while exporting cancels without downloading", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 15 }));
    await setExport(vpage, { quality: "1080", fps: "60" });
    let downloaded = false;
    vpage.on("download", () => { downloaded = true; });
    await vpage.click("#exportBtn");
    await expect(vpage.locator("#exLab")).toHaveText(/^Exporting [1-9]\d*%$/);
    await vpage.click("#exportBtn");
    await expect(vpage.locator("#status")).toHaveText("Export cancelled", { timeout: 8000 });
    await expect(vpage.locator("#exLab")).toHaveText("Export");
    await vpage.waitForTimeout(1500);
    expect(downloaded).toBe(false);
  });

  test("TC-VID-EXP-033 a second export after a cancel works", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 15 }));
    await setExport(vpage, { quality: "1080", fps: "60" });
    await vpage.click("#exportBtn");
    await expect(vpage.locator("#exLab")).toHaveText(/^Exporting [1-9]\d*%$/);
    await vpage.click("#exportBtn");
    await expect(vpage.locator("#status")).toHaveText("Export cancelled", { timeout: 8000 });
    await setExport(vpage, { quality: "720", fps: "30" });
    expect(probe(await exportFile(vpage, 90000)).duration).toBeGreaterThan(10);
  });

  test("TC-VID-EXP-034 exporting pauses playback first", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await setExport(vpage, { quality: "720", fps: "30" });
    await vpage.click("#playBtn");
    const dl = vpage.waitForEvent("download", { timeout: 60000 });
    await vpage.click("#exportBtn");
    await expect(vpage.locator("#playBtn")).toHaveAttribute("aria-label", "Play");
    await dl;
  });

  test("TC-VID-EXP-035 exporting doesn't change the edit", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await setExport(vpage, { quality: "720", fps: "30" });
    const before = await timeline(vpage);
    await exportFile(vpage);
    const after = await timeline(vpage);
    expect([after.clips, after.zooms, after.total]).toEqual([before.clips, before.zooms, before.total]);
  });

  test("TC-VID-EXP-036 Download original saves the untouched WebM recording", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2 }));
    await vpage.click("#exOptBtn");
    const dl = vpage.waitForEvent("download", { timeout: 20000 });
    await vpage.click("#rawBtn");
    const d = await dl;
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "gf-raw-")), "raw.webm");
    await d.saveAs(file);
    expect(head(file, 4).toString("hex")).toBe("1a45dfa3");
    await expect(vpage.locator("#exMenu")).toBeHidden();
  });

  test("TC-VID-EXP-037 exporting logs no page errors", async ({ vpage, base }) => {
    const errors: string[] = [];
    vpage.on("pageerror", (e) => errors.push(e.message));
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2, mode: "screen-camera" }));
    await setExport(vpage, { quality: "720", fps: "30" });
    await vpage.keyboard.press("z");
    await exportFile(vpage);
    expect(errors).toEqual([]);
  });
});
