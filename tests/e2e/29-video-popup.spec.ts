import { test, expect, type Mode } from "../fixtures/video";
import type { Page } from "@playwright/test";

// TS-VID-POP: the popup's Image / Video switch and the Video tab (record buttons, options,
// Recordings link). The popup page is opened as a tab, so window.close() is a no-op here and
// new tabs are caught with the context's "page" event. A record button calls window.close(), which
// closes this tab, so tests that continue afterwards reopen the popup in a new page.
//
// The popup's own tab counts as a page where image capture isn't available, so the Image tab shows
// the "Capture isn't available here" panel in place of the capture modes. That doubles as a check
// that recording video still works on such pages.

async function openPopup(page: Page, base: string): Promise<void> {
  await page.goto(`${base}/popup.html`);
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(300); // stored tab choice and options load asynchronously
}

async function clickAndCatchTab(page: Page, selector: string, inspect?: (tab: Page) => Promise<void>): Promise<URL> {
  const [tab] = await Promise.all([page.context().waitForEvent("page"), page.click(selector)]);
  await tab.waitForLoadState("domcontentloaded").catch(() => {});
  const url = new URL(tab.url());
  await inspect?.(tab);
  await tab.close();
  return url;
}

/** The image side of the popup: capture modes, or the unavailable panel on this test tab. */
const imageSide = (page: Page) => page.locator("#modesSection .mode-btn:visible, #unsupportedPanel:visible").first();

test.describe("TS-VID-POP popup Video tab", () => {
  test("TC-VID-POP-001 shows an Image and a Video tab inside a labelled tablist", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    const list = vpage.locator('.kind[role="tablist"]');
    await expect(list).toHaveAttribute("aria-label", "Capture type");
    await expect(list.locator('[role="tab"]')).toHaveText(["Image", "Video"]);
  });

  test("TC-VID-POP-002 Image is selected by default and the Video section is hidden", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await expect(vpage.locator("#kindImage")).toHaveAttribute("aria-selected", "true");
    await expect(vpage.locator("#kindVideo")).toHaveAttribute("aria-selected", "false");
    await expect(vpage.locator("#videoSection")).toBeHidden();
    await expect(imageSide(vpage)).toBeVisible();
  });

  test("TC-VID-POP-003 choosing Video shows the three ways to record and hides the capture modes", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await expect(vpage.locator("#videoSection")).toBeVisible();
    await expect(vpage.locator(".rec-btn")).toHaveCount(3);
    await expect(vpage.locator("#modesSection")).toBeHidden();
  });

  test("TC-VID-POP-004 the image status line and unsupported-page panel stay hidden on the Video tab", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await expect(vpage.locator("#statusLine")).toBeHidden();
    await expect(vpage.locator("#unsupportedPanel")).toBeHidden();
  });

  test("TC-VID-POP-005 switching back to Image restores the capture modes", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await vpage.click("#kindImage");
    await expect(imageSide(vpage)).toBeVisible();
    await expect(vpage.locator("#videoSection")).toBeHidden();
    await expect(vpage.locator("#kindImage")).toHaveAttribute("aria-selected", "true");
  });

  test("TC-VID-POP-006 the Video tab is remembered the next time the popup opens", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await vpage.waitForTimeout(200);
    await openPopup(vpage, base);
    await expect(vpage.locator("#kindVideo")).toHaveAttribute("aria-selected", "true");
    await expect(vpage.locator("#videoSection")).toBeVisible();
  });

  test("TC-VID-POP-007 going back to Image is remembered too", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await vpage.click("#kindImage");
    await vpage.waitForTimeout(200);
    await openPopup(vpage, base);
    await expect(vpage.locator("#kindImage")).toHaveAttribute("aria-selected", "true");
    expect(await vpage.evaluate(async () => (await chrome.storage.local.get("popupKind")).popupKind)).toBe("image");
  });

  test("TC-VID-POP-008 each record button names what it records", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await expect(vpage.locator('.rec-btn[data-rec="screen"]')).toContainText("Record screen");
    await expect(vpage.locator('.rec-btn[data-rec="screen"]')).toContainText("A tab, a window or your whole screen");
    await expect(vpage.locator('.rec-btn[data-rec="screen-camera"]')).toContainText("Screen + camera");
    await expect(vpage.locator('.rec-btn[data-rec="camera"]')).toContainText("Camera only");
  });

  test("TC-VID-POP-009 options default to microphone on, tab audio on, 3 s countdown", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await expect(vpage.locator("#recMic")).toBeChecked();
    await expect(vpage.locator("#recSys")).toBeChecked();
    await expect(vpage.locator("#recCountdown")).toHaveValue("3");
  });

  test("TC-VID-POP-010 the countdown offers Off, 3 s and 5 s", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await expect(vpage.locator("#recCountdown option")).toHaveText(["Off", "3 s", "5 s"]);
    await expect(vpage.locator("#recCountdown")).toHaveAttribute("aria-label", "Countdown before recording");
  });

  for (const [mode, label] of [["screen", "Record screen"], ["screen-camera", "Screen + camera"], ["camera", "Camera only"]] as [Mode, string][]) {
    test(`TC-VID-POP-011 ${label} opens the recorder in ${mode} mode with the chosen options`, async ({ vpage, base }) => {
      await openPopup(vpage, base);
      await vpage.click("#kindVideo");
      const url = await clickAndCatchTab(vpage, `.rec-btn[data-rec="${mode}"]`);
      expect(url.pathname).toBe("/recorder.html");
      // bar=1: the recorder opens as the floating start bar
      expect(Object.fromEntries(url.searchParams)).toEqual({ mode, mic: "1", sys: "1", cd: "3", bar: "1" });
    });
  }

  test("TC-VID-POP-012 unticking Microphone passes mic=0", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await vpage.uncheck("#recMic");
    expect((await clickAndCatchTab(vpage, '.rec-btn[data-rec="screen"]')).searchParams.get("mic")).toBe("0");
  });

  test("TC-VID-POP-013 unticking tab audio passes sys=0", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await vpage.uncheck("#recSys");
    expect((await clickAndCatchTab(vpage, '.rec-btn[data-rec="screen"]')).searchParams.get("sys")).toBe("0");
  });

  for (const cd of ["5", "0"]) {
    test(`TC-VID-POP-014 countdown ${cd === "0" ? "Off" : "5 s"} is passed through as cd=${cd}`, async ({ vpage, base }) => {
      await openPopup(vpage, base);
      await vpage.click("#kindVideo");
      await vpage.selectOption("#recCountdown", cd);
      expect((await clickAndCatchTab(vpage, '.rec-btn[data-rec="screen"]')).searchParams.get("cd")).toBe(cd);
    });
  }

  test("TC-VID-POP-015 starting a recording saves the options", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await vpage.uncheck("#recMic");
    await vpage.uncheck("#recSys");
    await vpage.selectOption("#recCountdown", "5");
    let s: unknown;
    await clickAndCatchTab(vpage, '.rec-btn[data-rec="screen"]', async (tab) => {
      s = await tab.evaluate(() => chrome.storage.local.get(["recMic", "recSys", "recCountdown"]));
    });
    expect(s).toEqual({ recMic: false, recSys: false, recCountdown: "5" });
  });

  test("TC-VID-POP-016 saved options are shown the next time the popup opens", async ({ vpage, base }) => {
    await vpage.evaluate(() => chrome.storage.local.set({ recMic: false, recSys: true, recCountdown: "0", popupKind: "video" }));
    await openPopup(vpage, base);
    await expect(vpage.locator("#recMic")).not.toBeChecked();
    await expect(vpage.locator("#recSys")).toBeChecked();
    await expect(vpage.locator("#recCountdown")).toHaveValue("0");
  });

  test("TC-VID-POP-017 changing an option without recording does not save it", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await vpage.uncheck("#recMic");
    await openPopup(vpage, base);
    await expect(vpage.locator("#recMic")).toBeChecked();
  });

  test("TC-VID-POP-018 Recordings opens the Video Studio library", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    const url = await clickAndCatchTab(vpage, "#recLibraryBtn");
    expect(url.pathname).toBe("/studio.html");
    expect(url.search).toBe("");
  });

  test("TC-VID-POP-019 opening History hides the Image/Video switch and the Video section", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await vpage.click("#historyBtn");
    await expect(vpage.locator(".kind")).toBeHidden();
    await expect(vpage.locator("#videoSection")).toBeHidden();
  });

  test("TC-VID-POP-020 leaving History on the Video tab brings the Video section back, not the capture modes", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await vpage.click("#historyBtn");
    await vpage.click("#historyBackBtn");
    await expect(vpage.locator("#videoSection")).toBeVisible();
    await expect(vpage.locator("#modesSection")).toBeHidden();
  });

  test("TC-VID-POP-025 on a page where image capture isn't available, the Video tab still offers recording", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await expect(vpage.locator("#unsupportedPanel")).toBeVisible();
    await vpage.click("#kindVideo");
    await expect(vpage.locator("#unsupportedPanel")).toBeHidden();
    await expect(vpage.locator('.rec-btn[data-rec="screen"]')).toBeEnabled();
  });

  test("TC-VID-POP-021 the tabs work from the keyboard", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.locator("#kindVideo").focus();
    await vpage.keyboard.press("Enter");
    await expect(vpage.locator("#kindVideo")).toHaveAttribute("aria-selected", "true");
    await vpage.locator("#kindImage").focus();
    await vpage.keyboard.press("Space");
    await expect(vpage.locator("#kindImage")).toHaveAttribute("aria-selected", "true");
  });

  test("TC-VID-POP-022 the Video section has an accessible name and every control a label", async ({ vpage, base }) => {
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    await expect(vpage.locator("#videoSection")).toHaveAttribute("aria-label", "Record video");
    await expect(vpage.getByLabel("Microphone")).toBeVisible();
    await expect(vpage.getByLabel("Tab and system audio")).toBeVisible();
    await expect(vpage.getByLabel("Countdown before recording")).toBeVisible();
  });

  test("TC-VID-POP-023 switching tabs logs no errors", async ({ vpage, base }) => {
    const errors: string[] = [];
    vpage.on("pageerror", (e) => errors.push(e.message));
    await openPopup(vpage, base);
    for (let i = 0; i < 3; i++) { await vpage.click("#kindVideo"); await vpage.click("#kindImage"); }
    expect(errors).toEqual([]);
  });

  test("TC-VID-POP-024 the Video tab fits the popup without horizontal scrolling", async ({ vpage, base }) => {
    await vpage.setViewportSize({ width: 380, height: 600 });
    await openPopup(vpage, base);
    await vpage.click("#kindVideo");
    expect(await vpage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
});
