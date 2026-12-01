#!/usr/bin/env node
// Landing-page frames for the v1.2 features, taken from the real extension (dist/) on a made-up
// billing dashboard (ledgerly.html), then placed in the same browser window as the older frames.
// Output: public/landing/<demo>-<n>.webp at 2560 x 1680 (1280 x 840 at 2x), the size of every other frame.
//
// Usage: node build.mjs && node scripts/landing-shots/shoot.mjs [only-this-prefix]

import { chromium } from "@playwright/test";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const EXT = path.join(ROOT, "dist");
const OUT = path.join(ROOT, "public/landing");
const PORT = 8099;
const PAGE = `http://localhost:${PORT}/ledgerly.html`;
const ONLY = process.argv[2] || "";

// Browser-window geometry, in CSS pixels of the 1280 x 840 frame (matches the Figma frames).
const CONTENT = { x: 41, y: 219, w: 1198, h: 580 };

// ─── Static server for the demo page ─────────────────────────────────────────
const server = http.createServer((req, res) => {
  const file = path.join(HERE, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(HERE) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": file.endsWith(".png") ? "image/png" : "text/html; charset=utf-8" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(PORT, r));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dataUrl = (buf, type = "image/png") => `data:${type};base64,${buf.toString("base64")}`;
const LOGO = dataUrl(fs.readFileSync(path.join(ROOT, "public/brand/gofully-symbol.png")));

// ─── Composer: the browser window around a page screenshot ───────────────────
const composer = await chromium.launch();
const canvas = await composer.newPage({ viewport: { width: 1280, height: 840 }, deviceScaleFactor: 2 });

const CURSOR = `<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24"><path d="M5 3l14 8.2-6.3 1.4 3.7 6.9-2.6 1.4-3.7-6.9L5 18.6z" fill="#1c1b1a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

async function compose(name, { shot, popup, cursor, url = "app.ledgerly.example/customers", overlay }) {
  const popupHtml = popup ? `<img class="popup" src="${dataUrl(popup.buf)}">` : "";
  // overlay: a separate small window (the recording Start bar), centred over the browser window.
  const overlayHtml = overlay ? `<img class="overlay" style="width:${overlay.w}px" src="${dataUrl(overlay.buf)}">` : "";
  // cursor: page coordinates; with a popup, the cursor sits on the popup's hovered tile instead.
  const at = popup ? popup.at : cursor ? { x: CONTENT.x + cursor.x, y: CONTENT.y + cursor.y } : null;
  const cursorHtml = at ? `<div class="cursor" style="left:${at.x - 4}px;top:${at.y - 3}px">${CURSOR}</div>` : "";
  await canvas.setContent(`<!doctype html><html><head><style>
    * { box-sizing: border-box; }
    html, body { margin: 0; width: 1280px; height: 840px; background: #faf8f6; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; overflow: hidden; }
    .win { position: absolute; left: 40px; top: 40px; width: 1200px; height: 760px; border: 1px solid #d9d5d0; border-radius: 24px; overflow: hidden; background: #fff;
      box-shadow: 0 30px 60px -20px rgba(28,27,26,.16), 0 2px 6px rgba(28,27,26,.05); }
    .tabs { position: absolute; inset: 0 0 auto 0; height: 82px; background: #f1efed; }
    .dot { position: absolute; top: 39px; width: 19px; height: 19px; border-radius: 50%; }
    .tab { position: absolute; left: 146px; top: 18px; width: 440px; height: 64px; background: #fff; border-radius: 16px 16px 0 0; display: flex; align-items: center; gap: 16px; padding: 0 24px; font-size: 22px; color: #1c1b1a; }
    .fav { width: 26px; height: 26px; border-radius: 50%; background: #1d6a95; flex: none; }
    .tab .x { margin-left: auto; color: #6f6a64; font-size: 26px; font-weight: 300; }
    .bar { position: absolute; left: 0; right: 0; top: 82px; height: 97px; background: #fff; border-bottom: 1px solid #e5e2de; display: flex; align-items: center; gap: 22px; padding: 0 30px; }
    .nav { width: 28px; height: 28px; color: #6f6a64; font-size: 30px; line-height: 28px; text-align: center; }
    .url { flex: 1; height: 64px; border-radius: 32px; background: #f1efed; display: flex; align-items: center; gap: 16px; padding: 0 26px; font-size: 26px; color: #5f5a54; }
    .lock { width: 18px; height: 22px; border: 2px solid #6f6a64; border-radius: 4px; position: relative; top: 3px; }
    .lock::before { content: ""; position: absolute; left: 2px; top: -10px; width: 10px; height: 10px; border: 2px solid #6f6a64; border-bottom: 0; border-radius: 6px 6px 0 0; }
    .ext { width: 36px; height: 36px; }
    .layers { width: 30px; height: 30px; border: 2px solid #6f6a64; border-radius: 6px; transform: rotate(45deg) scale(.8); }
    .shot { position: absolute; left: ${CONTENT.x - 40}px; top: ${CONTENT.y - 40}px; width: ${CONTENT.w}px; height: ${CONTENT.h}px; display: block; }
    .popup { position: absolute; right: 52px; top: 192px; width: 304px; border-radius: 14px; border: 1px solid #ddd9d4;
      box-shadow: 0 24px 48px -12px rgba(28,27,26,.28), 0 2px 8px rgba(28,27,26,.08); }
    .cursor { position: absolute; width: 26px; height: 26px; filter: drop-shadow(0 1px 1px rgba(0,0,0,.25)); }
    .overlay { position: absolute; left: 50%; top: 52%; transform: translate(-50%, -50%); border-radius: 14px; border: 1px solid #ddd9d4;
      box-shadow: 0 30px 60px -14px rgba(28,27,26,.35), 0 2px 8px rgba(28,27,26,.08); }
  </style></head><body>
    <div class="win">
      <div class="tabs">
        <span class="dot" style="left:30px;background:#d1453b"></span><span class="dot" style="left:62px;background:#c58a2a"></span><span class="dot" style="left:94px;background:#3b9a5b"></span>
        <div class="tab"><span class="fav"></span>${url.split("/")[0]}<span class="x">×</span></div>
      </div>
      <div class="bar">
        <span class="nav">‹</span><span class="nav">›</span><span class="nav" style="font-size:26px">↻</span>
        <div class="url"><span class="lock"></span>${url}</div>
        <span class="layers"></span>
        <img class="ext" src="${LOGO}">
      </div>
      <img class="shot" src="${dataUrl(shot)}">
    </div>
    ${popupHtml}
    ${overlayHtml}
    ${cursorHtml}
  </body></html>`);
  await canvas.evaluate(() => Promise.all(Array.from(document.images).map((i) => i.decode().catch(() => {}))));
  const png = await canvas.screenshot({ type: "png" });
  const file = path.join(OUT, `${name}.webp`);
  await sharp(png).webp({ quality: 90, effort: 6 }).toFile(file);
  console.log("wrote", path.relative(ROOT, file));
}

// ─── The extension ───────────────────────────────────────────────────────────
const ctx = await chromium.launchPersistentContext("", {
  headless: false,
  // Test camera and microphone, so the recorder frames show a working setup rather than a device error.
  args: ["--headless=new", `--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, "--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"],
  viewport: { width: CONTENT.w, height: CONTENT.h },
  deviceScaleFactor: 2,
});
let [sw] = ctx.serviceWorkers();
if (!sw) sw = await ctx.waitForEvent("serviceworker");
const extId = sw.url().split("/")[2];
await sleep(800);
for (const p of ctx.pages()) if (p.url().includes("welcome.html")) await p.close();

const helper = await ctx.newPage();
await helper.goto(`chrome-extension://${extId}/popup.html`);

async function freshPage() {
  for (const p of ctx.pages()) if (p !== helper) await p.close();
  const page = await ctx.newPage();
  await page.goto(PAGE);
  await page.waitForLoadState("networkidle");
  await page.bringToFront();
  await page.mouse.move(-10, -10);
  return page;
}

async function startMode(mode) {
  await helper.evaluate(async ({ url, mode }) => {
    const [tab] = await chrome.tabs.query({ url });
    await chrome.runtime.sendMessage({ type: "INIT_INTERACTIVE_MODE", payload: { mode, tabId: tab.id } });
  }, { url: PAGE, mode });
}

/** The real popup, as it looks over a web page, with one tile hovered. */
async function popupShot({ hover, delay = "0" }) {
  const pop = await ctx.newPage();
  await pop.setViewportSize({ width: 380, height: 620 });
  await pop.goto(`chrome-extension://${extId}/popup.html`);
  await pop.evaluate(async (delay) => {
    // Opened as a tab it sees itself as an extension page; show it the way it looks over a website.
    document.getElementById("unsupportedPanel")?.classList.remove("active");
    document.querySelectorAll(".mode-btn").forEach((b) => { b.disabled = false; b.removeAttribute("title"); });
    const sel = document.getElementById("delaySelect");
    if (sel) sel.value = delay;
  }, delay);
  await sleep(300);
  // The popup loads the saved delay on open; set the one this frame shows after that.
  await pop.evaluate((delay) => { const sel = document.getElementById("delaySelect"); if (sel) sel.value = delay; }, delay);
  const tile = pop.locator(hover);
  await tile.scrollIntoViewIfNeeded();
  await tile.hover();
  await sleep(250);
  const box = await tile.boundingBox();
  const buf = await pop.screenshot({ type: "png" });
  await pop.close();
  // Where the hovered tile lands in the frame: the popup is drawn 304 px wide, right-aligned under the toolbar icon.
  const k = 304 / 380;
  const at = { x: 1280 - 52 - 304 + (box.x + box.width * 0.62) * k, y: 192 + (box.y + box.height * 0.55) * k };
  return { buf, at };
}

const shoot = (page) => page.screenshot({ type: "png" });
const want = (name) => !ONLY || name.startsWith(ONLY);

// ─── Redact page ─────────────────────────────────────────────────────────────
if (want("redact-page")) {
  let page = await freshPage();
  await compose("redact-page-1", { shot: await shoot(page), popup: await popupShot({ hover: '.mode-btn[data-mode="redact-page"]' }) });
  page = await freshPage();
  await startMode("redact-page");
  await page.bringToFront();
  await page.waitForSelector("#gofully-live-redact");
  await sleep(500);
  await compose("redact-page-2", { shot: await shoot(page) });
  // Hide the customer's name and company by clicking them; hover shows the next target.
  await page.click("#name");
  await page.click("#company");
  const box = await page.locator(".crumb").boundingBox();
  await page.mouse.move(box.x + 60, box.y + 8);
  await sleep(300);
  await compose("redact-page-3", { shot: await shoot(page), cursor: { x: box.x + 60, y: box.y + 8 } });
  await page.locator("#gofully-live-redact button[data-act='cap-visible']").click();
  await page.waitForSelector("#gofully-result-card-host");
  await page.mouse.move(-10, -10);
  await sleep(900);
  await compose("redact-page-4", { shot: await shoot(page) });
  await page.locator("#gofully-live-redact button[data-act='done']").click();
}

// ─── Measure ─────────────────────────────────────────────────────────────────
if (want("measure")) {
  let page = await freshPage();
  await compose("measure-1", { shot: await shoot(page), popup: await popupShot({ hover: '.mode-btn[data-mode="measure-page"]' }) });
  page = await freshPage();
  await startMode("measure-page");
  await page.bringToFront();
  await page.waitForSelector("#gofully-measure");
  const pay = await page.locator("#payment").boundingBox();
  const p2 = { x: pay.x + pay.width - 60, y: pay.y + 40 };
  await page.mouse.move(p2.x, p2.y);
  await sleep(300);
  await compose("measure-2", { shot: await shoot(page), cursor: p2 });
  const contact = await page.locator("#contact").boundingBox();
  await page.mouse.move(contact.x + contact.width - 40, contact.y + 40);
  await page.mouse.down(); await page.mouse.up();
  await page.mouse.move(p2.x, p2.y);
  await sleep(300);
  await compose("measure-3", { shot: await shoot(page), cursor: p2 });
  await page.keyboard.press("Escape");
  const chart = await page.locator("#chart").boundingBox();
  const a = { x: chart.x + 24, y: chart.y + chart.height - 30 }, b = { x: chart.x + chart.width - 90, y: chart.y + 70 };
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 10 });
  await sleep(300);
  await compose("measure-4", { shot: await shoot(page), cursor: b });
  await page.mouse.up();
  await page.keyboard.press("Escape");
}

// ─── Delay ───────────────────────────────────────────────────────────────────
if (want("delay")) {
  let page = await freshPage();
  await compose("delay-1", { shot: await shoot(page), popup: await popupShot({ hover: '.mode-btn[data-mode="visible-area"]', delay: "5" }) });
  page = await freshPage();
  await helper.evaluate(async (url) => {
    const [tab] = await chrome.tabs.query({ url });
    await chrome.runtime.sendMessage({ type: "START_DELAYED_CAPTURE", payload: { mode: "visible-area", tabId: tab.id, seconds: 5 } });
  }, PAGE);
  await page.bringToFront();
  await page.waitForSelector("#gofully-countdown");
  const exp = await page.locator("#export button").boundingBox();
  const c = { x: exp.x + exp.width / 2, y: exp.y + exp.height / 2 };
  await sleep(250);
  await compose("delay-2", { shot: await shoot(page), cursor: { x: 640, y: 300 } });
  await page.mouse.move(c.x, c.y, { steps: 8 });
  await sleep(1600);
  await compose("delay-3", { shot: await shoot(page), cursor: c });
  await page.waitForSelector("#gofully-result-card-host", { timeout: 10000 });
  await sleep(900);
  await compose("delay-4", { shot: await shoot(page), cursor: c });
}

// ─── Capture stack with QR codes ─────────────────────────────────────────────
if (want("stack")) {
  const page = await freshPage();
  await page.keyboard.press("Control+Shift+V");
  await page.waitForSelector("#gofully-result-card-host");
  await sleep(1600);
  await page.keyboard.press("Control+Shift+V");
  await sleep(3000); // the QR code is read on the device and listed on the card
  await page.mouse.move(-10, -10);
  await compose("stack-1", { shot: await shoot(page) });
}

// ─── Screen recording and the Video Studio (1.3) ─────────────────────────────
if (want("record")) {
  // 1. The popup's Video tab over the page.
  const page = await freshPage();
  // A key-shaped string reads like a leaked secret in a promo image; show a plainly fake one.
  await page.evaluate(() => { for (const b of document.querySelectorAll(".row b")) if (b.textContent.startsWith("sk_")) b.textContent = "demo_key_8aT9fQ2"; });
  const pageShot = await shoot(page);
  {
    const pop = await ctx.newPage();
    await pop.setViewportSize({ width: 380, height: 620 });
    await pop.goto(`chrome-extension://${extId}/popup.html`);
    await pop.evaluate(() => document.getElementById("unsupportedPanel")?.classList.remove("active"));
    await pop.click("#kindVideo");
    await sleep(300);
    const tile = pop.locator('.rec-btn[data-rec="screen"]');
    await tile.hover();
    await sleep(250);
    const box = await tile.boundingBox();
    const h = await pop.evaluate(() => Math.ceil(document.body.scrollHeight));
    await pop.setViewportSize({ width: 380, height: Math.min(620, h) });
    const buf = await pop.screenshot({ type: "png" });
    await pop.click("#kindImage").catch(() => {});
    await pop.close();
    const k = 304 / 380;
    await compose("record-1", { shot: pageShot, popup: { buf, at: { x: 1280 - 52 - 304 + (box.x + box.width * 0.6) * k, y: 192 + (box.y + box.height * 0.55) * k } } });
  }

  // 2. The Start bar, centred over the page.
  {
    const bar = await ctx.newPage();
    await bar.setViewportSize({ width: 380, height: 640 });
    await bar.goto(`chrome-extension://${extId}/recorder.html?mode=screen&bar=1`);
    await sleep(1200);
    await bar.evaluate(() => { for (const o of document.querySelectorAll("#micSelect option")) if (/fake|default/i.test(o.textContent)) o.textContent = "Built-in microphone"; });
    const panel = await bar.locator(".panel").boundingBox();
    const buf = await bar.screenshot({ type: "png", clip: { x: 0, y: 0, width: 380, height: Math.ceil(panel.y + panel.height + 12) } });
    await bar.close();
    await compose("record-2", { shot: pageShot, overlay: { buf, w: 330 } });
  }

  // A recording of the demo page with a pointer drifting to Export and a click, stored like the recorder does.
  const id = await helper.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const W = 1198, H = 580, seconds = 7;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    const at = (t) => { const k = Math.min(1, t / 2.8), e = k * k * (3 - 2 * k); return { x: 0.3 + (0.86 - 0.3) * e, y: 0.7 + (0.2 - 0.7) * e }; };
    const t0 = performance.now();
    const paint = () => {
      const t = (performance.now() - t0) / 1000;
      g.drawImage(img, 0, 0, W, H);
      const p = at(t);
      g.save(); g.translate(p.x * W, p.y * H);
      g.fillStyle = "#111"; g.strokeStyle = "#fff"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 20); g.lineTo(5, 15); g.lineTo(10, 24); g.lineTo(13, 22); g.lineTo(9, 14); g.lineTo(16, 14); g.closePath(); g.fill(); g.stroke();
      g.restore();
    };
    paint();
    const timer = setInterval(paint, 33);
    const ac = new AudioContext(); const o = ac.createOscillator(); const lfo = ac.createOscillator(); const gn = ac.createGain();
    lfo.frequency.value = 1.7; lfo.connect(gn.gain); o.connect(gn); const dst = ac.createMediaStreamDestination(); gn.connect(dst); o.start(); lfo.start();
    const stream = c.captureStream(30); stream.addTrack(dst.stream.getAudioTracks()[0]);
    const mr = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9,opus" });
    const parts = [];
    mr.ondataavailable = (e) => e.data.size && parts.push(e.data);
    const done = new Promise((r) => { mr.onstop = r; });
    mr.start(500);
    await new Promise((r) => setTimeout(r, seconds * 1000));
    mr.stop(); await done; clearInterval(timer); void ac.close();
    const moves = [];
    for (let t = 0; t <= seconds; t += 0.05) { const p = at(t); moves.push([+t.toFixed(2), +p.x.toFixed(4), +p.y.toFixed(4)]); }
    const rec = { id: `rec-landing-${Date.now()}`, createdAt: Date.now(), duration: seconds, width: W, height: H, mode: "screen", title: "Sending an invoice",
      screen: new Blob(parts, { type: "video/webm" }), camera: null, hasAudio: true,
      events: { clicks: [{ t: 3.0, x: 0.86, y: 0.2 }], moves, keys: [{ t: 4.0, label: "⌘K" }] } };
    await new Promise((resolve, reject) => {
      const req = indexedDB.open("gofully-video", 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("recordings")) req.result.createObjectStore("recordings", { keyPath: "id" }); };
      req.onsuccess = () => { const tx = req.result.transaction("recordings", "readwrite"); tx.objectStore("recordings").put(rec); tx.oncomplete = () => { req.result.close(); resolve(); }; tx.onerror = () => reject(tx.error); };
    });
    localStorage.setItem("gfStudioTourDone", "1");
    localStorage.removeItem("gfExportAskName");
    return rec.id;
  }, dataUrl(pageShot));

  // 3. The Studio mid-edit: auto zoom on the click, a text callout, the ripple.
  const studio = await ctx.newPage();
  await studio.setViewportSize({ width: 1497, height: 725 });
  await studio.goto(`chrome-extension://${extId}/studio.html?id=${id}`);
  await studio.locator("#audLane .aud .wave").waitFor({ timeout: 15000 });
  await sleep(800);
  await studio.click("#autoZoomBtn");
  await studio.click('#bgGrid button[data-v="aurora"]');
  await studio.locator("#preview").hover();
  for (let i = 0; i < 22; i++) await studio.keyboard.press("ArrowRight");
  await studio.keyboard.press("t");
  await studio.locator("#ovText").fill("Click Export to send it");
  await studio.click('#ovStyleSeg button[data-v="dark"]');
  await studio.locator("#ovText").blur();
  await studio.locator("#preview").hover();
  for (let i = 0; i < 9; i++) await studio.keyboard.press("ArrowRight"); // 3.1 s: zoom, ripple and text together
  await studio.keyboard.press("Escape");
  await studio.mouse.move(5, 300);
  await sleep(700);
  await compose("record-3", { shot: await studio.screenshot({ type: "png" }), url: "GoFully Video Studio" });

  // 3b. The same moment with the Clicks and keys controls in view.
  await studio.evaluate(() => document.getElementById("curSec")?.scrollIntoView({ block: "center" }));
  await sleep(400);
  await compose("record-5", { shot: await studio.screenshot({ type: "png" }), url: "GoFully Video Studio" });

  // 4. The export dialog.
  await studio.click("#exportBtn");
  await studio.locator("#exportDialog:not(.hidden)").waitFor();
  await studio.locator("#xName").fill("Sending an invoice");
  await sleep(400);
  await compose("record-4", { shot: await studio.screenshot({ type: "png" }), url: "GoFully Video Studio" });
  await studio.close();
}

await ctx.close();
await composer.close();
server.close();
