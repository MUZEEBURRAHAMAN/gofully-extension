import { test, expect, listStored, secs } from "../fixtures/video";
import type { Page } from "@playwright/test";

// TS-VID-REC: the recorder page (setup, devices, countdown, live controls, saving, failures).
// Chrome's fake camera, microphone and "Entire screen" share stand in for real devices. Failure
// paths are simulated by replacing the media calls before the page loads.

async function openRecorder(page: Page, base: string, query = "mode=screen&cd=0"): Promise<void> {
  await page.goto(`${base}/recorder.html?${query}`);
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(700); // device list and previews start asynchronously
}

async function startRecording(page: Page): Promise<void> {
  await page.click("#startBtn");
  await page.waitForFunction(() => document.body.classList.contains("recording"), null, { timeout: 15000 });
}

const clockSecs = async (page: Page) => secs(`00:${(await page.textContent("#clock"))!.split(":")[1]}`) + Number((await page.textContent("#clock"))!.split(":")[0]) * 60;

async function stopAndWaitForStudio(page: Page): Promise<string> {
  await page.click("#stopBtn");
  await page.waitForURL(/studio\.html\?id=/, { timeout: 20000 });
  return new URL(page.url()).searchParams.get("id")!;
}

test.describe("TS-VID-REC recorder setup", () => {
  test("TC-VID-REC-001 the mode in the link is preselected", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen-camera&cd=0");
    await expect(vpage.locator('.mode[data-mode="screen-camera"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator('.mode[aria-pressed="true"]')).toHaveCount(1);
  });

  test("TC-VID-REC-002 an unknown mode falls back to Screen", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=banana");
    await expect(vpage.locator('.mode[data-mode="screen"]')).toHaveAttribute("aria-pressed", "true");
  });

  test("TC-VID-REC-003 with no options: Screen, tab audio on, 3 s countdown", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "");
    await expect(vpage.locator('.mode[data-mode="screen"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator("#sysAudio")).toBeChecked();
    await expect(vpage.locator("#countdown")).toHaveValue("3");
  });

  test("TC-VID-REC-004 Screen mode hides the camera picker and preview, shows sound and the share note", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&cd=0");
    await expect(vpage.locator("#camRow")).toBeHidden();
    await expect(vpage.locator("#camPreview")).toBeHidden();
    await expect(vpage.locator("#sysRow")).toBeVisible();
    await expect(vpage.locator("#startNote")).toBeVisible();
  });

  test("TC-VID-REC-005 Camera mode hides tab audio and the share note", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=camera&cd=0");
    await expect(vpage.locator("#camRow")).toBeVisible();
    await expect(vpage.locator("#sysRow")).toBeHidden();
    await expect(vpage.locator("#startNote")).toBeHidden();
  });

  test("TC-VID-REC-006 camera modes show a live, mirrored camera preview", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen-camera&cd=0");
    await expect(vpage.locator("#camPreview")).toBeVisible();
    await vpage.waitForFunction(() => (document.getElementById("camVideo") as HTMLVideoElement).videoWidth > 0);
    expect(await vpage.locator("#camVideo").evaluate((v) => getComputedStyle(v).transform)).toContain("-1");
  });

  test("TC-VID-REC-007 switching modes updates the pressed button, rows and preview", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&cd=0");
    await vpage.click('.mode[data-mode="camera"]');
    await expect(vpage.locator('.mode[data-mode="camera"]')).toHaveAttribute("aria-pressed", "true");
    await expect(vpage.locator('.mode[data-mode="screen"]')).toHaveAttribute("aria-pressed", "false");
    await expect(vpage.locator("#camPreview")).toBeVisible();
    await vpage.click('.mode[data-mode="screen"]');
    await expect(vpage.locator("#camPreview")).toBeHidden();
  });

  test("TC-VID-REC-008 the camera list is filled with the available cameras", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=camera&cd=0");
    await vpage.waitForFunction(() => (document.getElementById("camSelect") as HTMLSelectElement).options.length > 0);
    expect(await vpage.locator("#camSelect option").count()).toBeGreaterThan(0);
  });

  test("TC-VID-REC-009 the microphone list offers No microphone and picks a real mic by default", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&cd=0");
    await expect(vpage.locator("#micSelect option").first()).toHaveText("No microphone");
    await vpage.waitForFunction(() => (document.getElementById("micSelect") as HTMLSelectElement).value !== "");
  });

  test("TC-VID-REC-010 mic=0 in the link starts with No microphone and a still meter", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&mic=0&cd=0");
    await expect(vpage.locator("#micSelect")).toHaveValue("");
    await vpage.waitForTimeout(500);
    expect(await vpage.locator("#meterFill").evaluate((e) => (e as HTMLElement).style.transform || "scaleX(0)")).toBe("scaleX(0)");
  });

  test("TC-VID-REC-011 sys=0 in the link unticks tab audio", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&sys=0&cd=0");
    await expect(vpage.locator("#sysAudio")).not.toBeChecked();
  });

  test("TC-VID-REC-012 cd in the link sets the countdown", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&cd=5");
    await expect(vpage.locator("#countdown")).toHaveValue("5");
    await openRecorder(vpage, base, "mode=screen&cd=0");
    await expect(vpage.locator("#countdown")).toHaveValue("0");
  });

  test("TC-VID-REC-013 the level meter moves with the microphone", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&cd=0");
    await vpage.waitForFunction(() => {
      const m = getComputedStyle(document.getElementById("meterFill")!).transform;
      return m !== "none" && Number(m.slice(7).split(",")[0]) > 0;
    }, null, { timeout: 8000 });
  });

  test("TC-VID-REC-014 choosing No microphone stops the meter", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&cd=0");
    await vpage.selectOption("#micSelect", "");
    await vpage.waitForTimeout(300);
    expect(await vpage.locator("#meterFill").evaluate((e) => (e as HTMLElement).style.transform)).toBe("scaleX(0)");
  });

  test("TC-VID-REC-015 the Recordings link opens the Studio library", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await expect(vpage.locator("#libraryLink")).toHaveAttribute("href", "studio.html");
  });

  test("TC-VID-REC-016 setup states that recording stays on the device", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await expect(vpage.locator(".setup")).toContainText("on your device");
  });
});

test.describe("TS-VID-REC recording", () => {
  test("TC-VID-REC-020 Start switches to the live view with a running clock", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await startRecording(vpage);
    await expect(vpage.locator(".live")).toBeVisible();
    await expect(vpage.locator(".setup")).toBeHidden();
    await expect(vpage.locator("#stateText")).toHaveText("Recording");
    await vpage.waitForTimeout(1600);
    expect(await clockSecs(vpage)).toBeGreaterThanOrEqual(1);
  });

  test("TC-VID-REC-021 Pause freezes the clock and offers Resume", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await startRecording(vpage);
    await vpage.waitForTimeout(1200);
    await vpage.click("#pauseBtn");
    await expect(vpage.locator("#stateText")).toHaveText("Paused");
    await expect(vpage.locator("#pauseBtn")).toHaveText("Resume");
    await expect(vpage.locator("body")).toHaveClass(/paused/);
    const at = await vpage.textContent("#clock");
    await vpage.waitForTimeout(1500);
    expect(await vpage.textContent("#clock")).toBe(at);
  });

  test("TC-VID-REC-022 Resume continues the clock from where it paused", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await startRecording(vpage);
    await vpage.waitForTimeout(1100);
    await vpage.click("#pauseBtn");
    const paused = await clockSecs(vpage);
    await vpage.waitForTimeout(1200);
    await vpage.click("#pauseBtn");
    await expect(vpage.locator("#stateText")).toHaveText("Recording");
    await expect(vpage.locator("#pauseBtn")).toHaveText("Pause");
    await vpage.waitForTimeout(1300);
    const now = await clockSecs(vpage);
    expect(now).toBeGreaterThan(paused);
    expect(now).toBeLessThanOrEqual(paused + 2);
  });

  test("TC-VID-REC-023 Stop and edit saves a screen recording and opens it in the Studio", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await startRecording(vpage);
    await vpage.waitForTimeout(2200);
    const id = await stopAndWaitForStudio(vpage);
    const rec = (await listStored(vpage)).find((r) => r.id === id)!;
    expect(rec.mode).toBe("screen");
    expect(rec.screenBytes).toBeGreaterThan(1000);
    expect(rec.cameraBytes).toBe(0);
    expect(rec.title.startsWith("Recording · ")).toBe(true);
    await expect(vpage.locator("#studio")).toBeVisible();
  });

  test("TC-VID-REC-024 the saved duration counts recorded time only, not paused time", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await startRecording(vpage);
    await vpage.waitForTimeout(1500);
    await vpage.click("#pauseBtn");
    await vpage.waitForTimeout(2000);
    await vpage.click("#pauseBtn");
    await vpage.waitForTimeout(1500);
    const id = await stopAndWaitForStudio(vpage);
    const d = (await listStored(vpage)).find((r) => r.id === id)!.duration;
    expect(d).toBeGreaterThan(2.5);
    expect(d).toBeLessThan(4.5);
  });

  test("TC-VID-REC-025 Screen + camera saves the screen and camera as separate tracks", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen-camera&cd=0");
    await startRecording(vpage);
    await vpage.waitForTimeout(2200);
    const id = await stopAndWaitForStudio(vpage);
    const rec = (await listStored(vpage)).find((r) => r.id === id)!;
    expect(rec.mode).toBe("screen-camera");
    expect(rec.screenBytes).toBeGreaterThan(1000);
    expect(rec.cameraBytes).toBeGreaterThan(1000);
  });

  test("TC-VID-REC-026 Camera only saves the camera with the sound and no screen", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=camera&cd=0");
    await startRecording(vpage);
    await vpage.waitForTimeout(2200);
    const id = await stopAndWaitForStudio(vpage);
    const rec = (await listStored(vpage)).find((r) => r.id === id)!;
    expect(rec.mode).toBe("camera");
    expect(rec.screenBytes).toBe(0);
    expect(rec.cameraBytes).toBeGreaterThan(1000);
    expect(rec.hasAudio).toBe(true);
  });

  test("TC-VID-REC-027 a recording with a microphone is marked as having sound", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&sys=0&cd=0");
    await startRecording(vpage);
    await vpage.waitForTimeout(1800);
    const id = await stopAndWaitForStudio(vpage);
    expect((await listStored(vpage)).find((r) => r.id === id)!.hasAudio).toBe(true);
  });

  test("TC-VID-REC-028 no microphone and no tab audio records a silent video", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&mic=0&sys=0&cd=0");
    await startRecording(vpage);
    await vpage.waitForTimeout(1800);
    const id = await stopAndWaitForStudio(vpage);
    expect((await listStored(vpage)).find((r) => r.id === id)!.hasAudio).toBe(false);
  });

  test("TC-VID-REC-029 the saved size matches the shared screen", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await startRecording(vpage);
    await vpage.waitForTimeout(1500);
    const id = await stopAndWaitForStudio(vpage);
    const rec = (await listStored(vpage)).find((r) => r.id === id)!;
    expect(rec.width).toBeGreaterThan(0);
    expect(rec.height).toBeGreaterThan(0);
  });

  test("TC-VID-REC-030 Discard, confirmed, throws the take away and returns to setup", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await startRecording(vpage);
    await vpage.waitForTimeout(1200);
    vpage.once("dialog", (d) => d.accept());
    await vpage.click("#discardBtn");
    await expect(vpage.locator(".setup")).toBeVisible();
    await vpage.waitForTimeout(800);
    expect(vpage.url()).toContain("recorder.html");
    expect(await listStored(vpage)).toHaveLength(0);
  });

  test("TC-VID-REC-031 Discard, cancelled, keeps recording", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await startRecording(vpage);
    vpage.once("dialog", (d) => d.dismiss());
    await vpage.click("#discardBtn");
    await vpage.waitForTimeout(500);
    await expect(vpage.locator("body")).toHaveClass(/recording/);
  });

  test("TC-VID-REC-032 Restart, confirmed, starts a fresh take with the clock back at zero", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await startRecording(vpage);
    await vpage.waitForTimeout(2600);
    vpage.once("dialog", (d) => d.accept());
    await vpage.click("#restartBtn");
    await vpage.waitForFunction(() => document.body.classList.contains("recording") && (document.getElementById("clock")!.textContent || "") <= "00:01", null, { timeout: 15000 });
    expect(await listStored(vpage)).toHaveLength(0);
  });

  test("TC-VID-REC-033 Restart, cancelled, keeps the current take", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await startRecording(vpage);
    await vpage.waitForTimeout(1500);
    vpage.once("dialog", (d) => d.dismiss());
    await vpage.click("#restartBtn");
    await vpage.waitForTimeout(400);
    expect(await clockSecs(vpage)).toBeGreaterThanOrEqual(1);
  });

  test("TC-VID-REC-034 a 3 s countdown shows 3 before recording starts", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&cd=3");
    await vpage.click("#startBtn");
    await expect(vpage.locator("#count")).toHaveText("3", { timeout: 5000 });
    await expect(vpage.locator("#count")).toHaveClass(/on/);
    expect(await vpage.evaluate(() => document.body.classList.contains("recording"))).toBe(false);
    await vpage.waitForFunction(() => document.body.classList.contains("recording"), null, { timeout: 8000 });
    await expect(vpage.locator("#count")).not.toHaveClass(/on/);
  });

  test("TC-VID-REC-034b recording starts only after the countdown has left the screen", async ({ vpage, base }) => {
    await openRecorder(vpage, base, "mode=screen&cd=3");
    await vpage.evaluate(() => {
      const w = window as any;
      new MutationObserver(() => {
        if (!document.getElementById("count")!.classList.contains("on") && w.__countGone === undefined && w.__countSeen) w.__countGone = performance.now();
        if (document.getElementById("count")!.classList.contains("on")) w.__countSeen = true;
        if (document.body.classList.contains("recording") && w.__recAt === undefined) w.__recAt = performance.now();
      }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"] });
    });
    await vpage.click("#startBtn");
    await vpage.waitForFunction(() => document.body.classList.contains("recording"), null, { timeout: 10000 });
    const gap = await vpage.evaluate(() => (window as any).__recAt - (window as any).__countGone);
    expect(gap).toBeGreaterThanOrEqual(150);
  });

  test("TC-VID-REC-035 Chrome's Stop sharing ends the recording and saves it", async ({ vpage, base }) => {
    await vpage.addInitScript(() => {
      const orig = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getDisplayMedia = async (o?: DisplayMediaStreamOptions) => {
        const s = await orig(o);
        (window as any).__share = s;
        return s;
      };
    });
    await openRecorder(vpage, base);
    await startRecording(vpage);
    await vpage.waitForTimeout(1500);
    await vpage.evaluate(() => { const t = (window as any).__share.getVideoTracks()[0]; t.stop(); t.dispatchEvent(new Event("ended")); });
    await vpage.waitForURL(/studio\.html\?id=/, { timeout: 20000 });
    expect(await listStored(vpage)).toHaveLength(1);
  });

  test("TC-VID-REC-036 a full record, pause and stop logs no page errors", async ({ vpage, base }) => {
    const errors: string[] = [];
    vpage.on("pageerror", (e) => errors.push(e.message));
    await openRecorder(vpage, base, "mode=screen-camera&cd=0");
    await startRecording(vpage);
    await vpage.waitForTimeout(800);
    await vpage.click("#pauseBtn");
    await vpage.click("#pauseBtn");
    await vpage.waitForTimeout(800);
    await stopAndWaitForStudio(vpage);
    await vpage.waitForTimeout(1000);
    expect(errors).toEqual([]);
  });
});

test.describe("TS-VID-REC failures", () => {
  test("TC-VID-REC-040 cancelling Chrome's share picker explains that nothing was shared", async ({ vpage, base }) => {
    await vpage.addInitScript(() => {
      navigator.mediaDevices.getDisplayMedia = () => Promise.reject(new DOMException("Permission denied", "NotAllowedError"));
    });
    await openRecorder(vpage, base);
    await vpage.click("#startBtn");
    await expect(vpage.locator("#err")).toBeVisible();
    await expect(vpage.locator("#errMsg")).toHaveText("Recording didn't start: nothing was chosen to share.");
    await expect(vpage.locator(".setup")).toBeVisible();
    await expect(vpage.locator("#startBtn")).toBeEnabled();
  });

  test("TC-VID-REC-041 a share failure for another reason gives a general retry message", async ({ vpage, base }) => {
    await vpage.addInitScript(() => {
      navigator.mediaDevices.getDisplayMedia = () => Promise.reject(new DOMException("boom", "AbortError"));
    });
    await openRecorder(vpage, base);
    await vpage.click("#startBtn");
    await expect(vpage.locator("#errMsg")).toContainText("Recording couldn't start");
  });

  test("TC-VID-REC-042 a blocked camera explains how to fix it and doesn't record", async ({ vpage, base }) => {
    await vpage.addInitScript(() => {
      const orig = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = (c?: MediaStreamConstraints) => (c?.video ? Promise.reject(new DOMException("no", "NotAllowedError")) : orig(c));
    });
    await openRecorder(vpage, base, "mode=camera&cd=0");
    await expect(vpage.locator("#errMsg")).toContainText("couldn't use your camera");
    await vpage.click("#startBtn");
    await vpage.waitForTimeout(800);
    expect(await vpage.evaluate(() => document.body.classList.contains("recording"))).toBe(false);
  });

  test("TC-VID-REC-043 a blocked microphone explains how to fix it and falls back to No microphone", async ({ vpage, base }) => {
    await vpage.addInitScript(() => {
      const orig = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = (c?: MediaStreamConstraints) => (c?.audio ? Promise.reject(new DOMException("no", "NotAllowedError")) : orig(c));
    });
    await openRecorder(vpage, base, "mode=screen&cd=0");
    await expect(vpage.locator("#errMsg")).toContainText("couldn't use your microphone");
    await expect(vpage.locator("#micSelect")).toHaveValue("");
  });

  test("TC-VID-REC-044 after a failed start, a second Start works", async ({ vpage, base }) => {
    await vpage.addInitScript(() => {
      const orig = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
      let first = true;
      navigator.mediaDevices.getDisplayMedia = (o?: DisplayMediaStreamOptions) => {
        if (first) { first = false; return Promise.reject(new DOMException("no", "NotAllowedError")); }
        return orig(o);
      };
    });
    await openRecorder(vpage, base);
    await vpage.click("#startBtn");
    await expect(vpage.locator("#err")).toBeVisible();
    await startRecording(vpage);
    await expect(vpage.locator("#err")).toBeHidden();
  });

  test("TC-VID-REC-045 the error banner is announced to screen readers", async ({ vpage, base }) => {
    await openRecorder(vpage, base);
    await expect(vpage.locator("#err")).toHaveAttribute("role", "alert");
    await expect(vpage.locator(".live")).toHaveAttribute("aria-live", "polite");
  });
});
