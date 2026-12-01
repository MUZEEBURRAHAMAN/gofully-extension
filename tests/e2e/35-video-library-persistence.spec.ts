import { test, expect, seedRecording, openStudio, listStored, savedProject, timeline, seekBy } from "../fixtures/video";
import type { Page } from "@playwright/test";

// TS-VID-LIB: the Recordings library (list, order, search, open, delete) and how Studio edits
// are saved and restored (autosave, reload, old projects, missing recordings).

async function openLibrary(page: Page, base: string): Promise<void> {
  await page.goto(`${base}/studio.html`);
  await page.locator("#library:not(.hidden)").waitFor();
  await page.waitForTimeout(300);
}

test.describe("TS-VID-LIB library", () => {
  test("TC-VID-LIB-001 with no recordings it says so and offers New recording", async ({ vpage, base }) => {
    await openLibrary(vpage, base);
    await expect(vpage.locator(".empty")).toContainText("No recordings yet");
    await expect(vpage.locator(".empty a")).toHaveAttribute("href", "recorder.html");
    await expect(vpage.locator("#libSearch")).toBeHidden();
    await expect(vpage.locator("#recMeta")).toHaveText("");
  });

  test("TC-VID-LIB-002 lists every recording, newest first", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1, title: "Recording · Oldest", ageMinutes: 30 });
    await seedRecording(vpage, { seconds: 1, title: "Recording · Newest", ageMinutes: 1 });
    await seedRecording(vpage, { seconds: 1, title: "Recording · Middle", ageMinutes: 10 });
    await openLibrary(vpage, base);
    await expect(vpage.locator(".rec .meta b")).toHaveText(["Recording · Newest", "Recording · Middle", "Recording · Oldest"]);
  });

  test("TC-VID-LIB-003 the header counts the recordings (one and many)", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1 });
    await openLibrary(vpage, base);
    await expect(vpage.locator("#recMeta")).toHaveText("1 recording on this device");
    await seedRecording(vpage, { seconds: 1 });
    await openLibrary(vpage, base);
    await expect(vpage.locator("#recMeta")).toHaveText("2 recordings on this device");
  });

  test("TC-VID-LIB-004 each card shows the length and what was recorded", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 2, mode: "screen", ageMinutes: 3 });
    await seedRecording(vpage, { seconds: 2, mode: "screen-camera", ageMinutes: 2 });
    await seedRecording(vpage, { seconds: 2, mode: "camera", ageMinutes: 1 });
    await openLibrary(vpage, base);
    await expect(vpage.locator(".rec .meta span")).toHaveText(["Camera", "Screen + camera", "Screen"]);
    await expect(vpage.locator(".rec .thumb em").first()).toHaveText("00:02");
  });

  test("TC-VID-LIB-005 cards get a thumbnail from the recording", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 2 });
    await openLibrary(vpage, base);
    await vpage.waitForFunction(() => (document.querySelector(".rec .thumb") as HTMLElement).style.backgroundImage.includes("data:image"), null, { timeout: 10000 });
  });

  test("TC-VID-LIB-006 clicking a card opens it in the Studio", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 2 });
    await openLibrary(vpage, base);
    await vpage.locator(".rec").click();
    await vpage.waitForURL(new RegExp(`studio\\.html\\?id=${id}`));
    await expect(vpage.locator("#studio")).toBeVisible();
  });

  test("TC-VID-LIB-007 Enter on a focused card opens it", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 2 });
    await openLibrary(vpage, base);
    await vpage.locator(".rec").focus();
    await vpage.keyboard.press("Enter");
    await vpage.waitForURL(/studio\.html\?id=/);
  });

  test("TC-VID-LIB-008 delete asks first, inside the page", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1 });
    await openLibrary(vpage, base);
    await vpage.getByRole("button", { name: "Delete recording" }).click();
    await expect(vpage.locator(".confirm")).toBeVisible();
    await expect(vpage.locator(".confirm p")).toHaveText("Delete this recording? It can't be recovered.");
    await expect(vpage.locator('.confirm [role="alertdialog"]')).toHaveAttribute("aria-modal", "true");
  });

  test("TC-VID-LIB-009 cancelling the delete keeps the recording", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1 });
    await openLibrary(vpage, base);
    await vpage.getByRole("button", { name: "Delete recording" }).click();
    await vpage.locator(".confirm button", { hasText: "Cancel" }).click();
    await expect(vpage.locator(".confirm")).toHaveCount(0);
    await expect(vpage.locator(".rec")).toHaveCount(1);
    expect(await listStored(vpage)).toHaveLength(1);
  });

  test("TC-VID-LIB-010 Escape cancels the delete too", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1 });
    await openLibrary(vpage, base);
    await vpage.getByRole("button", { name: "Delete recording" }).click();
    await vpage.keyboard.press("Escape");
    await expect(vpage.locator(".confirm")).toHaveCount(0);
    expect(await listStored(vpage)).toHaveLength(1);
  });

  test("TC-VID-LIB-011 confirming deletes the recording and updates the count, without opening it", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1, ageMinutes: 2 });
    await seedRecording(vpage, { seconds: 1, ageMinutes: 1 });
    await openLibrary(vpage, base);
    await vpage.getByRole("button", { name: "Delete recording" }).first().click();
    await vpage.locator(".confirm button", { hasText: "Delete" }).click();
    await expect(vpage.locator(".rec")).toHaveCount(1);
    await expect(vpage.locator("#recMeta")).toHaveText("1 recording on this device");
    expect(vpage.url()).not.toContain("id=");
    expect(await listStored(vpage)).toHaveLength(1);
  });

  test("TC-VID-LIB-012 the delete confirmation focuses the Delete button", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1 });
    await openLibrary(vpage, base);
    await vpage.getByRole("button", { name: "Delete recording" }).click();
    await expect(vpage.locator(".confirm button", { hasText: "Delete" })).toBeFocused();
  });

  test("TC-VID-LIB-013 search filters by title, ignoring case", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1, title: "Recording · Onboarding demo" });
    await seedRecording(vpage, { seconds: 1, title: "Recording · Bug report" });
    await openLibrary(vpage, base);
    await vpage.fill("#libSearch", "ONBOARD");
    await expect(vpage.locator(".rec:visible")).toHaveCount(1);
    await expect(vpage.locator(".rec:visible .meta b")).toHaveText("Recording · Onboarding demo");
  });

  test("TC-VID-LIB-014 clearing the search shows everything again", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1, title: "Recording · A" });
    await seedRecording(vpage, { seconds: 1, title: "Recording · B" });
    await openLibrary(vpage, base);
    await vpage.fill("#libSearch", "zzz");
    await expect(vpage.locator(".rec:visible")).toHaveCount(0);
    await vpage.fill("#libSearch", "");
    await expect(vpage.locator(".rec:visible")).toHaveCount(2);
  });

  test("TC-VID-LIB-015 typing S or Z in the search box doesn't trigger Studio shortcuts", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1 });
    const errors: string[] = [];
    vpage.on("pageerror", (e) => errors.push(e.message));
    await openLibrary(vpage, base);
    await vpage.fill("#libSearch", "sz ");
    await expect(vpage.locator("#libSearch")).toHaveValue("sz ");
    expect(errors).toEqual([]);
  });

  test("TC-VID-LIB-016 the header links go to the library and the recorder", async ({ vpage, base }) => {
    await openLibrary(vpage, base);
    await expect(vpage.locator("#libBtn")).toHaveAttribute("href", "studio.html");
    await expect(vpage.locator("#newBtn")).toHaveAttribute("href", "recorder.html");
  });

  test("TC-VID-LIB-017 a link to a recording that no longer exists falls back to the library", async ({ vpage, base }) => {
    await vpage.goto(`${base}/studio.html?id=rec-does-not-exist`);
    await vpage.waitForURL(/studio\.html$/);
    await expect(vpage.locator("#library")).toBeVisible();
  });

  test("TC-VID-LIB-018 the library's search box has a label", async ({ vpage, base }) => {
    await seedRecording(vpage, { seconds: 1 });
    await openLibrary(vpage, base);
    await expect(vpage.getByLabel("Search recordings")).toBeVisible();
  });
});

test.describe("TS-VID-LIB saving and restoring", () => {
  test("TC-VID-LIB-030 the Studio header shows the recording's name, length and size", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3, width: 640, height: 360, title: "Recording · Header test" }));
    await expect(vpage.locator("#recTitle")).toHaveText("Recording · Header test");
    await expect(vpage.locator("#recMeta")).toHaveText(/^00:0[23] · 640×360$/);
    expect(await vpage.title()).toBe("Recording · Header test · GoFully");
  });

  test("TC-VID-LIB-031 a new recording opens with no saved project", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 2 });
    await openStudio(vpage, base, id);
    expect((await listStored(vpage)).find((r) => r.id === id)!.project).toBeNull();
  });

  test("TC-VID-LIB-032 an edit shows Saved and is written to the device", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, id);
    await vpage.click('#canvasSeg button[data-v="1:1"]');
    await expect(vpage.locator("#saved")).toHaveClass(/\bon\b/);
    expect((await savedProject(vpage, id)).canvas).toBe("1:1");
  });

  test("TC-VID-LIB-033 a full edit comes back after a reload", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 5, mode: "screen-camera" });
    await openStudio(vpage, base, id);
    await vpage.click('#canvasSeg button[data-v="16:9"]');
    await vpage.click('#bgGrid .sw[data-v="sunset"]');
    await vpage.click('#layoutGrid button[data-v="circle"]');
    await seekBy(vpage, 1);
    await vpage.keyboard.press("z");
    await vpage.keyboard.press("Escape");
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await vpage.click('#speedSeg button[data-v="2"]');
    await vpage.waitForTimeout(700);
    await vpage.reload();
    await vpage.locator("#clipLane .clip").first().waitFor();
    const t = await timeline(vpage);
    expect([t.clips, t.zooms]).toEqual([2, 1]);
    await expect(vpage.locator('#canvasSeg button[data-v="16:9"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator('#bgGrid .sw[data-v="sunset"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator('#layoutGrid button[data-v="circle"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator("#clipLane .clip .speed")).toHaveText("2×");
  });

  test("TC-VID-LIB-034 undo history starts empty after a reload", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 3 });
    await openStudio(vpage, base, id);
    await vpage.click('#canvasSeg button[data-v="1:1"]');
    await vpage.waitForTimeout(700);
    await openStudio(vpage, base, id);
    await expect(vpage.locator("#undoBtn")).toBeDisabled();
  });

  test("TC-VID-LIB-035 a project saved before the zoom and sound switches existed still opens", async ({ vpage, base }) => {
    const project = { version: 1, canvas: "1:1", background: "mint", padding: 4, corners: 2, shadow: 45,
      camera: { enabled: false, layout: "screen", corner: "br", size: 30, rounding: 14, shape: "square" },
      clips: [{ start: 0, end: 2 }], zooms: [], export: { format: "mp4", quality: 1080, fps: 60 } };
    const id = await seedRecording(vpage, { seconds: 3, project });
    await openStudio(vpage, base, id);
    await expect(vpage.locator('#canvasSeg button[data-v="1:1"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator("#zoomOn")).toBeChecked();
    await expect(vpage.locator("#audioOn")).toBeChecked();
    await expect(vpage.locator("#volumeOut")).toHaveText("100%");
  });

  test("TC-VID-LIB-036 each recording keeps its own edit", async ({ vpage, base }) => {
    const a = await seedRecording(vpage, { seconds: 2 });
    const b = await seedRecording(vpage, { seconds: 2 });
    await openStudio(vpage, base, a);
    await vpage.click('#canvasSeg button[data-v="9:16"]');
    await vpage.waitForTimeout(700);
    await openStudio(vpage, base, b);
    await expect(vpage.locator('#canvasSeg button[data-v="original"]')).toHaveAttribute("aria-pressed", "true");
  });

  test("TC-VID-LIB-037 deleting a recording also deletes its edit", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 2 });
    await openStudio(vpage, base, id);
    await vpage.click('#canvasSeg button[data-v="1:1"]');
    await vpage.waitForTimeout(700);
    await openLibrary(vpage, base);
    await vpage.getByRole("button", { name: "Delete recording" }).click();
    await vpage.locator(".confirm button", { hasText: "Delete" }).click();
    expect(await listStored(vpage)).toHaveLength(0);
  });

  test("TC-VID-LIB-038 the original recording is never changed by editing", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 3 });
    const before = (await listStored(vpage)).find((r) => r.id === id)!;
    await openStudio(vpage, base, id);
    await seekBy(vpage, 1);
    await vpage.keyboard.press("s");
    await vpage.keyboard.press("Delete");
    const after = (await listStored(vpage)).find((r) => r.id === id)!;
    await vpage.waitForTimeout(700);
    expect([after.screenBytes, after.duration]).toEqual([before.screenBytes, before.duration]);
  });
});
