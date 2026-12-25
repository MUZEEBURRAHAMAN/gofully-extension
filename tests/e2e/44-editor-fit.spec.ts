import { test, expect } from "../fixtures/extension";

/** The editor opens with the picture fitted to the space between the tool rail and the side panel. */
for (const [width, height] of [[1280, 720], [1440, 900], [900, 700]]) {
  test(`TC-EDIT-FIT: a wide capture fits the canvas area at ${width}x${height}`, async ({ context, extensionId }) => {
    const page = await context.newPage();
    await page.setViewportSize({ width, height });
    await page.goto(`chrome-extension://${extensionId}/settings.html`);
    await page.evaluate(async () => {
      const c = document.createElement("canvas");
      c.width = 2560; c.height = 1266;
      c.getContext("2d")!.fillRect(0, 0, c.width, c.height);
      await chrome.storage.session.set({ lastCaptureDataUrl: c.toDataURL("image/png") });
    });
    await page.goto(`chrome-extension://${extensionId}/editor.html`);
    await expect(page.locator("#canvasDrawBadge, .canvas-container").first()).toBeAttached();
    await expect.poll(() => page.evaluate(() => document.querySelector(".canvas-container")?.getBoundingClientRect().width ?? 0)).toBeGreaterThan(400);
    const overflow = await page.evaluate(() => {
      const w = document.getElementById("canvasContainer")!;
      return { x: w.scrollWidth - w.clientWidth, y: w.scrollHeight - w.clientHeight };
    });
    expect(overflow).toEqual({ x: 0, y: 0 });
  });
}
