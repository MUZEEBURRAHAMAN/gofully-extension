import { test, expect, seedRecording, openStudio, savedProject, timeline, secs, seekBy, previewPixel } from "../fixtures/video";
import type { Page } from "@playwright/test";

// TS-VID-ITEM: the inspector pages a timeline item opens. A zoom gets its target pad, amount and
// Remove; a clip gets speed, split and delete. Both have a link back to the look.

async function addZoomAt(page: Page, t: number): Promise<void> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("Home");
  await seekBy(page, t);
  await page.keyboard.press("z");
  await page.locator("#zoomPage").waitFor();
}

const padPoint = async (page: Page, fx: number, fy: number) => {
  const b = (await page.locator("#zoomPad").boundingBox())!;
  return { x: b.x + fx * b.width, y: b.y + fy * b.height };
};

test.describe("TS-VID-ITEM zoom page", () => {
  test("TC-VID-ITEM-001 selecting a zoom opens its page in place of the look", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    await expect(vpage.locator("#zoomPage")).toBeVisible();
    await expect(vpage.locator("#lookPage")).toBeHidden();
    await expect(vpage.locator("#clipPage")).toBeHidden();
  });

  test("TC-VID-ITEM-002 the page shows where the zoom starts and how long it lasts", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    await expect(vpage.locator("#zoomTiming")).toHaveText("00:01.0 · 2.5 s");
  });

  test("TC-VID-ITEM-003 the Look link goes back and clears the selection", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    await vpage.click("#zoomBack");
    await expect(vpage.locator("#lookPage")).toBeVisible();
    await expect(vpage.locator("#zoomLane .zoom.sel")).toHaveCount(0);
  });

  test("TC-VID-ITEM-004 Escape goes back too", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    await vpage.keyboard.press("Escape");
    await expect(vpage.locator("#lookPage")).toBeVisible();
  });

  test("TC-VID-ITEM-005 clicking a zoom block reopens its page", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    await vpage.keyboard.press("Escape");
    await vpage.locator("#zoomLane .zoom").click();
    await expect(vpage.locator("#zoomPage")).toBeVisible();
  });

  test("TC-VID-ITEM-006 the target pad shows a frame of the recording", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    await vpage.waitForFunction(() => getComputedStyle(document.getElementById("zoomPad")!).backgroundImage.startsWith("url(\"data:image"));
  });

  test("TC-VID-ITEM-007 the pad has the recording's shape", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5, width: 640, height: 480 }));
    await addZoomAt(vpage, 1);
    const b = (await vpage.locator("#zoomPad").boundingBox())!;
    expect(b.width / b.height).toBeCloseTo(4 / 3, 1);
  });

  test("TC-VID-ITEM-008 a new zoom targets the middle", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    await expect(vpage.locator("#zoomPad")).toHaveAttribute("aria-valuetext", "50% across, 50% down");
  });

  test("TC-VID-ITEM-009 clicking the pad moves the target there and saves it", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 5 });
    await openStudio(vpage, base, id);
    await addZoomAt(vpage, 1);
    const p = await padPoint(vpage, 0.8, 0.25);
    await vpage.mouse.click(p.x, p.y);
    const z = (await savedProject(vpage, id)).zooms[0];
    expect(z.x).toBeCloseTo(0.8, 1);
    expect(z.y).toBeCloseTo(0.25, 1);
    await expect(vpage.locator("#zoomPad")).toHaveAttribute("aria-valuetext", /^(79|80|81)% across, (24|25|26)% down$/);
  });

  test("TC-VID-ITEM-010 dragging on the pad moves the target continuously, as one undo step", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 5 });
    await openStudio(vpage, base, id);
    await addZoomAt(vpage, 1);
    const a = await padPoint(vpage, 0.2, 0.2), b = await padPoint(vpage, 0.7, 0.7);
    await vpage.mouse.move(a.x, a.y);
    await vpage.mouse.down();
    await vpage.mouse.move(b.x, b.y, { steps: 10 });
    await vpage.mouse.up();
    expect((await savedProject(vpage, id)).zooms[0].x).toBeCloseTo(0.7, 1);
    await vpage.click("#undoBtn");
    expect((await savedProject(vpage, id)).zooms[0].x).toBeCloseTo(0.5, 2);
  });

  test("TC-VID-ITEM-011 the target can't leave the pad", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 5 });
    await openStudio(vpage, base, id);
    await addZoomAt(vpage, 1);
    const a = await padPoint(vpage, 0.5, 0.5);
    await vpage.mouse.move(a.x, a.y);
    await vpage.mouse.down();
    await vpage.mouse.move(a.x + 2000, a.y - 2000, { steps: 4 });
    await vpage.mouse.up();
    const z = (await savedProject(vpage, id)).zooms[0];
    expect([z.x, z.y]).toEqual([1, 0]);
  });

  test("TC-VID-ITEM-012 arrow keys on the focused pad nudge the target by 2%", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 5 });
    await openStudio(vpage, base, id);
    await addZoomAt(vpage, 1);
    await vpage.locator("#zoomPad").focus();
    await vpage.keyboard.press("ArrowRight");
    await vpage.keyboard.press("ArrowRight");
    await vpage.keyboard.press("ArrowUp");
    const z = (await savedProject(vpage, id)).zooms[0];
    expect(z.x).toBeCloseTo(0.54, 5);
    expect(z.y).toBeCloseTo(0.48, 5);
  });

  test("TC-VID-ITEM-013 arrow keys on the pad don't move the playhead", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    const before = (await timeline(vpage)).now;
    await vpage.locator("#zoomPad").focus();
    await vpage.keyboard.press("ArrowRight");
    expect((await timeline(vpage)).now).toBe(before);
  });

  test("TC-VID-ITEM-014 the box on the pad shrinks as the zoom gets stronger", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    const w1 = (await vpage.locator("#padArea").boundingBox())!.width;
    await vpage.locator("#zoomScale").fill("3");
    const w3 = (await vpage.locator("#padArea").boundingBox())!.width;
    expect(w3).toBeLessThan(w1 * 0.6);
    const pad = (await vpage.locator("#zoomPad").boundingBox())!.width;
    expect(w3 / pad).toBeCloseTo(1 / 3, 1);
  });

  test("TC-VID-ITEM-015 Amount runs from 1.1× to 3× and updates the block label", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 5 });
    await openStudio(vpage, base, id);
    await addZoomAt(vpage, 1);
    await expect(vpage.locator("#zoomScale")).toHaveAttribute("min", "1.1");
    await expect(vpage.locator("#zoomScale")).toHaveAttribute("max", "3");
    await vpage.locator("#zoomScale").fill("2.25");
    await expect(vpage.locator("#zoomScaleOut")).toHaveText("2.25×");
    await expect(vpage.locator("#zoomLane .zoom")).toContainText("2.3×");
    expect((await savedProject(vpage, id)).zooms[0].scale).toBe(2.25);
  });

  test("TC-VID-ITEM-016 the preview is magnified inside the zoom and normal outside it", async ({ vpage, base }) => {
    const rid = await seedRecording(vpage, { seconds: 6 });
    await openStudio(vpage, base, rid);
    await vpage.click('#bgGrid .sw[data-v="black"]');
    await addZoomAt(vpage, 2);
    const p = await padPoint(vpage, 0.2, 0.18); // the white timestamp text in the seeded footage
    await vpage.mouse.click(p.x, p.y);
    await vpage.locator("#zoomScale").fill("3");
    await vpage.keyboard.press("Escape");
    // White text covers far more of the frame once it is magnified 3×.
    const white = () => vpage.evaluate(() => {
      const c = document.getElementById("preview") as HTMLCanvasElement;
      const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 16) if (d[i] > 225 && d[i + 1] > 225 && d[i + 2] > 225) n++;
      return n;
    });
    // The scale slider still has focus, and Home is ignored while a slider is focused (by design).
    await vpage.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await vpage.keyboard.press("Home");
    await seekBy(vpage, 0.5);
    const outside = await white();
    await seekBy(vpage, 2.5);
    // The preview repaints once the seeked frame is decoded, so wait for it rather than sampling once.
    await expect.poll(white, { timeout: 5000 }).toBeGreaterThan(outside * 2);
  });

  test("TC-VID-ITEM-017 Remove zoom deletes it and returns to the look", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 5 });
    await openStudio(vpage, base, id);
    await addZoomAt(vpage, 1);
    await vpage.click("#zoomDel");
    await expect(vpage.locator("#zoomLane .zoom")).toHaveCount(0);
    await expect(vpage.locator("#lookPage")).toBeVisible();
    expect((await savedProject(vpage, id)).zooms).toEqual([]);
  });

  test("TC-VID-ITEM-018 the Delete key removes the selected zoom, and Undo brings it back", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    await vpage.keyboard.press("Delete");
    await expect(vpage.locator("#zoomLane .zoom")).toHaveCount(0);
    await vpage.keyboard.press("ControlOrMeta+z");
    await expect(vpage.locator("#zoomLane .zoom")).toHaveCount(1);
  });

  test("TC-VID-ITEM-019 selecting another zoom switches the page to it", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 8 }));
    await addZoomAt(vpage, 0.5);
    await vpage.locator("#zoomScale").fill("2");
    await addZoomAt(vpage, 4);
    await expect(vpage.locator("#zoomScaleOut")).toHaveText("1.50×");
    await vpage.locator("#zoomLane .zoom").first().click();
    await expect(vpage.locator("#zoomScaleOut")).toHaveText("2.00×");
    await expect(vpage.locator("#zoomTiming")).toHaveText(/^00:00\.5/);
  });

  test("TC-VID-ITEM-021 pressing Z inside an existing zoom opens it instead of stacking a second", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 6 }));
    await addZoomAt(vpage, 1);
    await vpage.keyboard.press("Escape");
    await vpage.keyboard.press("Home");
    await seekBy(vpage, 2);
    await vpage.keyboard.press("z");
    await expect(vpage.locator("#zoomLane .zoom")).toHaveCount(1);
    await expect(vpage.locator("#zoomLane .zoom")).toHaveClass(/sel/);
  });

  test("TC-VID-ITEM-022 a new zoom stops where the next one starts", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 8 });
    await openStudio(vpage, base, id);
    await addZoomAt(vpage, 3);
    await vpage.keyboard.press("Escape");
    await addZoomAt(vpage, 1.5);
    const zs = (await savedProject(vpage, id)).zooms;
    expect(zs).toHaveLength(2);
    expect(zs[0].end).toBeLessThanOrEqual(zs[1].start + 1e-6);
  });

  test("TC-VID-ITEM-023 no zoom is added in a gap shorter than 0.6 s before the next one", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 8 }));
    await addZoomAt(vpage, 3);
    await vpage.keyboard.press("Escape");
    await vpage.keyboard.press("Home");
    await seekBy(vpage, 2.7);
    await vpage.keyboard.press("z");
    await expect(vpage.locator("#zoomLane .zoom")).toHaveCount(1);
  });

  test("TC-VID-ITEM-020 the zoom page has a labelled target slider", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await addZoomAt(vpage, 1);
    await expect(vpage.locator("#zoomPad")).toHaveAttribute("role", "slider");
    await expect(vpage.locator("#zoomPad")).toHaveAttribute("aria-label", "Zoom target");
    await expect(vpage.locator("#zoomPad")).toHaveAttribute("tabindex", "0");
  });
});

test.describe("TS-VID-ITEM clip page", () => {
  test("TC-VID-ITEM-030 selecting a clip opens its page", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator("#clipLane .clip").click();
    await expect(vpage.locator("#clipPage")).toBeVisible();
    await expect(vpage.locator("#lookPage")).toBeHidden();
  });

  test("TC-VID-ITEM-031 speed offers 0.5×, 1×, 1.5×, 2× and 4× with 1× selected", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator("#clipLane .clip").click();
    await expect(vpage.locator("#speedSeg button")).toHaveText(["0.5×", "1×", "1.5×", "2×", "4×"]);
    await expect(vpage.locator('#speedSeg button[data-v="1"]')).toHaveAttribute("aria-pressed", "true");
  });

  for (const [v, factor] of [["2", 0.5], ["4", 0.25], ["0.5", 2], ["1.5", 1 / 1.5]] as const) {
    test(`TC-VID-ITEM-032 ${v}× changes the clip's length by ${factor}×`, async ({ vpage, base }) => {
      const id = await seedRecording(vpage, { seconds: 4 });
      await openStudio(vpage, base, id);
      const before = secs((await timeline(vpage)).total);
      await vpage.locator("#clipLane .clip").click();
      await vpage.click(`#speedSeg button[data-v="${v}"]`);
      expect(secs((await timeline(vpage)).total)).toBeCloseTo(before * factor, 0);
      expect((await savedProject(vpage, id)).clips[0].speed).toBe(Number(v));
    });
  }

  test("TC-VID-ITEM-033 back to 1× removes the speed from the saved clip", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await vpage.locator("#clipLane .clip").click();
    await vpage.click('#speedSeg button[data-v="2"]');
    await vpage.click('#speedSeg button[data-v="1"]');
    expect((await savedProject(vpage, id)).clips[0].speed).toBeUndefined();
    await expect(vpage.locator("#clipLane .clip .speed")).toHaveCount(0);
  });

  test("TC-VID-ITEM-034 speed applies only to the selected clip", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await vpage.click('#speedSeg button[data-v="2"]');
    const clips = (await savedProject(vpage, id)).clips;
    expect(clips[0].speed).toBeUndefined();
    expect(clips[1].speed).toBe(2);
  });

  test("TC-VID-ITEM-035 the page shows the clip's length and its speed", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator("#clipLane .clip").click();
    await vpage.click('#speedSeg button[data-v="2"]');
    await expect(vpage.locator("#clipTiming")).toHaveText(/^00:0[12]\.\d at 2×$/);
  });

  test("TC-VID-ITEM-036 the speed note says sound keeps its pitch", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator("#clipLane .clip").click();
    await expect(vpage.locator("#clipPage")).toContainText("keeps its pitch");
  });

  test("TC-VID-ITEM-037 Split at playhead on the clip page splits", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator("#clipLane .clip").click();
    await vpage.keyboard.press("Home");
    await seekBy(vpage, 2);
    await vpage.click("#clipSplit");
    expect((await timeline(vpage)).clips).toBe(2);
  });

  test("TC-VID-ITEM-038 Delete clip removes it; disabled when it's the only clip", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator("#clipLane .clip").click();
    await expect(vpage.locator("#clipDel")).toBeDisabled();
    await vpage.keyboard.press("Home");
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await expect(vpage.locator("#clipDel")).toBeEnabled();
    await vpage.click("#clipDel");
    expect((await timeline(vpage)).clips).toBe(1);
  });

  test("TC-VID-ITEM-039 a speed change is one undo step", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    const before = (await timeline(vpage)).total;
    await vpage.locator("#clipLane .clip").click();
    await vpage.click('#speedSeg button[data-v="4"]');
    await vpage.keyboard.press("ControlOrMeta+z");
    expect((await timeline(vpage)).total).toBe(before);
  });

  test("TC-VID-ITEM-040 a 2× clip plays through in about half the time", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator("#clipLane .clip").click();
    await vpage.click('#speedSeg button[data-v="2"]');
    await vpage.keyboard.press("Escape");
    const t0 = Date.now();
    await vpage.click("#playBtn");
    await vpage.waitForFunction(() => document.getElementById("playBtn")!.getAttribute("aria-label") === "Play", null, { timeout: 10000 });
    expect((Date.now() - t0) / 1000).toBeLessThan(3.3);
  });

  test("TC-VID-ITEM-041 the Look link from a clip goes back to the look", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator("#clipLane .clip").click();
    await vpage.click("#clipBack");
    await expect(vpage.locator("#lookPage")).toBeVisible();
    await expect(vpage.locator("#clipLane .clip.sel")).toHaveCount(0);
  });
});
