#!/usr/bin/env node
// The single tools, taken from the real extension (dist/) on the made-up report (report.html).
// Writes public/landing/tools/*.webp. Usage: node build.mjs && node scripts/landing-shots/tools.mjs [step ...]
import { chromium } from "@playwright/test";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const EXT = path.join(ROOT, "dist");
const OUT = path.join(ROOT, "public/landing/tools");
fs.mkdirSync(OUT, { recursive: true });
const server = http.createServer((_, res) => { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); fs.createReadStream(path.join(HERE, "report.html")).pipe(res); });
await new Promise((r) => server.listen(0, r));
const PAGE = `http://localhost:${server.address().port}/`;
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

const step = async (name, fn) => { if (process.argv.length > 2 && !process.argv.includes(name)) return; try { await fn(); } catch (e) { console.log("FAILED", name, String(e).slice(0, 300)); } };

const start = (mode) => helper.evaluate(async ({ url, mode }) => { const [tab] = await chrome.tabs.query({ url }); await chrome.runtime.sendMessage({ type: "INIT_INTERACTIVE_MODE", payload: { mode, tabId: tab.id } }); }, { url: PAGE, mode });
const tool = async (mode, sel, top) => {
  const page = await open();
  if (sel) await page.evaluate(({ sel, top }) => scrollTo(0, document.querySelector(sel).getBoundingClientRect().top + scrollY - top), { sel, top });
  await start(mode); await page.bringToFront(); await sleep(1200);
  return page;
};
const drag = async (page, x1, y1, x2, y2, up = true) => { await page.mouse.move(x1, y1); await page.mouse.down(); await page.mouse.move(x2, y2, { steps: 14 }); if (up) await page.mouse.up(); await sleep(300); };

await step("area", async () => {
  const page = await tool("selected-area", "#kpis", 60);
  const b = await page.locator("#chart").boundingBox();
  await drag(page, b.x - 14, b.y - 14, b.x + b.width + 14, Math.min(676, b.y + b.height + 14), false);
  await save("area", await page.screenshot(), 2000); await page.close();
});
await step("element", async () => {
  const page = await tool("capture-element", "#kpis", 60);
  const b = await page.locator("#kpis").boundingBox();
  await page.mouse.move(b.x + b.width - 60, b.y + 80); await sleep(300); await page.keyboard.press("ArrowUp"); await sleep(400);
  await save("element", await page.screenshot(), 2000); await page.close();
});
await step("measure", async () => {
  const page = await tool("measure-page", "#kpis", 250);
  const a = await page.locator("#kpis").boundingBox(), h = await page.locator("h1").boundingBox();
  await page.locator("#gofully-measure-bar").getByText("Off", { exact: true }).click(); await sleep(200);
  await page.mouse.move(h.x + 40, h.y + h.height / 2); await page.mouse.down(); await page.mouse.up();
  await page.mouse.move(a.x + a.width / 2, a.y + 3); await sleep(400);
  await save("measure", await page.screenshot(), 2000); await page.close();
});
await step("draw", async () => {
  const page = await tool("annotate-page", "#kpis", 90);
  const b = await page.locator("#kpis").boundingBox(), c = await page.locator("#chart").boundingBox();
  const bar = page.locator("#gofully-annotate-host #bar, #bar").first();
  console.log("draw tools", await bar.locator("[data-tool]").evaluateAll((e) => e.map((x) => x.dataset.tool).join(" ")));
  const pick = (t) => bar.locator(`[data-tool="${t}"]`).click({ timeout: 2000 }).catch(() => console.log("no", t));
  await pick("rect"); await drag(page, b.x + 6, b.y + 6, b.x + b.width / 4 - 6, b.y + b.height - 6);
  await pick("arrow"); await drag(page, c.x + c.width * .56, c.y + 80, c.x + c.width - 66, c.y + 100);
  await page.mouse.move(600, 20); await sleep(1500);
  await save("draw", await page.screenshot(), 2000); await page.close();
});
await step("text", async () => {
  const page = await tool("capture-text", "#kpis", 330);
  const h = await page.locator("h1").boundingBox();
  await drag(page, h.x - 16, h.y - 12, h.x + 700, h.y + h.height + 90);
  await page.waitForSelector("#gofully-ocr-text, textarea", { timeout: 20000 }).catch(() => console.log("no ocr card")); await sleep(2500);
  await save("text", await page.screenshot(), 2000); await page.close();
});
await step("markup", async () => {
  const page = await open(760);
  const clip = await page.screenshot();
  await page.close();
  await sw.evaluate(async (url) => chrome.storage.session.set({ lastCaptureDataUrl: url }), dataUrl(clip));
  const ed = await ctx.newPage();
  await ed.setViewportSize({ width: 1360, height: 850 });
  await ed.goto(`${base}/editor.html`);
  await sleep(1500);
  const box = await ed.locator("#editorCanvas").boundingBox();
  const at = (fx, fy) => ({ x: box.x + box.width * fx, y: box.y + box.height * fy });
  const drag = async (a, b) => { await ed.mouse.move(a.x, a.y); await ed.mouse.down(); await ed.mouse.move(b.x, b.y, { steps: 8 }); await ed.mouse.up(); await sleep(250); };
  await ed.locator("#tool-rect, #tool-rectangle, #tool-shape, #tool-box").first().click({ timeout: 1500 }).then(() => drag(at(0.05, 0.392), at(0.29, 0.605))).catch(() => console.log("no box tool"));
  await ed.locator("#tool-arrow").click();
  await drag(at(0.585, 0.725), at(0.878, 0.757));
  await ed.locator("#tool-step").click();
  for (const [x, y] of [[0.05, 0.392], [0.585, 0.725]]) { const p = at(x, y); await ed.mouse.click(p.x, p.y); await sleep(150); }
  await ed.locator("#tool-highlight").click(); await sleep(200); await ed.locator("#tool-select").click();
  await ed.mouse.move(700, 5);
  await sleep(500);
  await save("markup", await ed.screenshot(), 2400);
  await ed.close();
});

await step("beautify", async () => {
  const page = await open(760);
  await sw.evaluate(async (url) => chrome.storage.session.set({ lastCaptureDataUrl: url }), dataUrl(await page.screenshot()));
  await page.close();
  const ed = await ctx.newPage(); await ed.setViewportSize({ width: 1360, height: 850 });
  await ed.goto(`${base}/editor.html`); await sleep(1500);
  await ed.click("#tool-beautify"); await sleep(600);
  await ed.locator("#beautifyPanel button, #beautifyPanel [role=button]").filter({ hasText: /^macOS$/ }).first().click(); await sleep(300);
  const sw3 = await ed.evaluate(() => [...document.querySelectorAll("#beautifyPanel button")].map((b) => b.title || b.getAttribute("aria-label") || b.dataset.bg || "").filter(Boolean).slice(0, 16).join(", ")); console.log("backgrounds:", sw3);
  const dots = await ed.evaluate(() => { const a = [...document.querySelectorAll("#beautifyPanel *")].filter((e) => { const r = e.getBoundingClientRect(); return e.children.length === 0 && r.width > 20 && r.width < 40 && Math.abs(r.width - r.height) < 6; }).map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); return a; });
  if (dots[3]) await ed.mouse.click(...dots[3]);
  await sleep(1200); await ed.mouse.move(700, 5); await sleep(300);
  await save("beautify", await ed.screenshot(), 2400);
  await ed.close();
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
  }, dataUrl(await (async () => { const p = await open(760); const b = await p.screenshot(); await p.close(); return b; })()));
  const st = await ctx.newPage();
  await st.setViewportSize({ width: 1360, height: 850 });
  await st.goto(`${base}/studio.html?id=${id}`);
  await st.locator("#audLane .aud .wave").waitFor({ timeout: 15000 });
  await sleep(1000);
  await st.locator("#preview").hover();
  for (let i = 0; i < 18; i++) await st.keyboard.press("ArrowRight");
  await st.mouse.move(5, 300);
  await sleep(500);
  await st.click("#autoZoomBtn");
  await st.locator("#preview").hover();
  const look = async (n) => { await st.mouse.move(5, 300); await st.evaluate(() => document.activeElement?.blur()); await sleep(700); await save(n, await st.screenshot(), 2400); };
  for (let i = 0; i < 12; i++) await st.keyboard.press("ArrowRight");
  await look("studio-zoom");
  await st.click("#exportBtn"); await st.mouse.move(5, 300); await sleep(1500); await save("studio-export", await st.screenshot(), 2400); await st.keyboard.press("Escape"); await sleep(400);
  await st.keyboard.press("t"); await st.locator("#ovText").fill("Our best week so far"); await st.click('#ovStyleSeg button[data-v="dark"]'); await st.locator("#ovText").blur();
  await st.locator("#preview").hover(); for (let i = 0; i < 4; i++) await st.keyboard.press("ArrowRight"); await st.keyboard.press("Escape");
  await look("studio-title");
  await st.keyboard.press("Escape"); await st.click('#bgGrid button[data-v="aurora"]'); await look("studio-backdrop");
  await st.locator("button", { hasText: /^9:16$/ }).first().click(); await look("studio-vertical");
  await st.close();
});


await ctx.close();
server.close();
