import { test as base, chromium, expect, type BrowserContext, type Page } from "@playwright/test";
import { pathToExtension, resetVideoState, savedProject } from "../fixtures/video";

// TS-VID-TRACK: tab recordings track clicks, the cursor and shortcut keys in the recorded tab.
// Chrome picks the tab by its title (--auto-select-tab-capture-source-by-title), so this suite
// runs in its own browser.

const TITLE = "GF Track Page";
const PAGE = `<!doctype html><title>${TITLE}</title>
<body style="margin:0;font:16px sans-serif;background:#f5f5f5">
  <button id="go" style="position:absolute;left:180px;top:120px;width:160px;height:60px">Go</button>
  <input id="name" style="position:absolute;left:180px;top:240px">
  <input id="pw" type="password" style="position:absolute;left:180px;top:300px">
</body>`;

const test = base.extend<{ ctx: BrowserContext; extBase: string }>({
  ctx: async ({}, use) => {
    const ctx = await chromium.launchPersistentContext("", {
      headless: false,
      viewport: { width: 1280, height: 800 },
      permissions: ["camera", "microphone"],
      args: [
        ...(process.env.HEADED === "true" ? [] : ["--headless=new"]),
        `--disable-extensions-except=${pathToExtension}`,
        `--load-extension=${pathToExtension}`,
        "--no-sandbox",
        "--use-fake-device-for-media-stream",
        `--auto-select-tab-capture-source-by-title=${TITLE}`,
        "--autoplay-policy=no-user-gesture-required",
      ],
    });
    await ctx.route("https://gf-track.test/**", (r) => r.fulfill({ contentType: "text/html", body: PAGE }));
    await use(ctx);
    await ctx.close();
  },
  extBase: async ({ ctx }, use) => {
    let [sw] = ctx.serviceWorkers();
    if (!sw) sw = await ctx.waitForEvent("serviceworker");
    await use(`chrome-extension://${sw.url().split("/")[2]}`);
  },
});

async function storedEvents(page: Page): Promise<{ clicks: unknown[]; moves: unknown[]; keys: { label: string }[] } | null> {
  return page.evaluate(() => new Promise((resolve) => {
    const req = indexedDB.open("gofully-video", 1);
    req.onsuccess = () => {
      const q = req.result.transaction("recordings").objectStore("recordings").getAll();
      q.onsuccess = () => { req.result.close(); resolve(q.result[0]?.events ?? null); };
    };
  }));
}

async function recordTab(ctx: BrowserContext, extBase: string, act: (tab: Page) => Promise<void>): Promise<Page> {
  const tab = await ctx.newPage();
  await tab.goto("https://gf-track.test/");
  const rec = await ctx.newPage();
  await rec.goto(`${extBase}/studio.html`);
  await resetVideoState(rec);
  await rec.goto(`${extBase}/recorder.html?mode=screen`);
  await rec.selectOption("#countdown", "0");
  await rec.click("#startBtn");
  await expect(rec.locator("#stopBtn")).toBeVisible({ timeout: 15000 });
  await expect(rec.locator("body"), await rec.locator("body").getAttribute("data-track") ?? "").toHaveClass(/tracking/, { timeout: 5000 });
  await act(tab);
  await rec.waitForTimeout(600);
  await rec.click("#stopBtn");
  await rec.waitForURL(/studio\.html\?id=/, { timeout: 20000 });
  return rec;
}

test.describe("TS-VID-TRACK tab tracking", () => {
  test("TC-VID-TRACK-001 clicks, cursor and shortcuts are recorded; typing and password fields are not", async ({ ctx, extBase }) => {
    const rec = await recordTab(ctx, extBase, async (tab) => {
      await tab.mouse.move(100, 100);
      await tab.mouse.move(260, 150, { steps: 8 });
      await tab.mouse.click(260, 150);
      await tab.waitForTimeout(300);
      await tab.click("#name");
      await tab.keyboard.type("hello world");
      await tab.keyboard.press("Control+K");
      await tab.keyboard.press("Enter");
      await tab.click("#pw");
      await tab.keyboard.type("hunter2");
      await tab.keyboard.press("Enter");
    });
    const ev = await storedEvents(rec);
    expect(ev).not.toBeNull();
    expect(ev!.clicks.length).toBeGreaterThanOrEqual(3);
    expect(ev!.moves.length).toBeGreaterThan(3);
    const labels = ev!.keys.map((k) => k.label);
    expect(labels.some((l) => /^(⌃K|Ctrl\+K)$/.test(l))).toBe(true);
    expect(labels.filter((l) => l === "Enter")).toHaveLength(1); // the Enter in the password field is skipped
    expect(labels.some((l) => /^[a-z0-9 ]$/i.test(l))).toBe(false);
    expect(JSON.stringify(ev)).not.toContain("hunter2");
    expect(JSON.stringify(ev)).not.toContain("hello");
    // The click on the button lands where the button is (shares of the 1280×800 viewport).
    const first = ev!.clicks[0] as { x: number; y: number };
    expect(first.x).toBeCloseTo(260 / 1280, 1);
    expect(first.y).toBeCloseTo(150 / 800, 1);
  });

  test("TC-VID-TRACK-002 the Studio offers clicks and keys, and Auto zoom makes zooms at the clicks", async ({ ctx, extBase }) => {
    const rec = await recordTab(ctx, extBase, async (tab) => {
      await tab.waitForTimeout(700);
      await tab.mouse.click(260, 150);
      await tab.waitForTimeout(1500);
      await tab.keyboard.press("Control+K");
      await tab.waitForTimeout(800);
    });
    await rec.locator("#studio:not(.hidden)").waitFor();
    await expect(rec.locator("#curSec")).toBeVisible();
    await expect(rec.locator("#curClicks")).toBeChecked();
    await expect(rec.locator("#curKeys")).toBeChecked();
    await rec.click("#autoZoomBtn");
    await expect(rec.locator("#zoomLane .zoom")).toHaveCount(1);
    const id = new URL(rec.url()).searchParams.get("id")!;
    const p = await savedProject(rec, id);
    expect(p.zooms[0]).toMatchObject({ auto: true, follow: true });
    expect(p.zooms[0].x).toBeCloseTo(260 / 1280, 1);
    // Running it again replaces the auto zooms instead of stacking more.
    await rec.click("#autoZoomBtn");
    await expect(rec.locator("#zoomLane .zoom")).toHaveCount(1);
    await expect(rec.locator("#autoZoomBtn")).toContainText("Redo auto zoom");
    await rec.screenshot({ path: "tests/results/video-v14/tracking-studio.png" });
  });

  test("TC-VID-TRACK-003 Draw on page opens GoFully's drawing tools on the recorded tab", async ({ ctx, extBase }) => {
    const tab = await ctx.newPage();
    await tab.goto("https://gf-track.test/");
    const rec = await ctx.newPage();
    await rec.goto(`${extBase}/recorder.html?mode=screen`);
    await rec.selectOption("#countdown", "0");
    await rec.click("#startBtn");
    await expect(rec.locator("body")).toHaveClass(/tracking/, { timeout: 8000 });
    await expect(rec.locator("#drawBtn")).toBeVisible();
    await expect(rec.locator("#trackNote")).toBeVisible();
    await rec.click("#drawBtn");
    await expect(tab.locator("#gofully-annotate-host")).toBeAttached({ timeout: 5000 });
    await expect(rec.locator("#drawBtn")).toHaveAttribute("aria-pressed", "true");
    await rec.click("#blurBtn");
    await expect(tab.locator("#gofully-live-redact")).toBeAttached({ timeout: 5000 });
    // Stop puts the drawing tools away.
    await rec.click("#stopBtn");
    await rec.waitForURL(/studio\.html\?id=/, { timeout: 20000 });
    await expect(tab.locator("#gofully-annotate-host")).toHaveCount(0, { timeout: 5000 });
  });
});
