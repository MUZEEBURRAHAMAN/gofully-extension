import { test, expect, seedRecording, openStudio, previewPixel, isCameraColour } from "../fixtures/video";
import type { Page, BrowserContext } from "@playwright/test";
import fs from "fs";
import path from "path";

// TS-VID-LINK: every way into and out of the video screens, end to end.
// Each test follows one user path, checks that every link on the screens it passes
// resolves to a real extension page, records console errors, page errors and failed
// requests, and saves a screenshot of each screen to tests/results/video-audit/.

const SHOTS = path.resolve(process.cwd(), "tests/results/video-audit");
fs.mkdirSync(SHOTS, { recursive: true });

type Problem = { where: string; what: string };
const problems: Problem[] = [];

/** Watch one page for console errors, uncaught errors and failed requests. */
function watch(page: Page, where: string): void {
  page.on("console", (m) => { if (m.type() === "error" && !m.location().url.startsWith("blob:")) problems.push({ where, what: `console: ${m.text()} @ ${m.location().url}` }); });
  page.on("pageerror", (e) => problems.push({ where, what: `page error: ${e.message}` }));
  page.on("requestfailed", (r) => {
    const u = r.url();
    if (u.startsWith("blob:") || u.startsWith("data:")) return; // object URLs cut off by navigation are expected
    problems.push({ where, what: `request failed: ${u} (${r.failure()?.errorText})` });
  });
  page.on("response", (r) => { if (r.status() >= 400) problems.push({ where, what: `HTTP ${r.status()}: ${r.url()}` }); });
}

async function shot(page: Page, name: string): Promise<void> {
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
}

/** Every visible link on the page must point at a file that exists in the extension. */
async function checkLinks(page: Page, where: string): Promise<string[]> {
  const hrefs = await page.$$eval("a[href]", (as) => as
    .filter((a) => (a as HTMLElement).offsetParent !== null || getComputedStyle(a).display !== "none")
    .map((a) => (a as HTMLAnchorElement).href));
  for (const href of hrefs) {
    if (!href.startsWith("chrome-extension://")) { problems.push({ where, what: `external link: ${href}` }); continue; }
    const ok = await page.evaluate(async (u) => { try { const r = await fetch(u); return r.ok; } catch { return false; } }, href);
    if (!ok) problems.push({ where, what: `broken link: ${href}` });
  }
  return hrefs;
}

/** Every button must have a name a screen reader can say. */
async function checkButtons(page: Page, where: string): Promise<void> {
  const unnamed = await page.$$eval("button", (bs) => bs
    .filter((b) => (b as HTMLElement).offsetParent !== null)
    .filter((b) => !(b.getAttribute("aria-label") || b.textContent?.trim() || b.getAttribute("title")))
    .map((b) => b.id || b.className));
  for (const u of unnamed) problems.push({ where, what: `button without a name: ${u}` });
}

async function newTabFrom(page: Page, click: () => Promise<unknown>): Promise<Page> {
  const [tab] = await Promise.all([page.context().waitForEvent("page"), click()]);
  await tab.waitForLoadState("domcontentloaded");
  return tab;
}

async function popupOnVideo(ctx: BrowserContext, base: string): Promise<Page> {
  const p = await ctx.newPage();
  watch(p, "popup");
  await p.goto(`${base}/popup.html`);
  await p.waitForTimeout(300);
  await p.click("#kindVideo");
  return p;
}

test.describe.configure({ mode: "serial" });

test.describe("TS-VID-LINK video links and flows", () => {
  test.afterAll(() => {
    const out = path.join(SHOTS, "problems.json");
    fs.writeFileSync(out, JSON.stringify(problems, null, 2));
  });

  test("TC-VID-LINK-001 popup Video tab: each record button opens the recorder in that mode", async ({ vpage, base }) => {
    const ctx = vpage.context();
    let popup = await popupOnVideo(ctx, base);
    await shot(popup, "01-popup-video-tab");
    await checkButtons(popup, "popup");
    for (const mode of ["screen", "screen-camera", "camera"]) {
      if (popup.isClosed()) popup = await popupOnVideo(ctx, base);
      const tab = await newTabFrom(popup, () => popup.click(`.rec-btn[data-rec="${mode}"]`));
      watch(tab, `recorder (${mode})`);
      const u = new URL(tab.url());
      expect(u.pathname).toBe("/recorder.html");
      expect(u.searchParams.get("mode")).toBe(mode);
      await expect(tab.locator(`[data-mode="${mode}"]`)).toHaveAttribute("aria-pressed", "true");
      await tab.waitForTimeout(800); // camera preview starts
      await shot(tab, `02-recorder-${mode}`);
      // The setup card fits a 900 px tall window without scrolling.
      expect(await tab.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
      await checkLinks(tab, `recorder (${mode})`);
      await checkButtons(tab, `recorder (${mode})`);
      await tab.close();
    }
  });

  test("TC-VID-LINK-002 popup Recordings opens the Studio library, empty state links to the recorder", async ({ vpage, base }) => {
    const popup = await popupOnVideo(vpage.context(), base);
    const lib = await newTabFrom(popup, () => popup.click("#recLibraryBtn"));
    watch(lib, "studio library (empty)");
    expect(new URL(lib.url()).pathname).toBe("/studio.html");
    await expect(lib.locator("#library")).toBeVisible();
    await expect(lib.locator(".empty")).toContainText("No recordings yet");
    await shot(lib, "03-studio-library-empty");
    const links = await checkLinks(lib, "studio library (empty)");
    expect(links.some((h) => h.endsWith("/recorder.html"))).toBe(true);
    await lib.click('.empty a[href="recorder.html"]');
    await expect(lib).toHaveURL(/recorder\.html$/);
    await lib.close();
  });

  test("TC-VID-LINK-003 recorder: Recordings link opens the library", async ({ vpage, base }) => {
    watch(vpage, "recorder");
    await vpage.goto(`${base}/recorder.html`);
    await vpage.click("#libraryLink");
    await expect(vpage).toHaveURL(/studio\.html$/);
    await expect(vpage.locator("#library")).toBeVisible();
  });

  test("TC-VID-LINK-004 full flow: record, stop, land in Studio with the new recording", async ({ vpage, base }) => {
    watch(vpage, "record flow");
    await vpage.goto(`${base}/recorder.html?mode=camera`);
    await vpage.selectOption("#countdown", "0");
    await vpage.click("#startBtn");
    await expect(vpage.locator("#stopBtn")).toBeVisible({ timeout: 15000 });
    await vpage.waitForTimeout(2500);
    await shot(vpage, "04-recorder-recording");
    await vpage.click("#stopBtn");
    await expect(vpage).toHaveURL(/studio\.html\?id=/, { timeout: 20000 });
    await expect(vpage.locator("#studio")).toBeVisible({ timeout: 15000 });
    // The fake camera is green; the default background is pale blue. The camera must fill the frame.
    await expect.poll(async () => { const [r, g, b] = await previewPixel(vpage, 0.5, 0.5); return g > r + 40 && g > b + 40; }, { timeout: 5000 }).toBe(true);
    await shot(vpage, "05-studio-after-recording");
  });

  test("TC-VID-LINK-005 Studio editor: links, library round trip, every inspector page", async ({ vpage, base }) => {
    watch(vpage, "studio editor");
    const id = await seedRecording(vpage, { seconds: 6, mode: "screen-camera" });
    await openStudio(vpage, base, id);
    await shot(vpage, "06-studio-editor");
    await checkLinks(vpage, "studio editor");
    await checkButtons(vpage, "studio editor");

    // Zoom page
    await vpage.keyboard.press("Home");
    await vpage.keyboard.press("z");
    await expect(vpage.locator("#zoomPage")).toBeVisible();
    await shot(vpage, "07-studio-zoom-page");
    await vpage.keyboard.press("Escape");

    // Clip page
    await vpage.locator("#clipLane .clip").first().click();
    await shot(vpage, "08-studio-clip-page");
    await vpage.keyboard.press("Escape");

    // Camera layouts
    for (const layout of ["bubble", "circle", "split", "camera", "screen"]) {
      const tile = vpage.locator(`#layoutGrid [data-v="${layout}"]`);
      if (await tile.count()) { await tile.click(); await shot(vpage, `09-studio-camera-${layout}`); }
      else problems.push({ where: "studio editor", what: `camera layout tile not found: ${layout}` });
    }

    // Right-click menu on the timeline
    await vpage.locator("#clipLane .clip").first().click({ button: "right" });
    // The menu covers the lanes it was opened on, not the transport and time readout above them.
    const menu = (await vpage.locator("#ctxMenu").boundingBox())!;
    const readout = (await vpage.locator(".controls").boundingBox())!;
    expect(menu.y).toBeGreaterThanOrEqual(readout.y + readout.height - 1);
    await shot(vpage, "10-studio-context-menu");
    await vpage.keyboard.press("Escape");

    // Library and back
    await vpage.click("#libBtn");
    await expect(vpage).toHaveURL(/studio\.html$/);
    await expect(vpage.locator("#libGrid .rec")).toHaveCount(1);
    await shot(vpage, "11-studio-library");
    await checkLinks(vpage, "studio library");
    await vpage.locator("#libGrid .rec").first().click();
    await expect(vpage).toHaveURL(/studio\.html\?id=/);
    await expect(vpage.locator("#studio")).toBeVisible();

    // New recording button
    await vpage.click("#newBtn");
    await expect(vpage).toHaveURL(/recorder\.html$/);
  });

  test("TC-VID-LINK-006 Screen recording without camera: 'Record with camera' link opens the recorder in Screen + camera", async ({ vpage, base }) => {
    watch(vpage, "studio (screen only)");
    const id = await seedRecording(vpage, { seconds: 4, mode: "screen" });
    await openStudio(vpage, base, id);
    const link = vpage.locator("#camRecord");
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeVisible();
    await shot(vpage, "12-studio-no-camera");
    await link.click();
    await expect(vpage).toHaveURL(/recorder\.html\?mode=screen-camera$/);
    await expect(vpage.locator('[data-mode="screen-camera"]')).toHaveAttribute("aria-pressed", "true");
  });

  test("TC-VID-LINK-007 an old or deleted recording link falls back to the library", async ({ vpage, base }) => {
    watch(vpage, "studio (missing id)");
    await vpage.goto(`${base}/studio.html?id=does-not-exist`);
    await expect(vpage).toHaveURL(/studio\.html$/);
    await expect(vpage.locator("#library")).toBeVisible();
    await expect(vpage.locator("#libMissing")).toBeVisible();
    await expect(vpage.locator("#libMissing")).toContainText("isn't on this device");
    await shot(vpage, "13-studio-missing-recording");
    await vpage.reload();
    await expect(vpage.locator("#libMissing")).toBeHidden(); // the message is shown once, not on every reload
  });

  test("TC-VID-LINK-009 a camera-only recording shows the camera in the preview", async ({ vpage, base }) => {
    watch(vpage, "studio (camera only)");
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3, mode: "camera" }));
    await expect.poll(() => previewPixel(vpage, 0.5, 0.5).then(isCameraColour), { timeout: 5000 }).toBe(true);
    await shot(vpage, "15-studio-camera-only");
  });

  test("TC-VID-LINK-008 export menu and settings open without errors", async ({ vpage, base }) => {
    watch(vpage, "studio export");
    const id = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, id);
    const settings = vpage.locator("#exOptBtn");
    if (await settings.count()) { await settings.click(); await shot(vpage, "14-studio-export-settings"); await vpage.keyboard.press("Escape"); }
    else problems.push({ where: "studio export", what: "export settings button not found" });
  });
});
