import { test, resetVideoState, openStudio, seekBy } from "../fixtures/video";
import type { Page } from "@playwright/test";
import fs from "fs";
import { domToLayers, cropImages } from "../fixtures/dom-to-layers";
const OUT = "docs/design/video";
const LAYERS = `${OUT}/layers`;

/** Save the reference capture, the editable layer tree, and crops of the picture regions. */
async function snap(page: Page, name: string): Promise<void> {
  await page.screenshot({ path: `${OUT}/${name}.png` });
  fs.mkdirSync(LAYERS, { recursive: true });
  const { root, images } = await domToLayers(page);
  await cropImages(page, images, LAYERS, name);
  fs.writeFileSync(`${LAYERS}/${name}.json`, JSON.stringify(root));
}
test.setTimeout(240000);
// Regenerates docs/design/video/*.png (used in Figma and the build book). Opt-in: it loads the live site.
//   DESIGN_SHOTS=1 npx playwright test tests/e2e/zz-design-shots.spec.ts
test.skip(!process.env.DESIGN_SHOTS, "Set DESIGN_SHOTS=1 to regenerate the design captures");

async function dpr2(page: Page, w: number, h: number) {
  await page.setViewportSize({ width: w, height: h });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: false });
}

/** A recording whose screen is a real web page and whose camera is a drawn presenter. */
async function seedDemo(page: Page, siteJpeg: string, opts: { seconds: number; mode: string; title: string }) {
  return page.evaluate(async ({ siteJpeg, o }) => {
    const img = new Image(); img.src = siteJpeg; await img.decode();
    const W = 1440, H = 900;
    const sc = document.createElement("canvas"); sc.width = W; sc.height = H; const sg = sc.getContext("2d")!;
    const cc = document.createElement("canvas"); cc.width = 640; cc.height = 480; const cg = cc.getContext("2d")!;
    const t0 = performance.now();
    const paint = () => {
      const t = (performance.now() - t0) / 1000;
      sg.drawImage(img, 0, -Math.min(300, t * 40), W, W * img.height / img.width);
      // cursor
      const cx = 500 + Math.sin(t) * 180, cy = 420 + Math.cos(t * 0.8) * 90;
      sg.fillStyle = "#111"; sg.beginPath(); sg.moveTo(cx, cy); sg.lineTo(cx, cy + 26); sg.lineTo(cx + 7, cy + 19); sg.lineTo(cx + 18, cy + 18); sg.closePath(); sg.fill();
      sg.strokeStyle = "#fff"; sg.lineWidth = 2; sg.stroke();
      // presenter
      const g = cg.createLinearGradient(0, 0, 640, 480); g.addColorStop(0, "#e9edf3"); g.addColorStop(1, "#cfd8e3");
      cg.fillStyle = g; cg.fillRect(0, 0, 640, 480);
      cg.fillStyle = "#3b4a5c"; cg.beginPath(); cg.ellipse(320, 520, 200, 170, 0, 0, Math.PI * 2); cg.fill();
      cg.fillStyle = "#e0b394"; cg.beginPath(); cg.ellipse(320 + Math.sin(t * 2) * 4, 220, 78, 92, 0, 0, Math.PI * 2); cg.fill();
      cg.fillStyle = "#2b2b2b"; cg.beginPath(); cg.ellipse(320, 160, 82, 46, 0, Math.PI, 0); cg.fill();
    };
    paint(); const timer = setInterval(paint, 33);
    const ac = new AudioContext(); const osc = ac.createOscillator(); const dest = ac.createMediaStreamDestination(); osc.connect(dest); osc.start();
    const rec = (s: MediaStream) => new Promise<Blob>((res) => { const mr = new MediaRecorder(s, { mimeType: "video/webm;codecs=vp8,opus" }); const p: Blob[] = []; mr.ondataavailable = (e) => e.data.size && p.push(e.data); mr.onstop = () => res(new Blob(p, { type: "video/webm" })); mr.start(500); setTimeout(() => mr.stop(), o.seconds * 1000); });
    const ss = sc.captureStream(30); ss.addTrack(dest.stream.getAudioTracks()[0]);
    const cs = cc.captureStream(30);
    const [screen, camera] = await Promise.all([rec(ss), o.mode === "screen-camera" ? rec(cs) : Promise.resolve(null)]);
    clearInterval(timer); void ac.close();
    const id = `rec-demo-${Date.now()}`;
    await new Promise<void>((r) => { const q = indexedDB.open("gofully-video", 1); q.onsuccess = () => { const tx = q.result.transaction("recordings", "readwrite"); tx.objectStore("recordings").put({ id, createdAt: Date.now(), duration: o.seconds, width: W, height: H, mode: o.mode, title: o.title, screen, camera, hasAudio: true }); tx.oncomplete = () => { q.result.close(); r(); }; }; });
    return id;
  }, { siteJpeg, o: opts });
}

test("design shots", async ({ vpage, base }) => {
  const p = vpage;
  // Footage source: the live GoFully site.
  const site = await p.context().newPage();
  await site.setViewportSize({ width: 1440, height: 1200 });
  await site.goto("https://gofully-extension.vercel.app", { waitUntil: "networkidle" }).catch(() => {});
  const siteJpeg = "data:image/jpeg;base64," + (await site.screenshot({ type: "jpeg", quality: 85 })).toString("base64");
  await site.close();

  // Popup
  await dpr2(p, 380, 600);
  await p.goto(`${base}/popup.html`); await p.waitForTimeout(500);
  await snap(p, "01-popup-image");
  await p.click("#kindVideo"); await p.waitForTimeout(200);
  await snap(p, "02-popup-video");

  // Recorder: a drawn presenter and ordinary device names instead of Chrome's test pattern.
  await p.addInitScript(() => {
    const md = navigator.mediaDevices;
    const gum = md.getUserMedia.bind(md), enumd = md.enumerateDevices.bind(md);
    md.enumerateDevices = async () => (await enumd()).map((d) => ({ ...d.toJSON(), deviceId: d.deviceId, kind: d.kind, groupId: d.groupId,
      label: d.kind === "videoinput" ? "FaceTime HD Camera" : d.kind === "audioinput" ? "MacBook Pro Microphone" : d.label, toJSON() { return this; } } as MediaDeviceInfo));
    md.getUserMedia = async (c?: MediaStreamConstraints) => {
      if (!c?.video) return gum(c);
      const cc = document.createElement("canvas"); cc.width = 1280; cc.height = 720; const cg = cc.getContext("2d")!;
      const t0 = performance.now();
      setInterval(() => {
        const t = (performance.now() - t0) / 1000;
        const g = cg.createLinearGradient(0, 0, 1280, 720); g.addColorStop(0, "#e9edf3"); g.addColorStop(1, "#cfd8e3");
        cg.fillStyle = g; cg.fillRect(0, 0, 1280, 720);
        cg.fillStyle = "#3b4a5c"; cg.beginPath(); cg.ellipse(640, 820, 330, 280, 0, 0, Math.PI * 2); cg.fill();
        cg.fillStyle = "#e0b394"; cg.beginPath(); cg.ellipse(640 + Math.sin(t * 2) * 6, 330, 120, 140, 0, 0, Math.PI * 2); cg.fill();
        cg.fillStyle = "#2b2b2b"; cg.beginPath(); cg.ellipse(640, 240, 126, 70, 0, Math.PI, 0); cg.fill();
      }, 33);
      return cc.captureStream(30);
    };
  });
  await dpr2(p, 1280, 860);
  await p.goto(`${base}/recorder.html?mode=screen&cd=3`); await p.waitForTimeout(1200);
  await snap(p, "03-recorder-screen");
  await p.click('.mode[data-mode="screen-camera"]'); await p.waitForTimeout(1200);
  await snap(p, "04-recorder-screen-camera");
  await p.click("#startBtn"); await p.waitForTimeout(400);
  await snap(p, "05-recorder-countdown");
  await p.waitForFunction(() => document.body.classList.contains("recording"), null, { timeout: 10000 });
  await p.waitForTimeout(1300);
  await snap(p, "06-recorder-live");
  await p.click("#pauseBtn"); await p.waitForTimeout(200);
  await snap(p, "07-recorder-paused");
  p.once("dialog", (d) => d.accept()); await p.click("#discardBtn"); await p.waitForTimeout(800);
  await p.evaluate(() => { const e = document.getElementById("err")!; e.classList.add("on"); document.getElementById("errMsg")!.textContent = "Recording didn't start: nothing was chosen to share."; });
  await snap(p, "08-recorder-error");

  // Studio
  await dpr2(p, 1440, 900);
  await p.goto(`${base}/studio.html`); await resetVideoState(p);
  await snap(p, "20-library-empty");
  const screenOnly = await seedDemo(p, siteJpeg, { seconds: 4, mode: "screen", title: "Recording · Bug report" });
  const id = await seedDemo(p, siteJpeg, { seconds: 8, mode: "screen-camera", title: "Recording · Product demo" });
  await openStudio(p, base, id); await p.waitForTimeout(2500);
  await seekBy(p, 1.5);
  await snap(p, "10-studio-bubble");
  await p.click('#layoutGrid button[data-v="split"]'); await p.mouse.move(5, 300);
  await snap(p, "11-studio-split");
  await p.click('#layoutGrid button[data-v="circle"]'); await p.click('#bgGrid .sw[data-v="sunset"]'); await p.mouse.move(5, 300);
  await snap(p, "12-studio-circle-sunset");
  await p.click('#layoutGrid button[data-v="bubble"]'); await p.click('#bgGrid .sw[data-v="blue-skies"]');
  await p.click('#canvasSeg button[data-v="9:16"]'); await p.mouse.move(5, 300);
  await snap(p, "13-studio-vertical");
  await p.click('#canvasSeg button[data-v="original"]');
  await p.keyboard.press("Home"); await seekBy(p, 2); await p.keyboard.press("z");
  const pad = (await p.locator("#zoomPad").boundingBox())!; await p.mouse.click(pad.x + pad.width * 0.3, pad.y + pad.height * 0.35);
  await p.locator("#zoomScale").fill("2"); await p.keyboard.press("Escape"); await p.locator("#zoomLane .zoom").click();
  await seekBy(p, 0.6); await p.mouse.move(5, 300); await p.waitForTimeout(900);
  await snap(p, "14-studio-zoom-page");
  await p.keyboard.press("Escape"); await p.keyboard.press("Home"); await seekBy(p, 5); await p.keyboard.press("s");
  await p.click('#speedSeg button[data-v="2"]');
  await snap(p, "15-studio-clip-page");
  const lane = (await p.locator("#clipLane").boundingBox())!;
  await p.mouse.click(lane.x + lane.width * 0.3, lane.y + 20, { button: "right" }); await p.waitForTimeout(150);
  await snap(p, "16-studio-context-menu");
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
  await p.click("#tzIn"); await p.click("#tzIn");
  await p.click("#exOptBtn"); await p.waitForTimeout(150);
  await snap(p, "17-studio-export-settings");
  await p.click('#qSeg button[data-v="720"]'); await p.click('#fpsSeg button[data-v="30"]'); await p.keyboard.press("Escape");
  const dl = p.waitForEvent("download", { timeout: 120000 });
  await p.click("#exportBtn"); await p.waitForTimeout(1600); await p.mouse.move(5, 300);
  await snap(p, "18-studio-exporting");
  await dl; await p.waitForTimeout(300);
  await snap(p, "19-studio-exported");
  await p.keyboard.press("ControlOrMeta+i"); await p.waitForTimeout(400);
  await snap(p, "21-studio-inspector-hidden");
  await p.keyboard.press("ControlOrMeta+i");
  await openStudio(p, base, screenOnly); await p.waitForTimeout(2000);
  await snap(p, "22-studio-no-camera");
  await p.goto(`${base}/studio.html`); await p.waitForTimeout(2000);
  await snap(p, "23-library");
  await p.getByRole("button", { name: "Delete recording" }).first().click(); await p.waitForTimeout(150);
  await snap(p, "24-library-delete");
});
