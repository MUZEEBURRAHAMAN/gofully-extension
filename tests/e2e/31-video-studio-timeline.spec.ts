import type { Locator } from "@playwright/test";
import { test, expect, seedRecording, openStudio, timeline, secs, seekBy, savedProject } from "../fixtures/video";
import type { Page } from "@playwright/test";

// TS-VID-TL: Studio playback, transport, timeline editing (split, trim, delete, undo, reset),
// timeline zoom, the right-click and Add menus, and zoom blocks on their lane.

/** Page x for an edited-video time, from the lanes' box and the total length. */
async function laneX(page: Page, t: number): Promise<number> {
  const box = (await page.locator("#lanes").boundingBox())!;
  const total = secs((await timeline(page)).total);
  return box.x + (t / total) * box.width;
}

const playLabel = (page: Page) => page.locator("#playBtn").getAttribute("aria-label");

/** The lane is redrawn while the recording's pictures load, so wait until the element can be measured. */
async function boxOf(el: Locator) {
  let box: Awaited<ReturnType<Locator["boundingBox"]>> = null;
  await expect.poll(async () => (box = await el.boundingBox())).not.toBeNull();
  return box!;
}

test.describe("TS-VID-TL playback and transport", () => {
  test("TC-VID-TL-001 opens with one clip covering the whole recording", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    const t = await timeline(vpage);
    expect(t.clips).toBe(1);
    expect(t.zooms).toBe(0);
    expect(Math.abs(secs(t.total) - 4)).toBeLessThan(0.6);
  });

  test("TC-VID-TL-002 the time readout starts at 00:00.0", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    expect((await timeline(vpage)).now).toBe("00:00.0");
  });

  test("TC-VID-TL-003 Play advances the time and the button turns into Pause", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.click("#playBtn");
    await expect(vpage.locator("#playBtn")).toHaveAttribute("aria-label", "Pause");
    await vpage.waitForTimeout(1200);
    expect(secs((await timeline(vpage)).now)).toBeGreaterThan(0.5);
  });

  test("TC-VID-TL-004 Pause stops the time", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.click("#playBtn");
    await vpage.waitForTimeout(800);
    await vpage.click("#playBtn");
    const at = (await timeline(vpage)).now;
    await vpage.waitForTimeout(800);
    expect((await timeline(vpage)).now).toBe(at);
    expect(await playLabel(vpage)).toBe("Play");
  });

  test("TC-VID-TL-005 playback stops by itself at the end", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2 }));
    await vpage.click("#playBtn");
    await vpage.waitForFunction(() => document.getElementById("playBtn")!.getAttribute("aria-label") === "Play", null, { timeout: 8000 });
    const t = await timeline(vpage);
    expect(t.now).toBe(t.total);
  });

  test("TC-VID-TL-006 Play at the end starts again from the beginning", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2 }));
    await vpage.click("#endBtn");
    await vpage.click("#playBtn");
    await vpage.waitForTimeout(500);
    expect(secs((await timeline(vpage)).now)).toBeLessThan(1.2);
  });

  test("TC-VID-TL-007 Back to start and Skip to end jump the playhead", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await vpage.click("#endBtn");
    await vpage.waitForTimeout(200);
    let t = await timeline(vpage);
    expect(t.now).toBe(t.total);
    await vpage.click("#startBtn");
    await vpage.waitForTimeout(200);
    t = await timeline(vpage);
    expect(t.now).toBe("00:00.0");
  });

  test("TC-VID-TL-008 arrow keys step 0.1 s, Shift+arrow 1 s", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await seekBy(vpage, 0.3);
    expect((await timeline(vpage)).now).toBe("00:00.3");
    await seekBy(vpage, 1);
    expect((await timeline(vpage)).now).toBe("00:01.3");
    await seekBy(vpage, -0.2);
    expect((await timeline(vpage)).now).toBe("00:01.1");
  });

  test("TC-VID-TL-009 the playhead never goes before 0 or past the end", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2 }));
    await seekBy(vpage, -1);
    expect((await timeline(vpage)).now).toBe("00:00.0");
    await seekBy(vpage, 9);
    const t = await timeline(vpage);
    expect(t.now).toBe(t.total);
  });

  test("TC-VID-TL-010 Home and End keys jump to the start and end", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await vpage.keyboard.press("End");
    await vpage.waitForTimeout(200);
    let t = await timeline(vpage);
    expect(t.now).toBe(t.total);
    await vpage.keyboard.press("Home");
    await vpage.waitForTimeout(200);
    expect((await timeline(vpage)).now).toBe("00:00.0");
  });

  test("TC-VID-TL-011 Space plays and pauses", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.keyboard.press("Space");
    await expect(vpage.locator("#playBtn")).toHaveAttribute("aria-label", "Pause");
    await vpage.keyboard.press("Space");
    await expect(vpage.locator("#playBtn")).toHaveAttribute("aria-label", "Play");
  });

  test("TC-VID-TL-012 clicking the ruler moves the playhead there", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const ruler = (await vpage.locator("#ruler").boundingBox())!;
    await vpage.mouse.click(await laneX(vpage, 2), ruler.y + ruler.height / 2);
    await vpage.waitForTimeout(200);
    expect(Math.abs(secs((await timeline(vpage)).now) - 2)).toBeLessThan(0.25);
  });

  test("TC-VID-TL-013 dragging along the ruler scrubs and shows the time on the playhead", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const ruler = (await vpage.locator("#ruler").boundingBox())!;
    const y = ruler.y + ruler.height / 2;
    await vpage.mouse.move(await laneX(vpage, 0.5), y);
    await vpage.mouse.down();
    await vpage.mouse.move(await laneX(vpage, 3), y, { steps: 6 });
    await expect(vpage.locator(".dock")).toHaveClass(/scrubbing/);
    await expect(vpage.locator("#readout")).toBeVisible();
    await vpage.mouse.up();
    await expect(vpage.locator(".dock")).not.toHaveClass(/scrubbing/);
    expect(Math.abs(secs((await timeline(vpage)).now) - 3)).toBeLessThan(0.3);
  });

  test("TC-VID-TL-014 the thumbnail strip fills the clip", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await vpage.waitForFunction(() => (document.querySelector("#clipLane .clip") as HTMLElement).style.backgroundImage.includes("data:image"), null, { timeout: 15000 });
  });

  test("TC-VID-TL-015 the first clip is labelled with the recording's name", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3, title: "Recording · Demo take" }));
    await expect(vpage.locator("#clipLane .clip .name").first()).toHaveText("Demo take");
  });

  test("TC-VID-TL-016 the playback controls have names and shortcuts in their tooltips", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    for (const [sel, name] of [["#startBtn", "Back to start"], ["#endBtn", "Skip to end"], ["#splitBtn", "Split at playhead"], ["#undoBtn", "Undo"], ["#redoBtn", "Redo"]]) {
      await expect(vpage.locator(sel)).toHaveAttribute("aria-label", name);
    }
    await expect(vpage.locator("#playBtn")).toHaveAttribute("title", /Space/);
  });
});

test.describe("TS-VID-TL editing", () => {
  test("TC-VID-TL-020 Split at the playhead makes two clips without changing the length", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const before = (await timeline(vpage)).total;
    await seekBy(vpage, 2);
    await vpage.click("#splitBtn");
    const t = await timeline(vpage);
    expect(t.clips).toBe(2);
    expect(t.total).toBe(before);
  });

  test("TC-VID-TL-021 S splits too", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await seekBy(vpage, 1.5);
    await vpage.keyboard.press("s");
    expect((await timeline(vpage)).clips).toBe(2);
  });

  test("TC-VID-TL-022 splitting within 0.2 s of a clip edge does nothing", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await seekBy(vpage, 0.1);
    await vpage.keyboard.press("s");
    await vpage.keyboard.press("End");
    await vpage.keyboard.press("s");
    expect((await timeline(vpage)).clips).toBe(1);
  });

  test("TC-VID-TL-023 after a split the right-hand clip is selected and its page opens", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await expect(vpage.locator("#clipLane .clip").nth(1)).toHaveClass(/sel/);
    await expect(vpage.locator("#clipPage")).toBeVisible();
  });

  test("TC-VID-TL-024 Delete only appears when something can be deleted", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await expect(vpage.locator("#delBtn")).not.toHaveClass(/\bon\b/);
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await expect(vpage.locator("#delBtn")).toHaveClass(/\bon\b/);
  });

  test("TC-VID-TL-025 deleting a clip removes it and shortens the video", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await seekBy(vpage, 3);
    await vpage.keyboard.press("s");
    await vpage.click("#delBtn");
    const t = await timeline(vpage);
    expect(t.clips).toBe(1);
    expect(Math.abs(secs(t.total) - 3)).toBeLessThan(0.3);
  });

  test("TC-VID-TL-026 the Delete key removes the selected clip", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await vpage.keyboard.press("Delete");
    expect((await timeline(vpage)).clips).toBe(1);
  });

  test("TC-VID-TL-027 the last remaining clip can't be deleted", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await vpage.locator("#clipLane .clip").click();
    await expect(vpage.locator("#delBtn")).not.toHaveClass(/\bon\b/);
    await vpage.keyboard.press("Delete");
    expect((await timeline(vpage)).clips).toBe(1);
    await expect(vpage.locator("#clipDel")).toBeDisabled();
  });

  test("TC-VID-TL-028 Undo and Redo step through edits and grey out at the ends", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await expect(vpage.locator("#undoBtn")).toBeDisabled();
    await expect(vpage.locator("#redoBtn")).toBeDisabled();
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await vpage.click("#undoBtn");
    expect((await timeline(vpage)).clips).toBe(1);
    await expect(vpage.locator("#undoBtn")).toBeDisabled();
    await vpage.click("#redoBtn");
    expect((await timeline(vpage)).clips).toBe(2);
    await expect(vpage.locator("#redoBtn")).toBeDisabled();
  });

  test("TC-VID-TL-029 ⌘Z and ⇧⌘Z undo and redo", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await vpage.keyboard.press("ControlOrMeta+z");
    expect((await timeline(vpage)).clips).toBe(1);
    await vpage.keyboard.press("ControlOrMeta+Shift+z");
    expect((await timeline(vpage)).clips).toBe(2);
  });

  test("TC-VID-TL-030 a new edit after Undo clears Redo", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await seekBy(vpage, 1);
    await vpage.keyboard.press("s");
    await vpage.keyboard.press("ControlOrMeta+z");
    await seekBy(vpage, 1);
    await vpage.keyboard.press("s");
    await expect(vpage.locator("#redoBtn")).toBeDisabled();
  });

  test("TC-VID-TL-031 Reset appears after a cut and puts the whole recording back (and can be undone)", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await expect(vpage.locator("#resetBtn")).not.toHaveClass(/\bon\b/);
    await seekBy(vpage, 3);
    await vpage.keyboard.press("s");
    await vpage.keyboard.press("Delete");
    await expect(vpage.locator("#resetBtn")).toHaveClass(/\bon\b/);
    await vpage.click("#resetBtn");
    const t = await timeline(vpage);
    expect(t.clips).toBe(1);
    expect(Math.abs(secs(t.total) - 4)).toBeLessThan(0.6);
    await vpage.keyboard.press("ControlOrMeta+z");
    expect((await timeline(vpage)).clips).toBe(1);
    expect(Math.abs(secs((await timeline(vpage)).total) - 3)).toBeLessThan(0.3);
  });

  test("TC-VID-TL-032 dragging a clip's left handle trims its start", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const h = await boxOf(vpage.locator("#clipLane .clip .handle.l"));
    await vpage.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await vpage.mouse.down();
    await vpage.mouse.move(h.x + 200, h.y + h.height / 2, { steps: 8 });
    await vpage.mouse.up();
    expect(secs((await timeline(vpage)).total)).toBeLessThan(3.6);
  });

  test("TC-VID-TL-033 dragging a clip's right handle trims its end", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const h = await boxOf(vpage.locator("#clipLane .clip .handle.r"));
    await vpage.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await vpage.mouse.down();
    await vpage.mouse.move(h.x - 250, h.y + h.height / 2, { steps: 8 });
    await vpage.mouse.up();
    expect(secs((await timeline(vpage)).total)).toBeLessThan(3.5);
  });

  test("TC-VID-TL-034 a trim never makes a clip shorter than 0.3 s", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    const h = await boxOf(vpage.locator("#clipLane .clip .handle.r"));
    await vpage.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await vpage.mouse.down();
    await vpage.mouse.move(h.x - 3000, h.y + h.height / 2, { steps: 8 });
    await vpage.mouse.up();
    expect(secs((await timeline(vpage)).total)).toBeGreaterThanOrEqual(0.3);
  });

  test("TC-VID-TL-035 a trim is one undo step", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const before = (await timeline(vpage)).total;
    const h = await boxOf(vpage.locator("#clipLane .clip .handle.r"));
    await vpage.mouse.move(h.x + 4, h.y + 10);
    await vpage.mouse.down();
    await vpage.mouse.move(h.x - 200, h.y + 10, { steps: 10 });
    await vpage.mouse.up();
    await vpage.keyboard.press("ControlOrMeta+z");
    expect((await timeline(vpage)).total).toBe(before);
  });

  test("TC-VID-TL-036 clicking a clip without dragging selects it and is not an edit", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await vpage.locator("#clipLane .clip").click();
    await expect(vpage.locator("#clipLane .clip")).toHaveClass(/sel/);
    await expect(vpage.locator("#undoBtn")).toBeDisabled();
  });

  test("TC-VID-TL-037 clicking an empty part of the zoom lane clears the selection", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await vpage.locator("#clipLane .clip").click();
    const lane = (await vpage.locator("#zoomLane").boundingBox())!;
    await vpage.mouse.click(lane.x + lane.width / 2, lane.y + lane.height / 2);
    await expect(vpage.locator("#clipLane .clip.sel")).toHaveCount(0);
    await expect(vpage.locator("#lookPage")).toBeVisible();
  });

  test("TC-VID-TL-038 cuts are saved and come back after a reload", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    const p = await savedProject(vpage, id);
    expect(p.clips).toHaveLength(2);
    await openStudio(vpage, base, id);
    expect((await timeline(vpage)).clips).toBe(2);
  });

  test("TC-VID-TL-039 playback skips a deleted middle section", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await seekBy(vpage, 1);
    await vpage.keyboard.press("s");
    await seekBy(vpage, 1);
    await vpage.keyboard.press("s");
    await vpage.locator("#clipLane .clip").nth(1).click();
    await vpage.keyboard.press("Delete");
    expect((await timeline(vpage)).clips).toBe(2);
    await vpage.keyboard.press("Home");
    await vpage.click("#playBtn");
    await vpage.waitForFunction(() => document.getElementById("playBtn")!.getAttribute("aria-label") === "Play", null, { timeout: 10000 });
    const t = await timeline(vpage);
    expect(t.now).toBe(t.total);
    expect(Math.abs(secs(t.total) - 3)).toBeLessThan(0.4);
  });
});

test.describe("TS-VID-TL timeline zoom and menus", () => {
  test("TC-VID-TL-050 zooming the timeline in widens the lanes and shows Fit", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await expect(vpage.locator("#fitBtn")).not.toHaveClass(/\bon\b/);
    await vpage.click("#tzIn");
    await expect(vpage.locator("#fitBtn")).toHaveClass(/\bon\b/);
    const [lanes, view] = await Promise.all([vpage.locator("#lanes").boundingBox(), vpage.locator("#lanesScroll").boundingBox()]);
    expect(lanes!.width).toBeGreaterThan(view!.width * 1.4);
  });

  test("TC-VID-TL-051 Fit brings the whole edit back into view", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.click("#tzIn");
    await vpage.click("#tzIn");
    await vpage.click("#fitBtn");
    const [lanes, view] = await Promise.all([vpage.locator("#lanes").boundingBox(), vpage.locator("#lanesScroll").boundingBox()]);
    expect(Math.abs(lanes!.width - view!.width)).toBeLessThan(2);
    await expect(vpage.locator("#fitBtn")).not.toHaveClass(/\bon\b/);
  });

  test("TC-VID-TL-052 zooming out never shrinks the edit below the view", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    for (let i = 0; i < 4; i++) await vpage.click("#tzOut");
    const [lanes, view] = await Promise.all([vpage.locator("#lanes").boundingBox(), vpage.locator("#lanesScroll").boundingBox()]);
    expect(lanes!.width).toBeGreaterThanOrEqual(view!.width - 2);
  });

  test("TC-VID-TL-053 ⌘= zooms in, ⌘− zooms out, ⌘0 fits", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.keyboard.press("ControlOrMeta+=");
    await expect(vpage.locator("#fitBtn")).toHaveClass(/\bon\b/);
    await vpage.keyboard.press("ControlOrMeta+0");
    await expect(vpage.locator("#fitBtn")).not.toHaveClass(/\bon\b/);
    await vpage.keyboard.press("ControlOrMeta+=");
    await vpage.keyboard.press("ControlOrMeta+-");
    await expect(vpage.locator("#fitBtn")).not.toHaveClass(/\bon\b/);
  });

  test("TC-VID-TL-054 Ctrl + scroll over the lanes zooms the timeline", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const box = (await vpage.locator("#lanesScroll").boundingBox())!;
    await vpage.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await vpage.keyboard.down("Control");
    await vpage.mouse.wheel(0, -400);
    await vpage.keyboard.up("Control");
    await expect(vpage.locator("#fitBtn")).toHaveClass(/\bon\b/);
  });

  test("TC-VID-TL-055 the ruler gets finer labels as the timeline zooms in", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const before = await vpage.locator("#ruler span").count();
    for (let i = 0; i < 3; i++) await vpage.click("#tzIn");
    expect(await vpage.locator("#ruler span").count()).toBeGreaterThan(before);
  });

  test("TC-VID-TL-056 ruler labels never repeat", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    for (const step of [0, 1, 2, 3]) {
      if (step) await vpage.click("#tzIn");
      const labels = await vpage.locator("#ruler span").allTextContents();
      expect(new Set(labels).size).toBe(labels.length);
    }
  });

  test("TC-VID-TL-057 right-clicking the lanes opens Add zoom, Split and Delete", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const lane = (await vpage.locator("#clipLane").boundingBox())!;
    await vpage.mouse.click(await laneX(vpage, 2), lane.y + 20, { button: "right" });
    const menu = vpage.locator("#ctxMenu");
    await expect(menu).toBeVisible();
    await expect(menu.locator("button span")).toHaveText(["Add zoom at playhead", "Add text at playhead", "Add blur box at playhead", "Split at playhead", "Delete selection"]);
    await expect(menu.locator("button", { hasText: "Delete selection" })).toBeDisabled();
  });

  test("TC-VID-TL-058 right-clicking moves the playhead to the click, so Split cuts there", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const lane = (await vpage.locator("#clipLane").boundingBox())!;
    await vpage.mouse.click(await laneX(vpage, 1), lane.y + 20, { button: "right" });
    await vpage.locator("#ctxMenu button", { hasText: "Split at playhead" }).click();
    expect((await timeline(vpage)).clips).toBe(2);
    const w0 = (await vpage.locator("#clipLane .clip").nth(0).boundingBox())!.width;
    const w1 = (await vpage.locator("#clipLane .clip").nth(1).boundingBox())!.width;
    expect(w0).toBeLessThan(w1);
  });

  test("TC-VID-TL-059 Escape and an outside click close the right-click menu", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    const lane = (await vpage.locator("#clipLane").boundingBox())!;
    await vpage.mouse.click(lane.x + 50, lane.y + 20, { button: "right" });
    await vpage.keyboard.press("Escape");
    await expect(vpage.locator("#ctxMenu")).toBeHidden();
    await vpage.mouse.click(lane.x + 50, lane.y + 20, { button: "right" });
    await vpage.mouse.click(10, 70);
    await expect(vpage.locator("#ctxMenu")).toBeHidden();
  });

  test("TC-VID-TL-060 the Add menu adds a zoom at the playhead", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await seekBy(vpage, 1);
    await vpage.click("#addBtn");
    await expect(vpage.locator("#addBtn")).toHaveAttribute("aria-expanded", "true");
    await vpage.locator('#addMenu [data-add="zoom"]').click();
    expect((await timeline(vpage)).zooms).toBe(1);
    await expect(vpage.locator("#addMenu")).toBeHidden();
  });

  test("TC-VID-TL-061 Z adds a 2.5 s zoom at the playhead and selects it", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 5 });
    await openStudio(vpage, base, id);
    await seekBy(vpage, 1);
    await vpage.keyboard.press("z");
    await expect(vpage.locator("#zoomLane .zoom")).toHaveClass(/sel/);
    const z = (await savedProject(vpage, id)).zooms[0];
    expect(z.start).toBeCloseTo(1, 1);
    expect(z.end - z.start).toBeCloseTo(2.5, 1);
    expect(z.scale).toBe(1.5);
  });

  test("TC-VID-TL-062 with less than 0.6 s left, the zoom goes on the last three seconds instead", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 5 });
    await openStudio(vpage, base, id);
    await vpage.keyboard.press("End");
    await seekBy(vpage, -0.3);
    await vpage.keyboard.press("z");
    await expect.poll(async () => (await savedProject(vpage, id))?.zooms?.length ?? 0).toBe(1);
    const z = (await savedProject(vpage, id)).zooms[0];
    expect(z.start).toBeCloseTo(2, 0);
    expect(z.end - z.start).toBeGreaterThanOrEqual(2);
  });

  test("TC-VID-TL-063 the zoom lane hint shows only while there are no zooms", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await expect(vpage.locator("#zoomHint")).toBeVisible();
    await vpage.keyboard.press("z");
    await expect(vpage.locator("#zoomHint")).toBeHidden();
  });

  test("TC-VID-TL-064 dragging a zoom block moves it along the timeline", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 6 });
    await openStudio(vpage, base, id);
    await vpage.keyboard.press("z");
    const b = (await vpage.locator("#zoomLane .zoom").boundingBox())!;
    await vpage.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await vpage.mouse.down();
    await vpage.mouse.move(b.x + b.width / 2 + 200, b.y + b.height / 2, { steps: 8 });
    await vpage.mouse.up();
    const z = (await savedProject(vpage, id)).zooms[0];
    expect(z.start).toBeGreaterThan(0.5);
    expect(z.end - z.start).toBeCloseTo(2.5, 1);
  });

  test("TC-VID-TL-065 dragging a zoom block's right edge changes its length", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 6 });
    await openStudio(vpage, base, id);
    await vpage.keyboard.press("z");
    const h = (await vpage.locator("#zoomLane .zoom .handle.r").boundingBox())!;
    await vpage.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await vpage.mouse.down();
    await vpage.mouse.move(h.x + 200, h.y + h.height / 2, { steps: 8 });
    await vpage.mouse.up();
    const z = (await savedProject(vpage, id)).zooms[0];
    expect(z.end - z.start).toBeGreaterThan(3);
  });

  test("TC-VID-TL-066 a zoom block can't be made shorter than 0.4 s", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 6 });
    await openStudio(vpage, base, id);
    await vpage.keyboard.press("z");
    const h = (await vpage.locator("#zoomLane .zoom .handle.r").boundingBox())!;
    await vpage.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await vpage.mouse.down();
    await vpage.mouse.move(h.x - 2000, h.y + h.height / 2, { steps: 8 });
    await vpage.mouse.up();
    const z = (await savedProject(vpage, id)).zooms[0];
    expect(z.end - z.start).toBeGreaterThanOrEqual(0.4 - 1e-6);
  });

  test("TC-VID-TL-067 a zoom stays on the footage it was placed on when an earlier part is cut", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 6 });
    await openStudio(vpage, base, id);
    await seekBy(vpage, 3);
    await vpage.keyboard.press("z");
    await vpage.keyboard.press("Escape");
    await vpage.keyboard.press("Home");
    await seekBy(vpage, 1);
    await vpage.keyboard.press("s");
    await vpage.locator("#clipLane .clip").nth(0).click();
    await vpage.keyboard.press("Delete");
    const z = (await savedProject(vpage, id)).zooms[0];
    expect(z.start).toBeCloseTo(3, 1);
    const left = (await vpage.locator("#zoomLane .zoom").boundingBox())!.x;
    expect(left).toBeLessThan(await laneX(vpage, 2.3));
  });

  test("TC-VID-TL-068 a sped-up clip shows its speed on the timeline", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator("#clipLane .clip").click();
    await vpage.click('#speedSeg button[data-v="2"]');
    await expect(vpage.locator("#clipLane .clip .speed")).toHaveText("2×");
  });
});

test.describe("TS-VID-TL timeline height", () => {
  test("TC-VID-TL-070 the timeline opens with 72 px clip lanes", async ({ vpage, base }) => {
    await vpage.evaluate(() => localStorage.removeItem("gfStudioDockClip"));
    await openStudio(vpage, base, await seedRecording(vpage));
    expect(Math.round((await vpage.locator("#clipLane").boundingBox())!.height)).toBe(72);
  });

  test("TC-VID-TL-071 dragging the top edge of the timeline makes the lanes taller", async ({ vpage, base }) => {
    await vpage.evaluate(() => localStorage.removeItem("gfStudioDockClip"));
    await openStudio(vpage, base, await seedRecording(vpage));
    const g = (await vpage.locator("#dockGrip").boundingBox())!;
    await vpage.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
    await vpage.mouse.down();
    await vpage.mouse.move(g.x + g.width / 2, g.y - 64, { steps: 6 });
    await vpage.mouse.up();
    expect((await vpage.locator("#clipLane").boundingBox())!.height).toBeGreaterThan(100);
  });

  test("TC-VID-TL-072 the timeline height is remembered and double-click resets it", async ({ vpage, base }) => {
    await vpage.evaluate(() => localStorage.setItem("gfStudioDockClip", "120"));
    await openStudio(vpage, base, await seedRecording(vpage));
    expect(Math.round((await vpage.locator("#clipLane").boundingBox())!.height)).toBe(120);
    await vpage.locator("#dockGrip").dblclick();
    expect(Math.round((await vpage.locator("#clipLane").boundingBox())!.height)).toBe(72);
  });

  test("TC-VID-TL-073 the timeline height stays between 56 and 160 px and works from the keyboard", async ({ vpage, base }) => {
    await vpage.evaluate(() => localStorage.setItem("gfStudioDockClip", "150"));
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.locator("#dockGrip").focus();
    for (let i = 0; i < 4; i++) await vpage.keyboard.press("ArrowUp");
    expect(Math.round((await vpage.locator("#clipLane").boundingBox())!.height)).toBe(160);
    await expect(vpage.locator("#dockGrip")).toHaveAttribute("aria-label", "Resize the timeline");
  });

  test("TC-VID-TL-074 the zoom lane grows with the clip lane", async ({ vpage, base }) => {
    await vpage.evaluate(() => localStorage.setItem("gfStudioDockClip", "100"));
    await openStudio(vpage, base, await seedRecording(vpage));
    expect(Math.round((await vpage.locator("#zoomLane").boundingBox())!.height)).toBe(60);
  });
});
