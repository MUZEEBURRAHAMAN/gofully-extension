import fs from "fs";
import { test, expect } from "../fixtures/extension";

/** QA list, step 1: export quality, Beautify on tall pages, the editor's own capture, and session reset. */

async function seed(serviceWorker: any, w: number, h: number, color = "#ffffff") {
  await serviceWorker.evaluate(async ({ w, h, color }: any) => {
    const c = new OffscreenCanvas(w, h);
    const x = c.getContext("2d")!;
    x.fillStyle = color; x.fillRect(0, 0, w, h);
    x.fillStyle = "#111"; x.font = "22px sans-serif";
    for (let y = 30; y < h; y += 400) x.fillText("GoFully QA " + y, 40, y);
    const blob = await c.convertToBlob();
    const url = await new Promise<string>((r) => { const f = new FileReader(); f.onload = () => r(f.result as string); f.readAsDataURL(blob); });
    await chrome.storage.session.set({ lastCaptureDataUrl: url });
  }, { w, h, color });
}

async function openEditor(context: any, extensionId: string, width: number) {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/editor.html`);
  await expect(page.locator("#dimensions")).toContainText(String(width), { timeout: 30000 });
  return page;
}

/** Saves through a button and returns the file's extension and pixel size. */
async function save(page: any, selector: string) {
  const [dl] = await Promise.all([page.waitForEvent("download"), page.evaluate((s: string) => (document.querySelector(s) as HTMLElement).click(), selector)]);
  const b64 = fs.readFileSync((await dl.path())!).toString("base64");
  const ext = dl.suggestedFilename().split(".").pop()!;
  const size = await page.evaluate(async (src: string) => { const i = new Image(); i.src = src; await i.decode(); return [i.naturalWidth, i.naturalHeight]; },
    `data:image/${ext === "jpg" ? "jpeg" : ext};base64,${b64}`);
  return { ext, size };
}

const openGroups = (page: any) => page.evaluate(() => document.querySelectorAll("details.bf-group").forEach((d: any) => (d.open = true)));

test("TC-QA-01: an edited export keeps the capture's exact pixel size", async ({ context, serviceWorker, extensionId }) => {
  await seed(serviceWorker, 2528, 6000);
  const page = await openEditor(context, extensionId, 2528);
  await page.evaluate(() => {
    const c = (window as any).__fabricCanvas;
    const Rect = c.getObjects()[0].constructor;
    c.add(new Rect(c.getObjects()[0].getElement(), { left: 4, top: 4, scaleX: 0.002, scaleY: 0.002 }));
  });
  await page.evaluate(() => localStorage.setItem("gf-editor-annot-choice", "include"));
  for (const button of ["#save-btn", "#save-jpg-btn", "#save-webp-btn"]) {
    expect((await save(page, button)).size).toEqual([2528, 6000]);
  }
});

test("TC-QA-01b: a small capture is saved at its own size, not stretched to 4K", async ({ context, serviceWorker, extensionId }) => {
  await seed(serviceWorker, 500, 300);
  const page = await openEditor(context, extensionId, 500);
  for (const button of ["#save-btn", "#save-jpg-btn", "#save-webp-btn"]) expect((await save(page, button)).size).toEqual([500, 300]);
});

test("TC-QA-02: a page too tall for WebP is saved as a full-size PNG", async ({ context, serviceWorker, extensionId }) => {
  await seed(serviceWorker, 800, 18000);
  const page = await openEditor(context, extensionId, 800);
  expect(await save(page, "#save-webp-btn")).toEqual({ ext: "png", size: [800, 18000] });
});

test("TC-QA-03: a collage on a tall capture renders instead of 'Invalid image source'", async ({ context, serviceWorker, extensionId }) => {
  test.setTimeout(120000);
  await seed(serviceWorker, 2528, 21974);
  const page = await openEditor(context, extensionId, 2528);
  await page.locator("#tool-beautify").click();
  await openGroups(page);
  const extra = await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 2048; c.height = 1280; return c.toDataURL().split(",")[1]; });
  await page.locator("#beautifyPanel input[type=file][multiple]").setInputFiles({ name: "a.png", mimeType: "image/png", buffer: Buffer.from(extra, "base64") });
  await page.locator(".bf-bg-swatch").nth(2).click();
  await expect(page.locator("#dimensions")).not.toContainText("2528 ×", { timeout: 60000 });
  await expect(page.locator("#toast")).not.toContainText("Invalid image source");
});

test("TC-QA-04: the editor saves the capture it opened, not a newer one", async ({ context, serviceWorker, extensionId }) => {
  await seed(serviceWorker, 500, 300);
  const page = await openEditor(context, extensionId, 500);
  await seed(serviceWorker, 640, 480, "#ff0000");
  expect((await save(page, "#save-btn")).size).toEqual([500, 300]);
});

test("TC-QA-05: Beautify uses the picture as cropped or marked now, not as first opened", async ({ context, serviceWorker, extensionId }) => {
  await seed(serviceWorker, 500, 300);
  const page = await openEditor(context, extensionId, 500);
  await page.locator("#tool-beautify").click();
  await page.locator("#tool-beautify").click(); // closed again, nothing applied
  await page.evaluate(() => {
    const c = (window as any).__fabricCanvas;
    const bg = c.getObjects()[0];
    c.add(new bg.constructor(bg.getElement(), { left: 0, top: 0, scaleX: bg.scaleX / 5, scaleY: bg.scaleY / 5 }));
  });
  await page.locator("#tool-beautify").click();
  await page.locator(".bf-bg-swatch").nth(2).click();
  await expect(page.locator("#dimensions")).not.toContainText("500 ×");
  // the mark was part of the source, so it is now flattened into the one background object
  expect(await page.evaluate(() => (window as any).__fabricCanvas.getObjects().length)).toBe(1);
});

test("TC-QA-06: downloading a capture ends Redact page and Draw on page on that tab", async ({ context, extensionId }) => {
  const url = "http://localhost:8085/test-page-plain-tall.html";
  const page = await context.newPage();
  await page.goto(url);
  const ext = await context.newPage();
  await ext.goto(`chrome-extension://${extensionId}/popup.html`);
  for (const mode of ["redact-page", "annotate-page"]) {
    await ext.evaluate(async ({ url, mode }: any) => {
      const [tab] = await chrome.tabs.query({ url });
      await chrome.runtime.sendMessage({ type: "INIT_INTERACTIVE_MODE", payload: { mode, tabId: tab.id } });
      await chrome.storage.session.set({ lastCaptureTabId: tab.id });
    }, { url, mode });
  }
  await expect(page.locator("#gofully-live-redact")).toBeAttached();
  await expect(page.locator("#gofully-annotate-host")).toBeAttached();
  await ext.evaluate(() => chrome.runtime.sendMessage({ type: "CAPTURE_DOWNLOADED" }));
  await expect(page.locator("#gofully-live-redact")).not.toBeAttached();
  await expect(page.locator("#gofully-annotate-host")).not.toBeAttached();
});
