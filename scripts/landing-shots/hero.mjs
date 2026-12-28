#!/usr/bin/env node
// Home page hero frames, taken from the real extension (dist/) on a made-up report (report.html).
// Writes public/landing/hero/*.webp. Usage: node build.mjs && node scripts/landing-shots/hero.mjs
import { chromium } from "@playwright/test";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const EXT = path.join(ROOT, "dist");
const OUT = path.join(ROOT, "public/landing/hero");
fs.mkdirSync(OUT, { recursive: true });
const PORT = 8098;
const PAGE = `http://localhost:${PORT}/`;
const server = http.createServer((_, res) => { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); fs.createReadStream(path.join(HERE, "report.html")).pipe(res); });
await new Promise((r) => server.listen(PORT, r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dataUrl = (buf) => `data:image/png;base64,${buf.toString("base64")}`;
const save = async (name, buf, width, q = 88) => { const o = await sharp(buf).resize({ width, withoutEnlargement: true }).webp({ quality: q, effort: 6 }).toFile(path.join(OUT, `${name}.webp`)); console.log(name, o.width, o.height, Math.round(o.size / 1024) + " KB"); };

const ctx = await chromium.launchPersistentContext("", {
  headless: false, deviceScaleFactor: 2, viewport: { width: 1200, height: 690 },
  args: ["--headless=new", `--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, "--no-sandbox", "--hide-scrollbars", "--autoplay-policy=no-user-gesture-required"],
});
let [sw] = ctx.serviceWorkers();
if (!sw) sw = await ctx.waitForEvent("serviceworker");
const base = `chrome-extension://${sw.url().split("/")[2]}`;
await sleep(800);
for (const p of ctx.pages()) if (p.url().includes("welcome.html")) await p.close();
const helper = await ctx.newPage();
await helper.goto(`${base}/settings.html`);
const open = async (h = 690) => { const p = await ctx.newPage(); await p.setViewportSize({ width: 1200, height: h }); await p.goto(PAGE); await p.waitForLoadState("networkidle"); return p; };

const step = async (name, fn) => { try { await fn(); } catch (e) { console.log("FAILED", name, String(e).slice(0, 300)); } };

let clip;
await step("editor", async () => {
  const page = await open(760);
  clip = await page.screenshot();
  await page.close();
  await sw.evaluate(async (url) => chrome.storage.session.set({ lastCaptureDataUrl: url }), dataUrl(clip));
  const ed = await ctx.newPage();
  await ed.setViewportSize({ width: 1360, height: 850 });
  await ed.goto(`${base}/editor.html`);
  await sleep(1500);
  await save("editor-0", await ed.screenshot(), 2400);
  const box = await ed.locator("#editorCanvas").boundingBox();
  const at = (fx, fy) => ({ x: box.x + box.width * fx, y: box.y + box.height * fy });
  const drag = async (a, b) => { await ed.mouse.move(a.x, a.y); await ed.mouse.down(); await ed.mouse.move(b.x, b.y, { steps: 8 }); await ed.mouse.up(); await sleep(250); };
  await ed.locator("#tool-rect, #tool-rectangle, #tool-shape, #tool-box").first().click({ timeout: 1500 }).then(() => drag(at(0.05, 0.392), at(0.29, 0.605))).catch(() => console.log("no box tool"));
  await ed.locator("#tool-arrow").click();
  await drag(at(0.585, 0.725), at(0.878, 0.757));
  await ed.locator("#tool-step").click();
  for (const [x, y] of [[0.05, 0.392], [0.585, 0.725]]) { const p = at(x, y); await ed.mouse.click(p.x, p.y); await sleep(150); }
  await ed.locator("#tool-select").click();
  await ed.keyboard.press("Escape");
  await ed.mouse.click(box.x - 30, box.y + box.height - 10);
  await sleep(500);
  await save("editor", await ed.screenshot(), 2400);
  console.log(await ed.evaluate(() => [...document.querySelectorAll("[id^=tool-]")].map((e) => e.id).join(" ")));
  await ed.close();
});

await step("redact", async () => {
  const page = await open();
  await page.evaluate(() => scrollTo(0, document.getElementById("people").getBoundingClientRect().top + scrollY - 40));
  await sleep(300);
  await save("redact-0", await page.screenshot(), 2400);
  await helper.evaluate(async (url) => { const [tab] = await chrome.tabs.query({ url }); await chrome.runtime.sendMessage({ type: "INIT_INTERACTIVE_MODE", payload: { mode: "redact-page", tabId: tab.id } }); }, PAGE);
  await page.bringToFront();
  await page.waitForSelector("#gofully-live-redact");
  await sleep(500);
  for (let i = 0; i < 6; i++) { await page.locator(".nm").nth(i).click(); await sleep(60); }
  await page.mouse.move(-10, -10);
  await sleep(400);
  await save("redact", await page.screenshot(), 2400);
  await page.close();
});

await step("full page", async () => {
  const page = await open();
  await save("page", await page.screenshot({ fullPage: true }), 2000, 86);
  await page.close();
});

await step("studio", async () => {
  const id = await helper.evaluate(async (src) => {
    const img = new Image(); img.src = src; await img.decode();
    const W = 1920, H = 1216, seconds = 7;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    const at = (t) => { const k = Math.min(1, t / 2.8), e = k * k * (3 - 2 * k); return { x: 0.3 + 0.575 * e, y: 0.8 - 0.16 * e }; };
    const t0 = performance.now();
    const paint = () => {
      const p = at((performance.now() - t0) / 1000);
      g.drawImage(img, 0, 0, W, H);
      g.save(); g.translate(p.x * W, p.y * H); g.scale(1.7, 1.7);
      g.fillStyle = "#111"; g.strokeStyle = "#fff"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 20); g.lineTo(5, 15); g.lineTo(10, 24); g.lineTo(13, 22); g.lineTo(9, 14); g.lineTo(16, 14); g.closePath(); g.fill(); g.stroke(); g.restore();
    };
    paint();
    const timer = setInterval(paint, 33);
    const ac = new AudioContext(), o = ac.createOscillator(), lfo = ac.createOscillator(), gn = ac.createGain(), dst = ac.createMediaStreamDestination();
    lfo.frequency.value = 1.7; lfo.connect(gn.gain); o.connect(gn); gn.connect(dst); o.start(); lfo.start();
    const stream = c.captureStream(30); stream.addTrack(dst.stream.getAudioTracks()[0]);
    const mr = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9,opus", videoBitsPerSecond: 16e6 });
    const parts = []; mr.ondataavailable = (e) => e.data.size && parts.push(e.data);
    const done = new Promise((r) => { mr.onstop = r; });
    mr.start(500); await new Promise((r) => setTimeout(r, seconds * 1000)); mr.stop(); await done; clearInterval(timer); void ac.close();
    const moves = []; for (let t = 0; t <= seconds; t += 0.05) { const p = at(t); moves.push([+t.toFixed(2), +p.x.toFixed(4), +p.y.toFixed(4)]); }
    const rec = { id: `rec-hero-${Date.now()}`, createdAt: Date.now(), duration: seconds, width: W, height: H, mode: "screen", title: "Q3 report walkthrough",
      screen: new Blob(parts, { type: "video/webm" }), camera: null, hasAudio: true, events: { clicks: [{ t: 3, x: 0.875, y: 0.64 }], moves, keys: [] } };
    await new Promise((resolve, reject) => {
      const req = indexedDB.open("gofully-video", 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("recordings")) req.result.createObjectStore("recordings", { keyPath: "id" }); };
      req.onsuccess = () => { const tx = req.result.transaction("recordings", "readwrite"); tx.objectStore("recordings").put(rec); tx.oncomplete = () => { req.result.close(); resolve(); }; tx.onerror = () => reject(tx.error); };
    });
    localStorage.setItem("gfStudioTourDone", "1");
    return rec.id;
  }, dataUrl(clip));
  const st = await ctx.newPage();
  await st.setViewportSize({ width: 1360, height: 850 });
  await st.goto(`${base}/studio.html?id=${id}`);
  await st.locator("#audLane .aud .wave").waitFor({ timeout: 15000 });
  await sleep(1000);
  await st.locator("#preview").hover();
  for (let i = 0; i < 18; i++) await st.keyboard.press("ArrowRight");
  await st.mouse.move(5, 300);
  await sleep(500);
  await save("studio-0", await st.screenshot(), 2400);
  await st.click("#autoZoomBtn");
  await st.locator("#preview").hover();
  for (let i = 0; i < 6; i++) await st.keyboard.press("ArrowRight");
  await st.keyboard.press("t");
  await st.locator("#ovText").fill("Our best week so far");
  await st.click('#ovStyleSeg button[data-v="dark"]');
  await st.locator("#ovText").blur();
  await st.locator("#preview").hover();
  for (let i = 0; i < 9; i++) await st.keyboard.press("ArrowRight");
  await st.keyboard.press("Escape");
  await st.mouse.move(5, 300);
  await sleep(700);
  await save("studio", await st.screenshot(), 2400);
  await st.close();
});

await step("popup", async () => {
  const pop = await ctx.newPage();
  await pop.setViewportSize({ width: 380, height: 900 });
  await pop.goto(`${base}/popup.html`);
  await sleep(500);
  await pop.evaluate(() => {
    document.getElementById("unsupportedPanel")?.classList.remove("active");
    document.querySelectorAll(".mode-btn").forEach((b) => { b.disabled = false; b.removeAttribute("title"); });
    document.querySelectorAll(".history, #historySection, .hist").forEach((el) => { el.style.display = "none"; });
    document.body.style.maxHeight = "none"; document.querySelector("main").style.overflow = "visible";
  });
  await pop.setViewportSize({ width: 380, height: await pop.evaluate(() => Math.ceil(document.body.scrollHeight)) });
  await pop.mouse.move(2, 2); await sleep(300);
  console.log("full page tile", JSON.stringify(await pop.locator('.mode-btn[data-mode="full-page"]').boundingBox()), pop.viewportSize().height);
  await save("popup", await pop.screenshot(), 760);
});
await ctx.close();
server.close();
