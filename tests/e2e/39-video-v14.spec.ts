import { test, expect, skipWithoutAac, seedRecording, openStudio, seekBy, previewPixel, savedProject, isCameraColour, isScreenColour } from "../fixtures/video";
import type { Page } from "@playwright/test";
import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import zlib from "zlib";

// TS-VID-V14: v1.4 Studio features.
//   Overlays      text, image and blur boxes on their own lane, moved on the stage
//   Layout track  camera layout changes for part of the video
//   Cuts          fade between clips
//   Backgrounds   your own picture as the background, and a look for new recordings

/** A solid-colour PNG, built by hand so the test needs no image files. */
function png(w: number, h: number, [r, g, b]: [number, number, number]): Buffer {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf: Buffer) => { let c = 0xffffffff; for (const x of buf) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), Buffer.concat(Array.from({ length: w }, () => Buffer.from([r, g, b])))]);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const isRed = ([r, g, b]: number[]) => r > 180 && g < 80 && b < 80;
const isWhiteish = ([r, g, b]: number[]) => r > 225 && g > 225 && b > 225;

/** Share of near-white pixels in a small box around a point of the preview (text has dark letters on a white pill). */
async function whiteShare(page: Page, fx: number, fy: number, half = 0.04): Promise<number> {
  return page.evaluate(([x, y, hf]) => {
    const c = document.getElementById("preview") as HTMLCanvasElement;
    const w = Math.round(c.width * hf), h = Math.round(c.height * hf * 0.5);
    const d = c.getContext("2d")!.getImageData(Math.round(x * c.width) - w, Math.round(y * c.height) - h, w * 2, h * 2).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] > 225 && d[i + 1] > 225 && d[i + 2] > 225) n++;
    return n / (d.length / 4);
  }, [fx, fy, half]);
}

async function addFromMenu(page: Page, what: "zoom" | "layout" | "text" | "image" | "blur"): Promise<void> {
  await page.click("#addBtn");
  await page.click(`#addMenu [data-add="${what}"]`);
}

async function pickImage(page: Page, trigger: () => Promise<void>, colour: [number, number, number], w = 64, h = 64): Promise<void> {
  const chooser = page.waitForEvent("filechooser");
  await trigger();
  await (await chooser).setFiles({ name: "pic.png", mimeType: "image/png", buffer: png(w, h, colour) });
}

test.describe("TS-VID-V14 overlays", () => {
  test("TC-VID-V14-001 T adds a text overlay at the playhead; typing changes it on the video and the timeline", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await seekBy(vpage, 1);
    await vpage.keyboard.press("t");
    await expect(vpage.locator("#ovLane .zoom.ov")).toHaveCount(1);
    await expect(vpage.locator("#ovPage")).toBeVisible();
    await expect(vpage.locator("#ovText")).toBeFocused();
    await vpage.keyboard.type("Click Export");
    await expect(vpage.locator("#ovLane .zoom.ov .lbl-t")).toHaveText("Click Export");
    // The light style is a white pill low in the middle of the frame.
    expect(await whiteShare(vpage, 0.5, 0.82)).toBeGreaterThan(0.4);
    const p = await savedProject(vpage, id);
    expect(p.overlays).toHaveLength(1);
    expect(p.overlays[0]).toMatchObject({ kind: "text", text: "Click Export", style: "light" });
    expect(p.overlays[0].start).toBeGreaterThan(0.8);
  });

  test("TC-VID-V14-002 a text overlay is dragged to a new place on the stage", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await seekBy(vpage, 1);
    await vpage.keyboard.press("t");
    await vpage.locator("#ovText").blur();
    const box = (await vpage.locator("#preview").boundingBox())!;
    await vpage.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.82);
    await vpage.mouse.down();
    await vpage.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.3, { steps: 6 });
    await vpage.mouse.up();
    expect(await whiteShare(vpage, 0.5, 0.3)).toBeGreaterThan(0.4);
    expect(await whiteShare(vpage, 0.5, 0.82)).toBeLessThan(0.05);
    const p = await savedProject(vpage, id);
    expect(p.overlays[0].y).toBeGreaterThan(0.25);
    expect(p.overlays[0].y).toBeLessThan(0.35);
    // Style and animation come from the inspector.
    await vpage.click('#ovStyleSeg button[data-v="dark"]');
    await vpage.click('#ovAnimSeg button[data-v="pop"]');
    expect((await savedProject(vpage, id)).overlays[0]).toMatchObject({ style: "dark", anim: "pop" });
    await vpage.screenshot({ path: "tests/results/video-v14/text-overlay.png" });
  });

  test("TC-VID-V14-003 an image overlay comes from a picked file and shows where it is placed", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await seekBy(vpage, 1);
    await pickImage(vpage, () => addFromMenu(vpage, "image"), [230, 20, 20]);
    await expect(vpage.locator("#ovLane .zoom.ov")).toHaveCount(1);
    await expect(vpage.locator("#ovImageOpts")).toBeVisible();
    await vpage.waitForTimeout(200);
    expect(isRed(await previewPixel(vpage, 0.86, 0.14))).toBe(true);
    const p = await savedProject(vpage, id);
    expect(p.overlays[0].kind).toBe("image");
    expect(p.overlays[0].src).toMatch(/^data:image\//);
  });

  test("TC-VID-V14-012 with the playhead at the end, Add still adds, on the last three seconds", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 6, mode: "screen-camera" });
    await openStudio(vpage, base, id);
    for (const what of ["zoom", "layout", "text", "blur"]) {
      await vpage.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await vpage.keyboard.press("End");
      await addFromMenu(vpage, what as "zoom");
    }
    await expect.poll(async () => (await savedProject(vpage, id))?.overlays?.length ?? 0).toBe(2);
    const p = await savedProject(vpage, id);
    expect(p.zooms).toHaveLength(1);
    expect(p.layouts).toHaveLength(1);
    expect(p.zooms[0].start).toBeCloseTo(3, 0);
  });

  test("TC-VID-V14-004 a blur box hides part of the screen and can switch to pixelate", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await seekBy(vpage, 1);
    const sharp = await vpage.evaluate(() => {
      const c = document.getElementById("preview") as HTMLCanvasElement;
      return Array.from(c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data.filter((_, i) => i % 4 === 0)).reduce((a, b) => a + b, 0);
    });
    await addFromMenu(vpage, "blur");
    await expect(vpage.locator("#ovBlurOpts")).toBeVisible();
    await expect(vpage.locator("#ovAnimOpts")).toBeHidden();
    // Cover the clock text in the top left of the seeded screen.
    const p0 = await savedProject(vpage, id);
    expect(p0.overlays[0]).toMatchObject({ kind: "blur", mode: "blur" });
    await vpage.click('#ovModeSeg button[data-v="pixelate"]');
    expect((await savedProject(vpage, id)).overlays[0].mode).toBe("pixelate");
    await vpage.screenshot({ path: "tests/results/video-v14/blur-box.png" });
    const blurred = await vpage.evaluate(() => {
      const c = document.getElementById("preview") as HTMLCanvasElement;
      return Array.from(c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data.filter((_, i) => i % 4 === 0)).reduce((a, b) => a + b, 0);
    });
    expect(blurred).not.toBe(sharp);
    // Delete removes it.
    await vpage.click("#ovDel");
    await expect(vpage.locator("#ovLane .zoom.ov")).toHaveCount(0);
    await expect(vpage.locator("#lookPage")).toBeVisible();
  });
});

test.describe("TS-VID-V14 layout track", () => {
  test("TC-VID-V14-010 a camera layout change shows only the camera for its stretch, then goes back", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 5, mode: "screen-camera" });
    await openStudio(vpage, base, id);
    await expect(vpage.locator("#layLane")).toBeVisible();
    await seekBy(vpage, 1);
    await addFromMenu(vpage, "layout");
    await expect(vpage.locator("#layLane .zoom.lay")).toHaveCount(1);
    await expect(vpage.locator("#layPage")).toBeVisible();
    await expect(vpage.locator('#laySeg button[data-v="camera"]')).toHaveAttribute("aria-pressed", "true");
    await seekBy(vpage, 1.5); // middle of the 3 s block
    expect(isCameraColour(await previewPixel(vpage, 0.3, 0.5))).toBe(true);
    await vpage.screenshot({ path: "tests/results/video-v14/layout-change.png" });
    await seekBy(vpage, 2);   // after it
    expect(isScreenColour(await previewPixel(vpage, 0.3, 0.5))).toBe(true);
    const p = await savedProject(vpage, id);
    expect(p.layouts).toHaveLength(1);
    expect(p.layouts[0].layout).toBe("camera");
  });

  test("TC-VID-V14-011 the layout lane is hidden for screen-only recordings", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, id);
    await expect(vpage.locator("#layLane")).toBeHidden();
    await vpage.click("#addBtn");
    await expect(vpage.locator('#addMenu [data-add="layout"]')).toBeHidden();
  });
});

test.describe("TS-VID-V14 cuts and backgrounds", () => {
  test("TC-VID-V14-020 Fade between clips dips to the background at the cut", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await expect(vpage.locator("#cutSec")).toBeHidden();
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await vpage.keyboard.press("Escape"); // the new clip is selected; go back to the look
    await expect(vpage.locator("#cutSec")).toBeVisible();
    await vpage.locator("#fadeOn").check();
    await vpage.click('#bgGrid button[data-v="black"]'); // the default background is blue, like the screen
    await vpage.keyboard.press("Escape");
    // The playhead sits on the cut: the screen has faded to the background.
    await seekBy(vpage, 0.1);
    await seekBy(vpage, -0.1);
    const dip = await previewPixel(vpage, 0.5, 0.5);
    expect(dip[0] + dip[1] + dip[2]).toBeLessThan(60);
    await seekBy(vpage, 1);
    expect(isScreenColour(await previewPixel(vpage, 0.5, 0.5))).toBe(true);
    expect((await savedProject(vpage, id)).transition).toMatchObject({ kind: "fade" });
  });

  test("TC-VID-V14-021 your own picture becomes the background", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, id);
    await pickImage(vpage, () => vpage.click("#bgOwn"), [230, 20, 20], 200, 120);
    await expect(vpage.locator("#bgOwn")).toHaveAttribute("aria-pressed", "true");
    expect(isRed(await previewPixel(vpage, 0.01, 0.01))).toBe(true);
    const p = await savedProject(vpage, id);
    expect(p.background).toBe("image");
    expect(p.bgImage).toMatch(/^data:image\//);
    // Another background, then back to the picture without picking it again.
    await vpage.click('#bgGrid button[data-v="black"]');
    await vpage.click("#bgOwn");
    expect(isRed(await previewPixel(vpage, 0.01, 0.01))).toBe(true);
  });

  test("TC-VID-V14-022 a look marked for new recordings is used by the next recording", async ({ vpage, base }) => {
    const first = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, first);
    await vpage.click('#bgGrid button[data-v="sunset"]');
    await vpage.locator("#lookDefault").check();
    const second = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, second);
    await expect(vpage.locator('#bgGrid button[data-v="sunset"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator("#lookDefault")).toBeChecked();
    // Changing the look unticks it; the stored default stays until you untick it.
    await vpage.click('#bgGrid button[data-v="white"]');
    await expect(vpage.locator("#lookDefault")).not.toBeChecked();
  });
});

test.describe("TS-VID-V14 export", () => {
  test("TC-VID-V14-030 overlays and layout changes are in the exported file (fast path)", async ({ vpage, base }) => {
    await skipWithoutAac(vpage);
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await vpage.keyboard.press("t");
    await vpage.keyboard.type("Hello");
    await vpage.locator("#ovText").blur();
    await vpage.click("#ovBack");
    const dl = vpage.waitForEvent("download", { timeout: 90000 });
    await vpage.click("#exportBtn");
    const d = await dl;
    await expect(vpage.locator("body")).toHaveAttribute("data-export-path", "fast");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gf-v14-"));
    const file = path.join(dir, "out.mp4");
    await d.saveAs(file);
    const frame = path.join(dir, "f.png");
    execFileSync("ffmpeg", ["-v", "error", "-ss", "1.5", "-i", file, "-frames:v", "1", "-y", frame]);
    const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", file]).toString());
    const v = probe.streams.find((s: { codec_type: string }) => s.codec_type === "video");
    const bw = Math.round(v.width * 0.06), bh = Math.round(v.height * 0.03);
    const rgb = execFileSync("ffmpeg", ["-v", "error", "-i", frame, "-vf", `crop=${bw}:${bh}:${Math.round(v.width * 0.5) - bw / 2}:${Math.round(v.height * 0.82) - bh / 2}`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
    let white = 0;
    for (let i = 0; i < rgb.length; i += 3) if (isWhiteish([rgb[i], rgb[i + 1], rgb[i + 2]])) white++;
    expect(white / (rgb.length / 3)).toBeGreaterThan(0.3);
  });
});

test.describe("TS-VID-V14 clicks and keys", () => {
  const events = {
    clicks: [{ t: 1.0, x: 0.75, y: 0.7 }],
    moves: [[0.2, 0.2, 0.2], [0.9, 0.7, 0.68], [1.0, 0.75, 0.7], [3, 0.75, 0.7]],
    keys: [{ t: 2.0, label: "⌘K" }],
  };

  test("TC-VID-V14-040 click ripples and shortcut captions are drawn from the tracked events", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4, events });
    await openStudio(vpage, base, id);
    await expect(vpage.locator("#curSec")).toBeVisible();
    await expect(vpage.locator("#curNote")).toContainText("1 click and 1 shortcut");
    await vpage.click('#bgGrid button[data-v="black"]');
    // 0.2 s after the click: a blue ring around (0.75, 0.7) of the screen.
    await seekBy(vpage, 1.2);
    const ring = await vpage.evaluate(() => {
      const c = document.getElementById("preview") as HTMLCanvasElement;
      const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 2] > 200 && d[i] < 80 && d[i + 1] > 80 && d[i + 1] < 140) n++;
      return n;
    });
    expect(ring).toBeGreaterThan(30);
    // At 2.1 s the ⌘K pill sits low in the middle.
    await seekBy(vpage, 0.9);
    const pill = await previewPixel(vpage, 0.48, 0.91);
    expect(pill[0] + pill[1] + pill[2]).toBeLessThan(120);
    // Switched off, neither is drawn.
    await vpage.locator("#curKeys").uncheck();
    const off = await previewPixel(vpage, 0.48, 0.91);
    expect(off[0] + off[1] + off[2]).toBeGreaterThan(120);
  });

  test("TC-VID-V14-041 recordings without tracking have no Clicks and keys section", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, id);
    await expect(vpage.locator("#curSec")).toBeHidden();
  });
});

test.describe("TS-VID-V14 sound lane and eye switches", () => {
  test("TC-VID-V14-050 the eye on the clip lane leaves the footage out and brings it back", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, id);
    await vpage.click('#bgGrid button[data-v="black"]');
    await expect(vpage.locator("#videoEye")).toHaveAttribute("aria-pressed", "true");
    expect(isScreenColour(await previewPixel(vpage, 0.5, 0.5))).toBe(true);
    await vpage.click("#videoEye");
    await expect(vpage.locator("#videoEye")).toHaveAttribute("aria-pressed", "false");
    await expect(vpage.locator("#clipLane")).toHaveClass(/off/);
    const px = await previewPixel(vpage, 0.5, 0.5);
    expect(px[0] + px[1] + px[2]).toBeLessThan(40); // only the black background
    expect((await savedProject(vpage, id)).videoHidden).toBe(true);
    await vpage.click("#videoEye");
    expect(isScreenColour(await previewPixel(vpage, 0.5, 0.5))).toBe(true);
  });

  test("TC-VID-V14-051 sound has its own lane, and its eye turns the sound off and on", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, id);
    await expect(vpage.locator("#audLane .aud")).toHaveCount(1);
    await expect(vpage.locator("#clipLane .clip .wave")).toHaveCount(0);
    await vpage.click("#audioEye");
    await expect(vpage.locator("#audioEye")).toHaveAttribute("aria-pressed", "false");
    await expect(vpage.locator("#audLane")).toHaveClass(/off/);
    await expect(vpage.locator("#audioOn")).not.toBeChecked(); // the Audio section follows
    expect((await savedProject(vpage, id)).audio.enabled).toBe(false);
    // Clicking a sound block selects its clip.
    await vpage.locator("#audLane .aud").click();
    await expect(vpage.locator("#clipPage")).toBeVisible();
  });

  test("TC-VID-V14-052 recordings without sound have no sound lane", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3, audio: false }));
    await expect(vpage.locator("#audLane")).toBeHidden();
    await expect(vpage.locator("#audioEye")).toBeHidden();
  });
});

test.describe("TS-VID-V14 export dialog", () => {
  /** Count the names GoFully hands to chrome.downloads (Playwright renames the files it intercepts). */
  const spyNames = (page: Page) => page.evaluate(() => {
    const w = window as unknown as { __names: string[] };
    w.__names = [];
    const real = chrome.downloads.download.bind(chrome.downloads);
    (chrome.downloads as { download: typeof real }).download = ((o: chrome.downloads.DownloadOptions) => { w.__names.push(o.filename ?? ""); return real(o); }) as typeof real;
  });
  const askOn = (page: Page) => page.evaluate(() => localStorage.removeItem("gfExportAskName"));

  test("TC-VID-V14-055 Export opens a dialog with a preview, the name and the settings; the file and recording take the name", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, id);
    await askOn(vpage);
    await spyNames(vpage);
    await vpage.click("#exportBtn");
    const d = vpage.locator("#exportDialog");
    await expect(d).toBeVisible();
    await expect(vpage.locator("#xName")).toBeFocused();
    await expect(vpage.locator("#xName")).toHaveValue(/Recording - test/);
    await expect(d.locator("#xExt")).toHaveText(".mp4");
    await expect(d.locator("#xInfo")).toContainText(/1920 × 1080 · 00:0\d · about [\d.]+ MB/);
    // The preview is the current frame, not an empty box.
    const lit = await vpage.locator("#xPreview").evaluate((c: HTMLCanvasElement) => { const px = c.getContext("2d")!.getImageData(c.width / 2, c.height / 2, 1, 1).data; return px[0] + px[1] + px[2]; });
    expect(lit).toBeGreaterThan(0);
    // Settings change the info line and the extension, and are the project's export settings.
    await d.locator('#xQ button[data-v="720"]').click();
    await d.locator('#xFmt button[data-v="webm"]').click();
    await expect(d.locator("#xInfo")).toContainText("1280 × 720");
    await expect(d.locator("#xExt")).toHaveText(".webm");
    await vpage.locator("#xName").fill("Invoice demo: v2");
    const dl = vpage.waitForEvent("download", { timeout: 60000 });
    await vpage.click("#xStart");
    await dl;
    await expect(d.locator("#xDone")).toBeVisible({ timeout: 30000 });
    await expect(d.locator("#xSaved")).toContainText("Invoice demo- v2.webm");
    expect(await vpage.evaluate(() => (window as unknown as { __names: string[] }).__names)).toEqual(["Invoice demo- v2.webm"]); // ":" can't be in a file name
    await expect(vpage.locator("#recTitle")).toHaveText("Invoice demo- v2");
    const p = await savedProject(vpage, id);
    expect(p.export).toMatchObject({ format: "webm", quality: 720 });
    await d.locator("#xCancel").click(); // "Done"
    await expect(d).toBeHidden();
  });

  test("TC-VID-V14-056 Cancel closes the dialog without exporting", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await askOn(vpage);
    let downloaded = false;
    vpage.on("download", () => { downloaded = true; });
    await vpage.click("#exportBtn");
    await expect(vpage.locator("#exportDialog")).toBeVisible();
    await vpage.keyboard.press("Escape");
    await expect(vpage.locator("#exportDialog")).toBeHidden();
    await vpage.click("#exportBtn");
    await vpage.click("#xCancel");
    await expect(vpage.locator("#exportDialog")).toBeHidden();
    await vpage.waitForTimeout(500);
    expect(downloaded).toBe(false);
  });

  test("TC-VID-V14-057 untick Show these options every time and the next Export saves straight away", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await askOn(vpage);
    await vpage.click("#exportBtn");
    await vpage.locator("#xAsk").uncheck();
    let dl = vpage.waitForEvent("download", { timeout: 60000 });
    await vpage.click("#xStart");
    await dl;
    await vpage.locator("#xCancel").click();
    dl = vpage.waitForEvent("download", { timeout: 60000 });
    await vpage.click("#exportBtn");
    await dl;
    await expect(vpage.locator("#exportDialog")).toBeHidden();
    await vpage.click("#exOptBtn");
    await expect(vpage.locator("#askName")).not.toBeChecked();
  });
});

test.describe("TS-VID-V14 first-visit tour", () => {
  test("TC-VID-V14-060 the first visit walks through each part of the editor, once", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 3 });
    await vpage.evaluate(() => localStorage.removeItem("gfStudioTourDone"));
    await openStudio(vpage, base, id);
    const tour = vpage.locator("#tour");
    await expect(tour).toBeVisible({ timeout: 5000 });
    await expect(vpage.locator("#tourTitle")).toHaveText("Your video");
    const total = Number((await vpage.locator("#tourStep").textContent())!.match(/of (\d+)/)![1]);
    expect(total).toBeGreaterThanOrEqual(8); // no camera: the layout step is skipped
    await expect(vpage.locator("#tourPrev")).toBeHidden();
    const titles = [await vpage.locator("#tourTitle").textContent()];
    for (let i = 1; i < total; i++) { await vpage.click("#tourNext"); titles.push(await vpage.locator("#tourTitle").textContent()); }
    expect(titles).toEqual(expect.arrayContaining(["Your recording", "Sound", "Zooms", "Text, images and blur", "Export"]));
    expect(titles).not.toContain("Camera layout");
    await expect(vpage.locator("#tourNext")).toHaveText("Done");
    await vpage.screenshot({ path: "tests/results/video-v14/tour-last.png" });
    await vpage.click("#tourPrev");
    await expect(vpage.locator("#tourStep")).toHaveText(`Step ${total - 1} of ${total}`);
    await vpage.keyboard.press("Escape");
    await expect(tour).toBeHidden();
    // Not again on the next visit, but How it works replays it.
    await openStudio(vpage, base, id);
    await vpage.waitForTimeout(1200);
    await expect(tour).toBeHidden();
    await vpage.click("#tourBtn");
    await expect(tour).toBeVisible();
    await expect(vpage.locator("#tourStep")).toHaveText(`Step 1 of ${total}`);
  });

  test("TC-VID-V14-061 the top bar says My recordings", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await expect(vpage.locator("#libBtn")).toHaveText("My recordings");
    await expect(vpage.locator("#tourBtn")).toBeVisible();
  });
});
