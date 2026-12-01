import { test, expect, seedRecording, openStudio, timeline, seekBy, secs } from "../fixtures/video";

// TS-VID-A11Y: accessibility, keyboard-only use, window sizes, odd recordings and stress on the
// Studio and recorder.

test.describe("TS-VID-A11Y accessibility", () => {
  test("TC-VID-A11Y-001 every icon-only button in the Studio has an accessible name", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    const unnamed = await vpage.evaluate(() => [...document.querySelectorAll("button")].filter((b) => {
      const visible = !!(b.offsetWidth || b.offsetHeight);
      const name = (b.getAttribute("aria-label") || b.textContent || "").trim();
      return visible && !name;
    }).map((b) => b.id || b.className));
    expect(unnamed).toEqual([]);
  });

  test("TC-VID-A11Y-002 every switch and slider has a label", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    const unlabeled = await vpage.evaluate(() => [...document.querySelectorAll("input")].filter((i) => {
      if (!(i.offsetWidth || i.offsetHeight) && i.type !== "checkbox") return false;
      return !(i.getAttribute("aria-label") || i.closest("label")?.textContent?.trim() || (i.id && document.querySelector(`label[for="${i.id}"]`)));
    }).map((i) => i.id));
    expect(unlabeled).toEqual([]);
  });

  test("TC-VID-A11Y-003 menus use menu roles and items use menuitem", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await expect(vpage.locator("#addMenu")).toHaveAttribute("role", "menu");
    await expect(vpage.locator("#addMenu button").first()).toHaveAttribute("role", "menuitem");
    await expect(vpage.locator("#addBtn")).toHaveAttribute("aria-haspopup", "menu");
    const lane = (await vpage.locator("#clipLane").boundingBox())!;
    await vpage.mouse.click(lane.x + 40, lane.y + 20, { button: "right" });
    await expect(vpage.locator("#ctxMenu")).toHaveAttribute("role", "menu");
    await expect(vpage.locator("#ctxMenu button").first()).toHaveAttribute("role", "menuitem");
  });

  test("TC-VID-A11Y-004 opening a menu moves focus into it", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.click("#addBtn");
    await expect(vpage.locator("#addMenu button").first()).toBeFocused();
  });

  test("TC-VID-A11Y-005 keyboard focus is visible on dock buttons", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.locator("#splitBtn").focus();
    await vpage.keyboard.press("Tab");
    const outline = await vpage.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
    expect(outline).not.toBe("none");
  });

  test("TC-VID-A11Y-006 the inspector is a labelled region and the saved note is announced", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await expect(vpage.locator("#side")).toHaveAttribute("aria-label", "Inspector");
    await expect(vpage.locator("#saved")).toHaveAttribute("aria-live", "polite");
  });

  test("TC-VID-A11Y-007 the play button's name follows its state", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await expect(vpage.locator("#playBtn")).toHaveAttribute("aria-label", "Play");
    await vpage.click("#playBtn");
    await expect(vpage.locator("#playBtn")).toHaveAttribute("aria-label", "Pause");
  });

  test("TC-VID-A11Y-008 pressed states are exposed on every choice group", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    for (const g of ["#canvasSeg", "#bgGrid", "#layoutGrid", "#cornerSeg", "#shapeSeg"]) {
      await expect(vpage.locator(`${g} button[aria-pressed="true"]`)).toHaveCount(1);
    }
  });

  test("TC-VID-A11Y-009 the recorder's mode buttons expose which one is chosen", async ({ vpage, base }) => {
    await vpage.goto(`${base}/recorder.html?mode=camera&cd=0`);
    await expect(vpage.locator('.mode[aria-pressed="true"]')).toHaveCount(1);
    await expect(vpage.locator('.modes[role="group"]')).toHaveAttribute("aria-label", "What to record");
  });
});

test.describe("TS-VID-A11Y keyboard-only editing", () => {
  test("TC-VID-A11Y-020 a full edit is possible from the keyboard alone", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 5 }));
    await seekBy(vpage, 1);
    await vpage.keyboard.press("z");
    await vpage.locator("#zoomPad").focus();
    await vpage.keyboard.press("ArrowRight");
    await vpage.keyboard.press("Escape");
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await vpage.keyboard.press("Delete");
    await vpage.keyboard.press("ControlOrMeta+z");
    const t = await timeline(vpage);
    expect([t.clips, t.zooms]).toEqual([2, 1]);
  });

  test("TC-VID-A11Y-021 shortcuts with ⌘ or Ctrl don't also fire their plain-key action", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await seekBy(vpage, 2);
    await vpage.keyboard.press("ControlOrMeta+s").catch(() => {});
    expect((await timeline(vpage)).clips).toBe(1);
  });

  test("TC-VID-A11Y-022 Escape closes menus first, then clears the selection", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.keyboard.press("z");
    await vpage.click("#exOptBtn");
    await vpage.keyboard.press("Escape");
    await expect(vpage.locator("#exMenu")).toBeHidden();
    await expect(vpage.locator("#lookPage")).toBeVisible();
  });

  test("TC-VID-A11Y-023 Space on a focused button presses the button instead of playing", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.locator('#canvasSeg button[data-v="1:1"]').focus();
    await vpage.keyboard.press("Space");
    await expect(vpage.locator('#canvasSeg button[data-v="1:1"]')).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("TS-VID-A11Y layout and robustness", () => {
  test("TC-VID-A11Y-040 at 1024×700 the Studio has no page scroll and nothing overlaps", async ({ vpage, base }) => {
    await vpage.setViewportSize({ width: 1024, height: 700 });
    await openStudio(vpage, base, await seedRecording(vpage));
    expect(await vpage.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true);
    const [cv, dock, side] = await Promise.all([vpage.locator("#preview").boundingBox(), vpage.locator(".dock").boundingBox(), vpage.locator("#side").boundingBox()]);
    expect(cv!.y + cv!.height).toBeLessThanOrEqual(dock!.y + 1);
    expect(cv!.x + cv!.width).toBeLessThanOrEqual(side!.x + 1);
    await vpage.setViewportSize({ width: 1440, height: 900 });
  });

  test("TC-VID-A11Y-041 resizing the window keeps the timeline fitted", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.setViewportSize({ width: 1100, height: 800 });
    await vpage.waitForTimeout(300);
    const [lanes, view] = await Promise.all([vpage.locator("#lanes").boundingBox(), vpage.locator("#lanesScroll").boundingBox()]);
    expect(Math.abs(lanes!.width - view!.width)).toBeLessThan(2);
    await vpage.setViewportSize({ width: 1440, height: 900 });
  });

  test("TC-VID-A11Y-042 a very long title is cut off with an ellipsis, not overflowing", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { title: `Recording · ${"Very long title ".repeat(20)}` }));
    const t = await vpage.locator("#recTitle").evaluate((e) => ({ over: e.scrollWidth > e.clientWidth, ell: getComputedStyle(e).textOverflow }));
    expect(t).toEqual({ over: true, ell: "ellipsis" });
  });

  test("TC-VID-A11Y-043 a title with HTML in it is shown as text", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { title: 'Recording · <img src=x onerror="window.__xss=1">' }));
    await expect(vpage.locator("#recTitle")).toContainText("<img");
    expect(await vpage.evaluate(() => (window as any).__xss)).toBeUndefined();
    await vpage.goto(`${base}/studio.html`);
    await vpage.waitForTimeout(500);
    expect(await vpage.evaluate(() => (window as any).__xss)).toBeUndefined();
  });

  test("TC-VID-A11Y-044 a one-second recording can still be edited", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 1 }));
    await vpage.keyboard.press("z");
    await seekBy(vpage, 0.5);
    await vpage.keyboard.press("s");
    const t = await timeline(vpage);
    expect(t.clips).toBe(2);
    expect(t.zooms).toBe(1);
  });

  test("TC-VID-A11Y-045 a 20-second recording opens with a full thumbnail strip", async ({ vpage, base }) => {
    test.setTimeout(90000);
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 20 }));
    expect(Math.abs(secs((await timeline(vpage)).total) - 20)).toBeLessThan(1);
    await vpage.waitForFunction(() => (document.querySelector("#clipLane .clip") as HTMLElement).style.backgroundImage.includes("data:image"), null, { timeout: 30000 });
  });

  test("TC-VID-A11Y-046 many cuts and zooms stay consistent", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 8 }));
    for (let i = 0; i < 6; i++) { await seekBy(vpage, 1); await vpage.keyboard.press("s"); }
    await vpage.keyboard.press("Escape");
    await vpage.keyboard.press("Home");
    for (let i = 0; i < 3; i++) { await vpage.keyboard.press("z"); await vpage.keyboard.press("Escape"); await seekBy(vpage, 2.6); }
    const t = await timeline(vpage);
    expect(t.clips).toBe(7);
    expect(t.zooms).toBe(3);
    for (let i = 0; i < 9; i++) await vpage.keyboard.press("ControlOrMeta+z");
    expect((await timeline(vpage)).clips).toBe(1);
    expect((await timeline(vpage)).zooms).toBe(0);
  });

  test("TC-VID-A11Y-047 undo keeps at most 100 steps without errors", async ({ vpage, base }) => {
    test.setTimeout(120000);
    const errors: string[] = [];
    vpage.on("pageerror", (e) => errors.push(e.message));
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 2 }));
    for (let i = 0; i < 110; i++) await vpage.click(`#canvasSeg button[data-v="${i % 2 ? "1:1" : "16:9"}"]`);
    let undos = 0;
    while (!(await vpage.locator("#undoBtn").isDisabled()) && undos < 200) { await vpage.click("#undoBtn"); undos++; }
    expect(undos).toBe(100);
    expect(errors).toEqual([]);
  });

  test("TC-VID-A11Y-048 rapid Play/Pause clicking leaves the player paused and consistent", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    for (let i = 0; i < 10; i++) await vpage.click("#playBtn");
    await vpage.waitForTimeout(400);
    await expect(vpage.locator("#playBtn")).toHaveAttribute("aria-label", "Play");
    const at = (await timeline(vpage)).now;
    await vpage.waitForTimeout(500);
    expect((await timeline(vpage)).now).toBe(at);
  });

  test("TC-VID-A11Y-049 two Studio tabs on the same recording both open", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 2 });
    await openStudio(vpage, base, id);
    const other = await vpage.context().newPage();
    await openStudio(other, base, id);
    expect((await timeline(other)).clips).toBe(1);
    await other.close();
  });

  test("TC-VID-A11Y-050 a whole editing session logs no page errors or console errors", async ({ vpage, base }) => {
    const errors: string[] = [];
    vpage.on("pageerror", (e) => errors.push(e.message));
    vpage.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4, mode: "screen-camera" }));
    await vpage.click('#canvasSeg button[data-v="9:16"]');
    await vpage.click('#layoutGrid button[data-v="split"]');
    await vpage.keyboard.press("z");
    await vpage.keyboard.press("Escape");
    await seekBy(vpage, 2);
    await vpage.keyboard.press("s");
    await vpage.click('#speedSeg button[data-v="2"]');
    await vpage.click("#tzIn");
    await vpage.keyboard.press("ControlOrMeta+i");
    await vpage.keyboard.press("ControlOrMeta+i");
    await vpage.click("#playBtn");
    await vpage.waitForTimeout(800);
    await vpage.click("#playBtn");
    expect(errors).toEqual([]);
  });
});
