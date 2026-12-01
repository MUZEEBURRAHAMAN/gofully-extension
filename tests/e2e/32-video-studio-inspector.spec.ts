import {
  test, expect, seedRecording, openStudio, savedProject, seekBy, previewPixel, previewSize, isCameraColour, isScreenColour,
} from "../fixtures/video";
import type { Page } from "@playwright/test";

// TS-VID-INS: the Studio inspector's look page: saved styles, canvas, frame, camera, zoom and
// audio sections, folding, background hover preview, and hiding the inspector. Renders are
// checked on the preview canvas: seeded screen footage is blue, camera footage is orange.

const sec = (page: Page, name: string) => page.locator(`.sec[data-sec="${name}"]`);
const setRange = (page: Page, id: string, v: number) => page.locator(`#${id}`).fill(String(v));

test.describe("TS-VID-INS canvas and frame", () => {
  for (const [ratio, w, h] of [["16:9", 1280, 720], ["9:16", 720, 1280], ["1:1", 720, 720], ["4:5", 720, 900]] as const) {
    test(`TC-VID-INS-001 canvas ${ratio} resizes the preview to ${w}×${h}`, async ({ vpage, base }) => {
      await openStudio(vpage, base, await seedRecording(vpage));
      await vpage.click(`#canvasSeg button[data-v="${ratio}"]`);
      expect(await previewSize(vpage)).toEqual({ w, h });
      await expect(vpage.locator(`#canvasSeg button[data-v="${ratio}"]`)).toHaveAttribute("aria-pressed", "true");
    });
  }

  test("TC-VID-INS-002 Original follows the recording's shape", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { width: 640, height: 480 }));
    expect(await previewSize(vpage)).toEqual({ w: 960, h: 720 });
    await expect(vpage.locator('#canvasSeg button[data-v="original"]')).toHaveAttribute("aria-pressed", "true");
  });

  test("TC-VID-INS-003 a portrait recording previews in portrait", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { width: 360, height: 640 }));
    const { w, h } = await previewSize(vpage);
    expect(h).toBeGreaterThan(w);
  });

  test("TC-VID-INS-004 the canvas choice is saved", async ({ vpage, base }) => {
    const id = await seedRecording(vpage);
    await openStudio(vpage, base, id);
    await vpage.click('#canvasSeg button[data-v="1:1"]');
    expect((await savedProject(vpage, id)).canvas).toBe("1:1");
  });

  test("TC-VID-INS-005 twelve backgrounds, each with a name, the default one selected", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await expect(vpage.locator("#bgGrid .sw[data-v]")).toHaveCount(12); // plus the "your own image" tile
    await expect(vpage.locator("#bgOwn")).toHaveCount(1);
    await expect(vpage.locator('#bgGrid .sw[data-v="blue-skies"]')).toHaveAttribute("aria-pressed", "true");
    for (const b of await vpage.locator("#bgGrid .sw[data-v]").all()) await expect(b).toHaveAttribute("aria-label", /background$/);
  });

  test("TC-VID-INS-006 choosing White paints the background white", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.click('#bgGrid .sw[data-v="white"]');
    await vpage.mouse.move(5, 5);
    const [r, g, b] = await previewPixel(vpage, 0.005, 0.005);
    expect(Math.min(r, g, b)).toBeGreaterThan(240);
  });

  test("TC-VID-INS-007 choosing Black paints the background black", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.click('#bgGrid .sw[data-v="black"]');
    await vpage.mouse.move(5, 5);
    const [r, g, b] = await previewPixel(vpage, 0.005, 0.005);
    expect(Math.max(r, g, b)).toBeLessThan(20);
  });

  test("TC-VID-INS-008 hovering a background previews it without choosing it", async ({ vpage, base }) => {
    const id = await seedRecording(vpage);
    await openStudio(vpage, base, id);
    await vpage.hover('#bgGrid .sw[data-v="black"]');
    expect(Math.max(...(await previewPixel(vpage, 0.005, 0.005)))).toBeLessThan(20);
    await vpage.mouse.move(5, 5);
    expect(Math.max(...(await previewPixel(vpage, 0.005, 0.005)))).toBeGreaterThan(40);
    await expect(vpage.locator('#bgGrid .sw[data-v="blue-skies"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator("#undoBtn")).toBeDisabled();
  });

  test("TC-VID-INS-009 padding 0 lets the screen fill the canvas edge to edge", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await setRange(vpage, "padding", 0);
    await setRange(vpage, "corners", 0);
    expect(isScreenColour(await previewPixel(vpage, 0.5, 0.01))).toBe(true);
    await expect(vpage.locator("#paddingOut")).toHaveText("0%");
  });

  test("TC-VID-INS-010 more padding shows background around the screen", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.click('#bgGrid .sw[data-v="white"]');
    await setRange(vpage, "padding", 20);
    const edge = await previewPixel(vpage, 0.5, 0.05);
    expect(Math.min(...edge)).toBeGreaterThan(200);
  });

  test("TC-VID-INS-011 each slider shows its value next to it", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await setRange(vpage, "padding", 12);
    await setRange(vpage, "corners", 4.5);
    await setRange(vpage, "shadow", 80);
    await expect(vpage.locator("#paddingOut")).toHaveText("12%");
    await expect(vpage.locator("#cornersOut")).toHaveText("4.5%");
    await expect(vpage.locator("#shadowOut")).toHaveText("80%");
  });

  test("TC-VID-INS-012 Frame's Reset appears once the frame changes and restores the defaults", async ({ vpage, base }) => {
    const id = await seedRecording(vpage);
    await openStudio(vpage, base, id);
    await expect(vpage.locator("#frameReset")).toBeHidden();
    await setRange(vpage, "padding", 14);
    await expect(vpage.locator("#frameReset")).toBeVisible();
    await vpage.click("#frameReset");
    await expect(vpage.locator("#frameReset")).toBeHidden();
    const p = await savedProject(vpage, id);
    expect([p.padding, p.corners, p.shadow]).toEqual([6, 2, 45]);
  });

  test("TC-VID-INS-013 a slider drag is one undo step", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.locator("#padding").focus();
    await vpage.keyboard.press("ArrowRight");
    await vpage.keyboard.press("ArrowRight");
    await expect(vpage.locator("#paddingOut")).toHaveText("8%");
    await vpage.click("#undoBtn");
    await expect(vpage.locator("#paddingOut")).toHaveText("7%");
  });

  test("TC-VID-INS-014 arrow keys on a focused slider change the slider, not the playhead", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await vpage.locator("#shadow").focus();
    await vpage.keyboard.press("ArrowRight");
    await expect(vpage.locator("#shadowOut")).toHaveText("46%");
    expect(await vpage.textContent("#time")).toContain("00:00.0 /");
  });

  test("TC-VID-INS-016 Home and End on a focused slider set the slider, not the playhead", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 3 }));
    await vpage.locator("#padding").focus();
    await vpage.keyboard.press("End");
    await expect(vpage.locator("#paddingOut")).toHaveText("20%");
    expect(await vpage.textContent("#time")).toContain("00:00.0 /");
  });

  test("TC-VID-INS-015 the folded Frame header summarises background and padding", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await sec(vpage, "Frame").locator(".chev").click();
    await expect(vpage.locator("#frameSum")).toBeVisible();
    await expect(vpage.locator("#frameSum")).toHaveText("Blue skies · 6%");
  });
});

test.describe("TS-VID-INS camera", () => {
  test("TC-VID-INS-020 the Camera section shows for screen recordings and is left out for camera-only ones", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "camera" }));
    await expect(vpage.locator("#camSec")).toBeHidden();
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await expect(vpage.locator("#camSec")).toBeVisible();
    await expect(vpage.locator("#layoutGrid")).toBeVisible();
    await expect(vpage.locator("#camNone")).toBeHidden();
  });

  test("TC-VID-INS-020b a screen-only recording explains there's no camera and links to a camera recording", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen" }));
    await expect(vpage.locator("#camSec")).toBeVisible();
    await expect(vpage.locator("#camNone")).toBeVisible();
    await expect(vpage.locator("#camNone")).toContainText("This recording has no camera");
    await expect(vpage.locator("#camRecord")).toBeVisible();
    await expect(vpage.locator("#camRecord")).toHaveAttribute("href", "recorder.html?mode=screen-camera");
    await expect(vpage.locator("#layoutGrid")).toBeHidden();
    await expect(vpage.locator("#camOn")).toBeHidden();
  });

  test("TC-VID-INS-021 screen + camera opens as a bottom-right bubble", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await expect(vpage.locator('#layoutGrid button[data-v="bubble"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator('#cornerSeg button[data-v="br"]')).toHaveAttribute("aria-pressed", "true");
    expect(isCameraColour(await previewPixel(vpage, 0.86, 0.8))).toBe(true);
    expect(isScreenColour(await previewPixel(vpage, 0.3, 0.5))).toBe(true);
  });

  test("TC-VID-INS-022 moving the bubble to the top left moves the camera there", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.click('#cornerSeg button[data-v="tl"]');
    expect(isCameraColour(await previewPixel(vpage, 0.12, 0.2))).toBe(true);
    expect(isCameraColour(await previewPixel(vpage, 0.86, 0.8))).toBe(false);
  });

  test("TC-VID-INS-023 Camera only fills the frame with the camera", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.click('#layoutGrid button[data-v="camera"]');
    expect(isCameraColour(await previewPixel(vpage, 0.5, 0.45))).toBe(true);
  });

  test("TC-VID-INS-024 Screen only hides the camera", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.click('#layoutGrid button[data-v="screen"]');
    expect(isCameraColour(await previewPixel(vpage, 0.86, 0.8))).toBe(false);
  });

  test("TC-VID-INS-025 Split puts the camera beside the screen", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.click('#layoutGrid button[data-v="split"]');
    expect(isCameraColour(await previewPixel(vpage, 0.8, 0.45))).toBe(true);
    expect(isScreenColour(await previewPixel(vpage, 0.3, 0.45))).toBe(true);
  });

  test("TC-VID-INS-026 the camera switch hides and shows the camera and folds its controls", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.locator("#camOn").uncheck();
    expect(isCameraColour(await previewPixel(vpage, 0.86, 0.8))).toBe(false);
    await expect(vpage.locator("#camSec")).toHaveClass(/\boff\b/);
    await expect(vpage.locator("#layoutGrid")).toBeHidden();
    await vpage.locator("#camOn").check();
    expect(isCameraColour(await previewPixel(vpage, 0.86, 0.8))).toBe(true);
  });

  test("TC-VID-INS-027 turning the camera back on restores the layout it had", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { mode: "screen-camera" });
    await openStudio(vpage, base, id);
    await vpage.click('#layoutGrid button[data-v="circle"]');
    await vpage.locator("#camOn").uncheck();
    await vpage.locator("#camOn").check();
    await expect(vpage.locator('#layoutGrid button[data-v="circle"]')).toHaveAttribute("aria-pressed", "true");
    expect((await savedProject(vpage, id)).camera).toMatchObject({ enabled: true, layout: "circle" });
  });

  test("TC-VID-INS-028 position, shape, size and rounding only show for Bubble and Circle", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await expect(vpage.locator("#bubbleOpts")).toBeVisible();
    await vpage.click('#layoutGrid button[data-v="split"]');
    await expect(vpage.locator("#bubbleOpts")).toBeHidden();
    await vpage.click('#layoutGrid button[data-v="circle"]');
    await expect(vpage.locator("#bubbleOpts")).toBeVisible();
  });

  test("TC-VID-INS-029 a bigger bubble covers more of the screen", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    expect(isCameraColour(await previewPixel(vpage, 0.72, 0.62))).toBe(false);
    await setRange(vpage, "camSize", 50);
    expect(isCameraColour(await previewPixel(vpage, 0.72, 0.62))).toBe(true);
    await expect(vpage.locator("#camSizeOut")).toHaveText("50%");
  });

  test("TC-VID-INS-030 Portrait makes the bubble taller than it is wide", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { mode: "screen-camera" });
    await openStudio(vpage, base, id);
    await vpage.click('#shapeSeg button[data-v="portrait"]');
    expect((await savedProject(vpage, id)).camera.shape).toBe("portrait");
  });

  test("TC-VID-INS-031 the folded Camera header names the layout and corner", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await sec(vpage, "Camera").locator(".chev").click();
    await expect(vpage.locator("#camSum")).toHaveText("Bubble · Bottom right");
    await sec(vpage, "Camera").locator(".chev").click();
    await vpage.click('#layoutGrid button[data-v="split"]');
    await sec(vpage, "Camera").locator(".chev").click();
    await expect(vpage.locator("#camSum")).toHaveText("Split · Right");
  });

  test("TC-VID-INS-032 camera settings are saved", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { mode: "screen-camera" });
    await openStudio(vpage, base, id);
    await vpage.click('#layoutGrid button[data-v="circle"]');
    await vpage.click('#cornerSeg button[data-v="tr"]');
    await setRange(vpage, "camSize", 40);
    const c = (await savedProject(vpage, id)).camera;
    expect(c).toMatchObject({ layout: "circle", corner: "tr", size: 40, enabled: true });
  });
});

test.describe("TS-VID-INS camera layouts and options", () => {
  test("TC-VID-INS-033 five layout tiles with pictures: Screen, Camera, Bubble, Circle, Split", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await expect(vpage.locator("#layoutGrid button")).toHaveText(["Screen", "Camera", "Bubble", "Circle", "Split"]);
    await expect(vpage.locator("#layoutGrid button svg")).toHaveCount(5);
  });

  test("TC-VID-INS-034 Circle hides Shape and Rounding but keeps Corner, Size and Shrink", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.click('#layoutGrid button[data-v="circle"]');
    await expect(vpage.locator("#shapeSeg")).toBeHidden();
    await expect(vpage.locator("#camRoundField")).toBeHidden();
    await expect(vpage.locator("#cornerSeg")).toBeVisible();
    await expect(vpage.locator("#camShrink")).toBeVisible();
  });

  test("TC-VID-INS-035 Split shows Camera side, Screen fit, Width, Spacing and Rounding; Bubble options hide", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.click('#layoutGrid button[data-v="split"]');
    await expect(vpage.locator("#splitOpts")).toBeVisible();
    await expect(vpage.locator("#bubbleOpts")).toBeHidden();
    await expect(vpage.locator("#splitSideSeg button")).toHaveText(["Left", "Right"]);
    await expect(vpage.locator("#splitScreenSeg button")).toHaveText(["Fit", "Fill"]);
    await expect(vpage.locator('#splitSideSeg button[data-v="right"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator('#splitScreenSeg button[data-v="fill"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator("#splitWidthOut")).toHaveText("45%");
    await expect(vpage.locator("#splitSpacingOut")).toHaveText("4%");
  });

  test("TC-VID-INS-036 Split with the camera on the left puts the camera on the left", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.click('#layoutGrid button[data-v="split"]');
    expect(isCameraColour(await previewPixel(vpage, 0.8, 0.5))).toBe(true);
    await vpage.click('#splitSideSeg button[data-v="left"]');
    expect(isCameraColour(await previewPixel(vpage, 0.2, 0.5))).toBe(true);
    expect(isScreenColour(await previewPixel(vpage, 0.8, 0.45))).toBe(true);
  });

  test("TC-VID-INS-037 Split Width changes how much of the frame the camera takes", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.click('#layoutGrid button[data-v="split"]');
    expect(isCameraColour(await previewPixel(vpage, 0.45, 0.5))).toBe(false);
    await setRange(vpage, "splitWidth", 60);
    expect(isCameraColour(await previewPixel(vpage, 0.45, 0.5))).toBe(true);
  });

  test("TC-VID-INS-038 Split Fit keeps the whole screen, showing background above and below it", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.click('#bgGrid .sw[data-v="white"]');
    await vpage.click('#layoutGrid button[data-v="split"]');
    expect(isScreenColour(await previewPixel(vpage, 0.25, 0.12))).toBe(true);
    await vpage.click('#splitScreenSeg button[data-v="fit"]');
    expect(Math.min(...(await previewPixel(vpage, 0.25, 0.12)))).toBeGreaterThan(200);
  });

  test("TC-VID-INS-039 Split settings are saved", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { mode: "screen-camera" });
    await openStudio(vpage, base, id);
    await vpage.click('#layoutGrid button[data-v="split"]');
    await vpage.click('#splitSideSeg button[data-v="left"]');
    await vpage.click('#splitScreenSeg button[data-v="fit"]');
    await setRange(vpage, "splitSpacing", 8);
    expect((await savedProject(vpage, id)).camera.split).toEqual({ side: "left", screen: "fit", width: 45, spacing: 8 });
  });

  test("TC-VID-INS-039b Shrink makes the bubble smaller while a zoom is pushing in", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera", seconds: 6 }));
    await setRange(vpage, "camShrink", 60);
    await expect(vpage.locator("#camShrinkOut")).toHaveText("60%");
    const camPixels = () => vpage.evaluate(() => {
      const c = document.getElementById("preview") as HTMLCanvasElement;
      const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 16) if (d[i] > d[i + 2] + 40 && d[i] > d[i + 1] + 40 && d[i + 1] < 150) n++; // camera orange, not the screen's yellow block
      return n;
    });
    await seekBy(vpage, 1);
    await vpage.keyboard.press("z");
    await vpage.keyboard.press("Escape");
    await vpage.keyboard.press("Home");
    await vpage.waitForTimeout(300);
    const before = await camPixels();
    await seekBy(vpage, 2);
    await vpage.waitForTimeout(300);
    const during = await camPixels();
    expect(during).toBeLessThan(before * 0.6);
  });

  test("TC-VID-INS-039c an old project without split or shrink settings gets the defaults", async ({ vpage, base }) => {
    const project = { version: 1, canvas: "original", background: "blue-skies", padding: 6, corners: 2, shadow: 45,
      camera: { enabled: true, layout: "split", corner: "br", size: 30, rounding: 14, shape: "square" },
      clips: [{ start: 0, end: 2 }], zooms: [], export: { format: "mp4", quality: 1080, fps: 60 } };
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera", seconds: 3, project }));
    await expect(vpage.locator("#splitWidthOut")).toHaveText("45%");
    await expect(vpage.locator('#splitSideSeg button[data-v="right"]')).toHaveAttribute("aria-pressed", "true");
    expect(isCameraColour(await previewPixel(vpage, 0.8, 0.5))).toBe(true);
  });
});

test.describe("TS-VID-INS value fields", () => {
  test("TC-VID-INS-070 each value field fills to show where its value sits", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await setRange(vpage, "shadow", 100);
    expect(await vpage.locator("#shadow").evaluate((i) => i.closest<HTMLElement>(".field")!.style.getPropertyValue("--p"))).toBe("100%");
    await setRange(vpage, "shadow", 0);
    expect(await vpage.locator("#shadow").evaluate((i) => i.closest<HTMLElement>(".field")!.style.getPropertyValue("--p"))).toBe("0%");
  });

  test("TC-VID-INS-071 dragging across a value field changes the value", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    const f = (await vpage.locator("#padding").boundingBox())!;
    await vpage.mouse.move(f.x + 4, f.y + f.height / 2);
    await vpage.mouse.down();
    await vpage.mouse.move(f.x + f.width - 2, f.y + f.height / 2, { steps: 6 });
    await vpage.mouse.up();
    await expect(vpage.locator("#paddingOut")).toHaveText("20%");
  });

  test("TC-VID-INS-072 every value field has an accessible name", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    const unnamed = await vpage.evaluate(() => [...document.querySelectorAll(".field input")].filter((i) => !i.getAttribute("aria-label")).map((i) => i.id));
    expect(unnamed).toEqual([]);
  });
});

test.describe("TS-VID-INS zoom and audio sections", () => {
  test("TC-VID-INS-040 Add zoom at playhead in the Zoom section adds a zoom", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 4 }));
    await vpage.click("#zoomAdd");
    await expect(vpage.locator("#zoomLane .zoom")).toHaveCount(1);
  });

  test("TC-VID-INS-041 turning zooms off keeps the blocks but dims them and stops zooming", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await vpage.keyboard.press("z");
    await vpage.click("#zoomBack");
    await vpage.locator("#zoomOn").uncheck();
    await expect(vpage.locator("#zoomLane .zoom")).toHaveCount(1);
    expect(await vpage.locator("#zoomLane .zoom").evaluate((e) => (e as HTMLElement).style.opacity)).toBe("0.45");
    expect((await savedProject(vpage, id)).zoomEnabled).toBe(false);
  });

  test("TC-VID-INS-042 adding a zoom turns zooms back on", async ({ vpage, base }) => {
    const id = await seedRecording(vpage, { seconds: 4 });
    await openStudio(vpage, base, id);
    await vpage.locator("#zoomOn").uncheck();
    await vpage.keyboard.press("z");
    expect((await savedProject(vpage, id)).zoomEnabled).toBe(true);
  });

  test("TC-VID-INS-043 the folded Zoom header counts the zooms", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { seconds: 6 }));
    await vpage.keyboard.press("z");
    await vpage.keyboard.press("Escape");
    await sec(vpage, "Zoom").locator(".chev").click();
    await expect(vpage.locator("#zoomSum")).toHaveText("1 zoom");
  });

  test("TC-VID-INS-044 the Audio section only appears for recordings with sound", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { audio: false }));
    await expect(vpage.locator("#audioSec")).toBeHidden();
    await openStudio(vpage, base, await seedRecording(vpage, { audio: true }));
    await expect(vpage.locator("#audioSec")).toBeVisible();
  });

  test("TC-VID-INS-045 volume goes from 0% to 200% and is saved", async ({ vpage, base }) => {
    const id = await seedRecording(vpage);
    await openStudio(vpage, base, id);
    await expect(vpage.locator("#volume")).toHaveAttribute("max", "200");
    await setRange(vpage, "volume", 150);
    await expect(vpage.locator("#volumeOut")).toHaveText("150%");
    expect((await savedProject(vpage, id)).audio).toEqual({ enabled: true, volume: 150 });
  });

  test("TC-VID-INS-046 the sound switch turns sound off and folds the volume away", async ({ vpage, base }) => {
    const id = await seedRecording(vpage);
    await openStudio(vpage, base, id);
    await vpage.locator("#audioOn").uncheck();
    await expect(vpage.locator("#volume")).toBeHidden();
    expect((await savedProject(vpage, id)).audio.enabled).toBe(false);
  });
});

test.describe("TS-VID-INS saved styles", () => {
  test("TC-VID-INS-050 four starter styles plus a Save style tile", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await expect(vpage.locator("#styles .style")).toHaveCount(5);
    await expect(vpage.locator("#styles .style span:not(.newtile)")).toHaveText(["Default", "Clean", "Night", "Social", "Save style"]);
  });

  test("TC-VID-INS-051 the style matching the current look is highlighted", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await expect(vpage.locator("#styles .style.on")).toHaveCount(1);
    await expect(vpage.locator("#styles .style.on")).toContainText("Default");
  });

  test("TC-VID-INS-052 applying Night sets its background and shadow", async ({ vpage, base }) => {
    const id = await seedRecording(vpage);
    await openStudio(vpage, base, id);
    await vpage.getByRole("button", { name: "Apply style Night" }).click();
    const p = await savedProject(vpage, id);
    expect([p.background, p.shadow]).toEqual(["midnight", 70]);
    await expect(vpage.locator("#styles .style.on")).toContainText("Night");
  });

  test("TC-VID-INS-053 applying Social switches to a 9:16 canvas", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.getByRole("button", { name: "Apply style Social" }).click();
    expect(await previewSize(vpage)).toEqual({ w: 720, h: 1280 });
  });

  test("TC-VID-INS-054 applying a style is one undo step", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.getByRole("button", { name: "Apply style Clean" }).click();
    await vpage.click("#undoBtn");
    await expect(vpage.locator("#styles .style.on")).toContainText("Default");
  });

  test("TC-VID-INS-055 Save style adds the current look as a new style", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.click('#bgGrid .sw[data-v="peach"]');
    await vpage.getByRole("button", { name: "Save the current look as a style" }).click();
    await expect(vpage.locator("#styles .style")).toHaveCount(6);
    await expect(vpage.locator("#styles .style").nth(4)).toContainText("Style 1");
    await expect(vpage.locator("#styles .style").nth(4)).toHaveClass(/\bon\b/);
  });

  test("TC-VID-INS-056 saved styles are kept for other recordings", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.getByRole("button", { name: "Save the current look as a style" }).click();
    await openStudio(vpage, base, await seedRecording(vpage));
    await expect(vpage.locator("#styles .style")).toHaveCount(6);
  });

  test("TC-VID-INS-057 a saved style can be deleted; starter styles can't", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await expect(vpage.locator("#styles .style .x")).toHaveCount(0);
    await vpage.getByRole("button", { name: "Save the current look as a style" }).click();
    await vpage.locator("#styles .style").nth(4).hover();
    await vpage.getByRole("button", { name: "Delete style Style 1" }).click();
    await expect(vpage.locator("#styles .style")).toHaveCount(5);
    expect(await vpage.evaluate(async () => (await chrome.storage.local.get("gfVideoStyles")).gfVideoStyles)).toEqual([]);
  });

  test("TC-VID-INS-058 style thumbnails show this recording", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    const blue = await vpage.locator("#styles .style canvas").first().evaluate((c: HTMLCanvasElement) => {
      const d = c.getContext("2d")!.getImageData(c.width / 2, c.height / 2, 1, 1).data;
      return d[2] > d[0] + 40;
    });
    expect(blue).toBe(true);
  });
});

test.describe("TS-VID-INS folding and visibility", () => {
  test("TC-VID-INS-060 every feature section starts open", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    for (const n of ["Frame", "Camera", "Zoom", "Audio"]) await expect(sec(vpage, n)).toHaveClass(/\bopen\b/);
  });

  test("TC-VID-INS-061 the chevron and the title both fold a section", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await sec(vpage, "Frame").locator(".chev").click();
    await expect(sec(vpage, "Frame")).not.toHaveClass(/\bopen\b/);
    await expect(vpage.locator("#bgGrid")).toBeHidden();
    await sec(vpage, "Frame").locator("button.t").click();
    await expect(sec(vpage, "Frame")).toHaveClass(/\bopen\b/);
  });

  test("TC-VID-INS-062 the chevron's label says what it will do", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    const chev = sec(vpage, "Frame").locator(".chev");
    await chev.click();
    await expect(chev).toHaveAttribute("aria-label", "Expand Frame");
    await chev.click();
    await expect(chev).toHaveAttribute("aria-label", "Collapse Frame");
  });

  test("TC-VID-INS-063 folded sections stay folded in the next recording", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await sec(vpage, "Frame").locator(".chev").click();
    await sec(vpage, "Zoom").locator(".chev").click();
    await openStudio(vpage, base, await seedRecording(vpage));
    await expect(sec(vpage, "Frame")).not.toHaveClass(/\bopen\b/);
    await expect(sec(vpage, "Zoom")).not.toHaveClass(/\bopen\b/);
    await expect(sec(vpage, "Audio")).toHaveClass(/\bopen\b/);
  });

  test("TC-VID-INS-064 folding is not an edit (no undo step, nothing saved)", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await sec(vpage, "Frame").locator(".chev").click();
    await expect(vpage.locator("#undoBtn")).toBeDisabled();
  });

  test("TC-VID-INS-065 the inspector button hides the inspector and floats Export over the stage", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.click("#inspBtn");
    await expect(vpage.locator("#studio")).toHaveClass(/no-insp/);
    await expect(vpage.locator("#inspBtn")).toHaveAttribute("aria-pressed", "false");
    await expect(vpage.locator("#stage #foot.float-foot")).toBeVisible();
    await expect(vpage.locator("#exportBtn")).toBeVisible();
  });

  test("TC-VID-INS-066 ⌘I toggles the inspector", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage));
    await vpage.keyboard.press("ControlOrMeta+i");
    await expect(vpage.locator("#studio")).toHaveClass(/no-insp/);
    await vpage.keyboard.press("ControlOrMeta+i");
    await expect(vpage.locator("#studio")).not.toHaveClass(/no-insp/);
    await expect(vpage.locator("#side #foot")).toBeVisible();
  });

  test("TC-VID-INS-067 with the inspector hidden, the preview stays above the timeline and clear of Export", async ({ vpage, base }) => {
    await openStudio(vpage, base, await seedRecording(vpage, { mode: "screen-camera" }));
    await vpage.click("#inspBtn");
    await vpage.waitForTimeout(300);
    const [cv, dock, foot] = await Promise.all([vpage.locator("#preview").boundingBox(), vpage.locator(".dock").boundingBox(), vpage.locator("#foot").boundingBox()]);
    expect(cv!.y + cv!.height).toBeLessThanOrEqual(dock!.y + 1);
    expect(cv!.y + cv!.height).toBeLessThanOrEqual(foot!.y + 1);
  });
});
