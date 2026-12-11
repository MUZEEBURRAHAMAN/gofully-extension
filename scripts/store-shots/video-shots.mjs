#!/usr/bin/env node
// Store screenshots for screen recording (1280 x 800, plus @2x), in the same frame as the
// screenshot shots: navy panel with the promise on the left, the real extension on the right.
//
//   06-record.png  the recorder: screen, screen + camera or camera, mic cleanup
//   07-studio.png  the Video Studio editing a recording of the demo page (zoom, text, click ripple)
//
// The recording is made in the page from a capture of the made-up Ledgerly dashboard, with a
// moving pointer and a click, so no real screen is recorded.
//
// Usage: node build.mjs && node scripts/store-shots/video-shots.mjs

import { chromium } from "@playwright/test";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const EXT = process.env.GF_EXT ? path.resolve(process.env.GF_EXT) : path.join(ROOT, "dist");
const PAGES = path.join(ROOT, "scripts/landing-shots");
const OUT = path.join(ROOT, "store-listing/screenshots");
const PORT = 8099;

const server = http.createServer((req, res) => {
  const file = path.join(PAGES, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(PAGES) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": file.endsWith(".png") ? "image/png" : "text/html; charset=utf-8" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(PORT, r));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dataUrl = (buf, type = "image/png") => `data:${type};base64,${buf.toString("base64")}`;
const font = (f) => dataUrl(fs.readFileSync(path.join(EXT, "ds/fonts", f)), "font/woff2");
const TOKENS = fs.readFileSync(path.join(EXT, "ds/tokens.css"), "utf8").replace(/@font-face[^}]*}/g, "");
const LOGO = dataUrl(fs.readFileSync(path.join(ROOT, "public/brand/gofully-symbol.png")));

const ctx = await chromium.launchPersistentContext("", {
  headless: false,
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  args: ["--headless=new", `--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, "--no-sandbox",
    "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});
let [sw] = ctx.serviceWorkers();
if (!sw) sw = await ctx.waitForEvent("serviceworker");
const base = `chrome-extension://${sw.url().split("/")[2]}`;
await sleep(800);
for (const p of ctx.pages()) if (p.url().includes("welcome.html")) await p.close();

// ── The footage: the demo page, captured once ────────────────────────────────
const demo = await ctx.newPage();
await demo.setViewportSize({ width: 1280, height: 800 });
await demo.goto(`http://localhost:${PORT}/ledgerly.html`);
await demo.waitForLoadState("networkidle");
await demo.evaluate(() => { for (const b of document.querySelectorAll(".row b")) if (b.textContent.startsWith("sk_")) b.textContent = "demo_key_8aT9fQ2"; });
const pageImg = await demo.screenshot({ type: "png" });
await demo.close();

// ── Record it in the extension, like the recorder would, with a pointer and a click ──
const studio = await ctx.newPage();
await studio.goto(`${base}/studio.html`);
const id = await studio.evaluate(async (src) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const W = 1280, H = 800, seconds = 7;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  // Pointer path: drifts towards the Export button, clicks at 3 s, then rests.
  const path = (t) => {
    const k = Math.min(1, t / 2.8), e = k * k * (3 - 2 * k);
    return { x: 0.32 + (0.83 - 0.32) * e, y: 0.62 + (0.16 - 0.62) * e };
  };
  const t0 = performance.now();
  const paint = () => {
    const t = (performance.now() - t0) / 1000;
    g.drawImage(img, 0, 0, W, H);
    const p = path(t);
    g.save();
    g.translate(p.x * W, p.y * H);
    g.fillStyle = "#111"; g.strokeStyle = "#fff"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 22); g.lineTo(6, 16); g.lineTo(11, 26); g.lineTo(15, 24); g.lineTo(10, 15); g.lineTo(18, 15); g.closePath();
    g.fill(); g.stroke();
    g.restore();
  };
  paint();
  const timer = setInterval(paint, 33);
  // A soft pulsing tone, so the Studio shows the sound lane with a real waveform.
  const ac = new AudioContext(); const osc = ac.createOscillator(); const lfo = ac.createOscillator(); const gain = ac.createGain();
  osc.frequency.value = 220; lfo.frequency.value = 1.6; lfo.connect(gain.gain); osc.connect(gain);
  const dst = ac.createMediaStreamDestination(); gain.connect(dst); osc.start(); lfo.start();
  const stream = c.captureStream(30); stream.addTrack(dst.stream.getAudioTracks()[0]);
  const mr = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9,opus" });
  const parts = [];
  mr.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const done = new Promise((r) => { mr.onstop = r; });
  mr.start(500);
  await new Promise((r) => setTimeout(r, seconds * 1000));
  mr.stop();
  await done;
  clearInterval(timer);
  const moves = [];
  for (let t = 0; t <= seconds; t += 0.05) { const p = path(t); moves.push([+t.toFixed(2), +p.x.toFixed(4), +p.y.toFixed(4)]); }
  const rec = {
    id: `rec-${Date.now()}`, createdAt: Date.now(), duration: seconds, width: W, height: H, mode: "screen",
    title: "Sending an invoice", screen: new Blob(parts, { type: "video/webm" }), camera: null, hasAudio: true,
    events: { clicks: [{ t: 3.0, x: 0.83, y: 0.16 }], moves, keys: [{ t: 4.2, label: "⌘K" }] },
  };
  await new Promise((resolve, reject) => {
    const req = indexedDB.open("gofully-video", 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("recordings")) req.result.createObjectStore("recordings", { keyPath: "id" }); };
    req.onsuccess = () => {
      const tx = req.result.transaction("recordings", "readwrite");
      tx.objectStore("recordings").put(rec);
      tx.oncomplete = () => { req.result.close(); resolve(); };
      tx.onerror = () => reject(tx.error);
    };
  });
  localStorage.setItem("gfStudioTourDone", "1"); // the first-visit tour would cover the Studio
  return rec.id;
}, dataUrl(pageImg));

// ── The Studio, mid-edit ─────────────────────────────────────────────────────
await studio.setViewportSize({ width: 1440, height: 900 });
await studio.goto(`${base}/studio.html?id=${id}`);
await studio.locator("#studio:not(.hidden)").waitFor();
await studio.locator("#clipLane .clip").first().waitFor();
await sleep(1500);
await studio.click("#autoZoomBtn"); // one zoom on the click
await studio.click('#bgGrid button[data-v="aurora"]');
await studio.evaluate(() => (document.activeElement)?.blur());
// A text callout from 2.4 s, then play to just after the click.
await studio.locator("#preview").hover();
for (let i = 0; i < 24; i++) await studio.keyboard.press("ArrowRight");
await studio.keyboard.press("t");
await studio.locator("#ovText").fill("Click Export to send the invoice");
await studio.click('#ovStyleSeg button[data-v="dark"]');
await studio.locator("#ovText").blur();
await studio.locator("#preview").hover();
for (let i = 0; i < 8; i++) await studio.keyboard.press("ArrowRight"); // 3.2 s: ripple, zoom and text together
await studio.keyboard.press("Escape"); // deselect, so the text has no editing outline
await sleep(800);
await studio.click("#inspBtn"); // hide the inspector so the whole Studio fits the frame
await sleep(500);
const studioShot = await studio.screenshot({ type: "png" });

// ── The recorder ─────────────────────────────────────────────────────────────
const recorder = await ctx.newPage();
await recorder.setViewportSize({ width: 1440, height: 900 });
await recorder.goto(`${base}/recorder.html?mode=screen`);
await sleep(1800);
// Chrome's test devices have test names; show the kind of name a real one has.
await recorder.evaluate(() => {
  for (const o of document.querySelectorAll("#micSelect option")) if (/fake/i.test(o.textContent)) o.textContent = "Built-in microphone";
  for (const o of document.querySelectorAll("#camSelect option")) if (/fake/i.test(o.textContent)) o.textContent = "FaceTime HD camera";
});
const box = await recorder.locator(".panel").boundingBox();
const recorderShot = await recorder.screenshot({ type: "png", clip: { x: box.x - 24, y: box.y - 24, width: box.width + 48, height: box.height + 48 } });

// ── The popup, on its Image tab and its Video tab ────────────────────────────
async function popupShot(kind) {
  const pop = await ctx.newPage();
  await pop.setViewportSize({ width: 380, height: 900 });
  await pop.goto(`${base}/popup.html`);
  await sleep(500);
  await pop.evaluate(() => {
    document.getElementById("unsupportedPanel")?.classList.remove("active");
    document.querySelectorAll(".mode-btn").forEach((b) => { b.disabled = false; b.removeAttribute("title"); });
    document.querySelectorAll(".history, #historySection, .hist").forEach((el) => { el.style.display = "none"; });
    // Show the whole popup instead of scrolling inside its height cap.
    document.body.style.maxHeight = "none";
    const main = document.querySelector("main"); if (main) main.style.overflow = "visible";
  });
  await pop.click(kind === "video" ? "#kindVideo" : "#kindImage");
  await sleep(350);
  const h = await pop.evaluate(() => Math.ceil(document.body.scrollHeight));
  await pop.setViewportSize({ width: 380, height: Math.min(900, h) });
  await pop.mouse.move(5, 5);
  const buf = await pop.screenshot({ type: "png" });
  if (kind === "video") await pop.click("#kindImage"); // leave the popup on its usual tab
  await pop.close();
  return buf;
}
const popImage = await popupShot("image");
const popVideo = await popupShot("video");

// ── Frame ────────────────────────────────────────────────────────────────────
const composer = await chromium.launch();
const canvas = await composer.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });

async function frame(name, { h1, sub, chips, shot, width = 1040, pair }) {
  await canvas.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: "GoFully Inter"; font-weight: 100 900; src: url(${font("inter-latin-wght-normal.woff2")}) format("woff2"); }
    @font-face { font-family: "GoFully Instrument Serif"; font-weight: 400; src: url(${font("instrument-serif-latin-400-normal.woff2")}) format("woff2"); }
    ${TOKENS}
    *, *::before, *::after { box-sizing: border-box; corner-shape: squircle; }
    html, body { margin: 0; width: 1280px; height: 800px; overflow: hidden; background: var(--gf-brand); font-family: var(--gf-font-sans); -webkit-font-smoothing: antialiased; color: #fff; }
    .left { position: absolute; inset: 0 auto 0 0; width: 420px; padding: 64px 0 0 48px; }
    .grid { position: absolute; border: 1px solid rgba(255,255,255,.07); border-radius: 20px; }
    h1 { position: relative; margin: 0; width: 340px; font: 400 56px/60px var(--gf-font-serif); letter-spacing: -.5px; }
    h1 em { color: var(--gf-sky); }
    .sub { position: relative; margin: 24px 0 0; width: 330px; font-size: 17px; line-height: 27px; color: rgba(255,255,255,.8); }
    .chips { position: absolute; left: 48px; bottom: 64px; display: flex; flex-wrap: wrap; gap: 6px; width: 340px; }
    .chips span { height: 32px; padding: 0 12px; border-radius: 9px; background: #fff; color: var(--gf-brand); display: flex; align-items: center; font-size: 12.5px; font-weight: 600; box-shadow: 0 6px 14px rgba(0,0,0,.18); }
    .logo { position: absolute; left: 48px; bottom: 116px; display: none; }
    .right { position: absolute; left: 420px; top: 8px; right: 8px; bottom: 8px; border-radius: 18px; background: var(--gf-bg-canvas); overflow: hidden; }
    .shot { position: absolute; width: ${width}px; ${width < 1040 ? `left: calc(50% - ${width / 2}px); top: 50%; transform: translateY(-50%);` : "left: 24px; top: 40px;"} border-radius: 12px; overflow: hidden; border: 1px solid var(--gf-border); box-shadow: 0 28px 56px -18px rgba(26,26,25,.3); }
    .shot img { width: 100%; display: block; }
    .pair { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 28px; }
    .shot2 { border-radius: 12px; overflow: hidden; border: 1px solid var(--gf-border); box-shadow: 0 28px 56px -18px rgba(26,26,25,.3); background: #fff; }
    .shot2 img { width: 100%; display: block; }
  </style></head><body>
    <div class="left">
      <span class="grid" style="left:-40px;top:420px;width:240px;height:180px"></span>
      <span class="grid" style="left:210px;top:520px;width:260px;height:200px"></span>
      <h1>${h1}</h1><p class="sub">${sub}</p>
    </div>
    <div class="chips">${chips.map((c) => `<span>${c}</span>`).join("")}</div>
    <div class="right">${pair
      ? `<div class="pair">${pair.map(([buf, w]) => `<div class="shot2" style="width:${w}px"><img src="${dataUrl(buf)}"></div>`).join("")}</div>`
      : `<div class="shot"><img src="${dataUrl(shot)}"></div>`}</div>
  </body></html>`);
  await canvas.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  const png = await canvas.screenshot({ type: "png" });
  fs.writeFileSync(path.join(OUT, `${name}@2x.png`), png);
  await sharp(png).resize(1280, 800).flatten({ background: "#014073" }).png().toFile(path.join(OUT, `${name}.png`));
  console.log("wrote", path.relative(ROOT, path.join(OUT, `${name}.png`)));
}

// 00 · GoFully: both halves of the extension, the popup's two tabs side by side.
{
  await canvas.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: "GoFully Inter"; font-weight: 100 900; src: url(${font("inter-latin-wght-normal.woff2")}) format("woff2"); }
    @font-face { font-family: "GoFully Instrument Serif"; font-weight: 400; src: url(${font("instrument-serif-latin-400-normal.woff2")}) format("woff2"); }
    ${TOKENS}
    *, *::before, *::after { box-sizing: border-box; corner-shape: squircle; }
    html, body { margin: 0; width: 1280px; height: 800px; overflow: hidden; background: var(--gf-brand); font-family: var(--gf-font-sans); -webkit-font-smoothing: antialiased; color: #fff; }
    .glow { position: absolute; left: -140px; top: -200px; width: 700px; height: 600px; background: radial-gradient(closest-side, rgba(106,176,255,.26), transparent); }
    .logo { position: absolute; left: 48px; top: 56px; display: flex; align-items: center; gap: 12px; font-size: 22px; font-weight: 600; }
    .logo span { width: 46px; height: 46px; border-radius: 13px; background: #fff; display: grid; place-items: center; box-shadow: 0 8px 20px rgba(0,0,0,.2); }
    .logo img { width: 32px; height: 32px; }
    h1 { position: absolute; left: 48px; top: 140px; width: 400px; margin: 0; font: 400 58px/62px var(--gf-font-serif); letter-spacing: -.5px; }
    h1 em { color: var(--gf-sky); }
    .sub { position: absolute; left: 50px; top: 410px; width: 360px; margin: 0; font-size: 18px; line-height: 28px; color: rgba(255,255,255,.8); }
    .pills { position: absolute; left: 48px; bottom: 60px; width: 380px; display: flex; flex-wrap: wrap; gap: 8px; }
    .pills span { height: 32px; padding: 0 12px; border-radius: 9px; background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.18); display: flex; align-items: center; font-size: 13px; font-weight: 600; }
    .right { position: absolute; left: 470px; top: 8px; right: 8px; bottom: 8px; border-radius: 18px; background: var(--gf-bg-canvas); overflow: hidden; }
    .col { position: absolute; top: 44px; width: 330px; display: flex; flex-direction: column; align-items: center; gap: 14px; }
    .col b { height: 30px; padding: 0 14px; border-radius: 999px; display: inline-flex; align-items: center; gap: 8px; background: var(--gf-accent-tint); color: var(--gf-brand); font-size: 14px; }
    .pop { width: 330px; border-radius: 14px; overflow: hidden; border: 1px solid var(--gf-border); box-shadow: 0 26px 52px -16px rgba(26,26,25,.32); background: #fff; }
    .pop img { width: 100%; display: block; }
  </style></head><body>
    <div class="glow"></div>
    <div class="logo"><span><img src="${LOGO}"></span>GoFully</div>
    <h1>Screenshots and screen recordings <em>that stay on your device.</em></h1>
    <p class="sub">Capture a whole page or record a walkthrough, then edit, redact and share. Free, no account, no watermark.</p>
    <div class="pills"><span>Full page</span><span>Redact</span><span>Measure</span><span>OCR</span><span>Record</span><span>Video Studio</span><span>MP4 export</span></div>
    <div class="right">
      <div class="col" style="left:48px"><b>Screenshots</b><div class="pop"><img src="${dataUrl(popImage)}"></div></div>
      <div class="col" style="left:410px"><b>Screen recording</b><div class="pop"><img src="${dataUrl(popVideo)}"></div></div>
    </div>
  </body></html>`);
  await canvas.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  const png = await canvas.screenshot({ type: "png" });
  fs.writeFileSync(path.join(OUT, "00-gofully@2x.png"), png);
  await sharp(png).resize(1280, 800).flatten({ background: "#014073" }).png().toFile(path.join(OUT, "00-gofully.png"));
  console.log("wrote", path.relative(ROOT, path.join(OUT, "00-gofully.png")));
}

await frame("06-record", {
  h1: "Record your screen, <em>your camera, or both.</em>",
  sub: "Tab, window or whole screen, with your mic cleaned up. Every recording is saved on your device as it goes, so a crash doesn't lose it.",
  chips: ["Screen", "Screen + camera", "Camera", "Noise suppression", "Crash-safe"],
  pair: [[popVideo, 300], [recorderShot, 440]],
});
await frame("07-studio", {
  h1: "Edit it into a <em>demo worth sharing.</em>",
  sub: "Zooms that follow your clicks, text and blur, camera layouts, cuts and speed. Export MP4 several times faster than real time.",
  chips: ["Auto zoom", "Click ripples", "Text and blur", "Backgrounds", "MP4 and WebM"],
  shot: studioShot,
  width: 800,
});

await composer.close();
await ctx.close();
server.close();
