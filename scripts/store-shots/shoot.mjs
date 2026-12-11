#!/usr/bin/env node
// Chrome Web Store screenshots (1280 x 800). The popup and the page are real captures of the
// extension (dist/) on the made-up Ledgerly dashboard; the frame around them uses the GoFully DS tokens.
// Output: store-listing/screenshots/<name>.png at 1280 x 800, plus <name>@2x.png at 2560 x 1600.
//
// Usage: node build.mjs && node scripts/store-shots/shoot.mjs
//        GF_ONLY=promo …   stops after the two promo tiles (small 440 x 280, marquee 1400 x 560)

import { chromium } from "@playwright/test";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
// GF_EXT renders from another unpacked build (e.g. the store package) instead of dist/.
const EXT = process.env.GF_EXT ? path.resolve(process.env.GF_EXT) : path.join(ROOT, "dist");
const PAGES = path.join(ROOT, "scripts/landing-shots");
const OUT = path.join(ROOT, "store-listing/screenshots");
const PORT = 8098;
const PAGE = `http://localhost:${PORT}/ledgerly.html`;
fs.mkdirSync(OUT, { recursive: true });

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
const ICONS = JSON.parse(fs.readFileSync(path.join(ROOT, "src/ui/ds/icons.ts"), "utf8").match(/export const ICONS = (\{.*\}) as const;/)[1]);
const LOGO = dataUrl(fs.readFileSync(path.join(ROOT, "public/brand/gofully-symbol.png")));

// ─── The extension ───────────────────────────────────────────────────────────
const ctx = await chromium.launchPersistentContext("", {
  headless: false,
  args: ["--headless=new", `--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, "--no-sandbox"],
  deviceScaleFactor: 2,
});
let [sw] = ctx.serviceWorkers();
if (!sw) sw = await ctx.waitForEvent("serviceworker");
const extId = sw.url().split("/")[2];
await sleep(800);
for (const p of ctx.pages()) if (p.url().includes("welcome.html")) await p.close();

/** The real popup, shown the way it looks over a website, plus the icon of every mode. */
async function popupShot() {
  const pop = await ctx.newPage();
  await pop.setViewportSize({ width: 380, height: 900 });
  await pop.goto(`chrome-extension://${extId}/popup.html`);
  await sleep(400);
  const icons = await pop.evaluate(() => {
    document.getElementById("unsupportedPanel")?.classList.remove("active");
    document.querySelectorAll(".mode-btn").forEach((b) => { b.disabled = false; b.removeAttribute("title"); });
    // Hide the recent-captures list so the nine modes fill the popup.
    document.querySelectorAll(".history, #historySection, .hist").forEach((el) => { el.style.display = "none"; });
    // Let the popup grow to show every mode instead of scrolling inside its 600 px cap.
    document.body.style.maxHeight = "none";
    document.querySelector("main").style.overflow = "visible";
    return [...document.querySelectorAll(".mode-btn")].map((b) => ({
      mode: b.dataset.mode,
      name: b.querySelector(".m-name")?.textContent.trim(),
      svg: b.querySelector("svg")?.outerHTML || "",
    }));
  });
  const h = await pop.evaluate(() => Math.ceil(document.body.scrollHeight));
  await pop.setViewportSize({ width: 380, height: h });
  await pop.locator('.mode-btn[data-mode="full-page"]').hover();
  await sleep(250);
  const buf = await pop.screenshot({ type: "png" });
  await pop.close();
  return { buf, h, icons };
}

/** The Ledgerly dashboard without its sidebar, sized to sit in the frame. */
async function pageShot() {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 620, height: 400 });
  await page.goto(PAGE);
  await page.waitForLoadState("networkidle");
  await page.addStyleTag({ content: "aside{display:none!important}.app{grid-template-columns:1fr!important}main{padding:22px 24px!important}.bars{gap:12px!important}.bars i::before{content:none!important}" });
  // A key-shaped string reads like a leaked secret in a store image; show a plainly fake one.
  await page.evaluate(() => { for (const b of document.querySelectorAll(".row b")) if (b.textContent.startsWith("sk_")) b.textContent = "demo_key_8aT9fQ2"; });
  await page.setViewportSize({ width: 620, height: await page.evaluate(() => document.querySelector("main").scrollHeight) });
  await page.mouse.move(-10, -10);
  await sleep(300);
  const buf = await page.screenshot({ type: "png" });
  const { height } = page.viewportSize();
  await page.close();
  return { buf, height };
}

// ─── Composer ────────────────────────────────────────────────────────────────
const composer = await chromium.launch();
const canvas = await composer.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });

async function render(name, html) {
  await canvas.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: "GoFully Inter"; font-weight: 100 900; src: url(${font("inter-latin-wght-normal.woff2")}) format("woff2"); }
    @font-face { font-family: "GoFully Instrument Serif"; font-weight: 400; src: url(${font("instrument-serif-latin-400-normal.woff2")}) format("woff2"); }
    ${TOKENS}
    *, *::before, *::after { box-sizing: border-box; corner-shape: squircle; }
    html, body { margin: 0; width: 1280px; height: 800px; overflow: hidden; background: var(--gf-brand); font-family: var(--gf-font-sans); -webkit-font-smoothing: antialiased; }
  </style></head><body>${html}</body></html>`);
  await canvas.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  const png = await canvas.screenshot({ type: "png" });
  fs.writeFileSync(path.join(OUT, `${name}@2x.png`), png);
  await sharp(png).resize(1280, 800).flatten({ background: "#014073" }).png().toFile(path.join(OUT, `${name}.png`));
  console.log("wrote", path.relative(ROOT, path.join(OUT, `${name}.png`)));
}


// ─── Shared pieces ───────────────────────────────────────────────────────────
const helper = await ctx.newPage();
await helper.goto(`chrome-extension://${extId}/popup.html`);
const SCENE = { w: 742, h: 600 }; // shown size in the frame
const VIEW = { width: 860, height: Math.round(600 * 860 / 742) }; // real page size, drawn at 742 px wide
const COMPACT = "aside{display:none!important}.app{grid-template-columns:1fr!important}main{padding:22px 24px!important}.bars{gap:12px!important}.bars i::before{content:none!important}";

/** The Ledgerly page in a normal tab, ready for a mode to run on it. */
async function scenePage({ fakeKey = true } = {}) {
  for (const p of ctx.pages()) if (p !== helper) await p.close();
  const page = await ctx.newPage();
  await page.setViewportSize(VIEW);
  await page.goto(PAGE);
  await page.waitForLoadState("networkidle");
  await page.addStyleTag({ content: COMPACT });
  // A key-shaped string reads like a leaked secret in a store image; show a plainly fake one
  // (except on the redact scene, where GoFully has to recognise it as a key).
  if (fakeKey) await page.evaluate(() => { for (const b of document.querySelectorAll(".row b")) if (b.textContent.startsWith("sk_")) b.textContent = "demo_key_8aT9fQ2"; });
  await page.bringToFront();
  await page.mouse.move(5, 5);
  return page;
}
const tabMessage = (type, payload) => helper.evaluate(async ({ url, type, payload }) => {
  const [tab] = await chrome.tabs.query({ url });
  await chrome.runtime.sendMessage({ type, payload: { ...payload, tabId: tab.id } });
}, { url: PAGE, type, payload });

const pills = (list) => `<span class="chips">${list.map(([t, icon]) => `<span class="pillchip">${ICONS[icon]}${t}</span>`).join("")}</span>`;
const SHARED_CSS = `
  .left { position: absolute; inset: 0 auto 0 0; width: 506px; padding: 64px 0 0 48px; color: var(--gf-white); overflow: hidden; }
  .grid { position: absolute; border: 1px solid rgba(255,255,255,.07); border-radius: 20px; }
  h1 { position: relative; margin: 0; font: 400 62px/66px var(--gf-font-serif); letter-spacing: -.5px; }
  h1 em { font-style: italic; color: var(--gf-sky); }
  .sub { position: relative; margin: 26px 0 0; width: 410px; font-size: 18px; line-height: 28px; color: rgba(255,255,255,.78); }
  .row { position: absolute; left: 48px; bottom: 92px; display: flex; align-items: center; gap: 10px; }
  .logo { width: 52px; height: 52px; border-radius: 14px; background: var(--gf-white); display: grid; place-items: center; box-shadow: 0 8px 20px rgba(0,0,0,.18); }
  .logo img { width: 34px; height: 34px; }
  .eq { color: rgba(255,255,255,.5); font-size: 16px; }
  .chips { display: flex; gap: 4px; padding: 5px; border-radius: 14px; background: var(--gf-white); box-shadow: 0 8px 20px rgba(0,0,0,.18); }
  .chip { width: 34px; height: 34px; border-radius: 9px; background: var(--gf-accent-tint); color: var(--gf-brand); display: grid; place-items: center; }
  .chip svg { width: 18px; height: 18px; }
  .pillchip { height: 34px; padding: 0 10px 0 8px; border-radius: 9px; background: var(--gf-accent-tint); color: var(--gf-brand); display: flex; align-items: center; gap: 5px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
  .pillchip svg { width: 15px; height: 15px; flex: none; }
  .cap { position: absolute; left: 48px; bottom: 52px; font-size: 12px; letter-spacing: 1.6px; color: rgba(255,255,255,.62); }
  .right { position: absolute; left: 506px; top: 8px; right: 8px; bottom: 8px; border-radius: 18px; background: var(--gf-bg-canvas); overflow: hidden; }
  .bar { position: absolute; left: 20px; right: -20px; top: 92px; height: 38px; border-radius: 10px 0 0 10px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); display: flex; align-items: center; gap: 10px; padding: 0 12px; }
  .bar i { width: 7px; height: 7px; border-radius: 50%; corner-shape: round; background: var(--gf-border-strong); }
  .url { flex: 1; height: 26px; margin-left: 10px; border-radius: 13px; background: var(--gf-bg-sunken); display: flex; align-items: center; padding: 0 12px; font-size: 12px; color: var(--gf-text-2); }
  .ico { width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; background: var(--gf-accent-tint); box-shadow: 0 0 0 2px var(--gf-sky); position: relative; margin-right: 22px; }
  .ico img { width: 18px; height: 18px; }
  .toast { position: absolute; display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 8px 0 6px; border-radius: 10px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); box-shadow: 0 8px 20px -6px rgba(26,26,25,.18); font-size: 12px; font-weight: 500; color: var(--gf-text); z-index: 3; white-space: nowrap; }
  .toast .t { width: 22px; height: 22px; border-radius: 6px; background: var(--gf-accent-tint); display: grid; place-items: center; }
  .toast .t img { width: 14px; height: 14px; }
  .toast .tag { padding: 2px 7px; border-radius: 999px; background: var(--gf-tint-green-bg); color: var(--gf-tint-green-ink); font-size: 11px; }
  .win { position: absolute; left: 20px; top: 140px; width: ${SCENE.w}px; height: ${SCENE.h}px; border-radius: 14px 0 0 14px; overflow: hidden; background: var(--gf-bg-surface); border: 1px solid var(--gf-border);
    box-shadow: 0 28px 56px -18px rgba(26,26,25,.26), 0 2px 6px rgba(26,26,25,.05); }
  .win > img { position: absolute; inset: 0; width: ${SCENE.w}px; height: ${SCENE.h}px; display: block; }
  .card { position: absolute; z-index: 4; padding: 12px; border-radius: 14px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); box-shadow: 0 20px 40px -14px rgba(26,26,25,.30), 0 2px 6px rgba(26,26,25,.06); font-size: 12px; color: var(--gf-text); }
  .card h5 { margin: 0 0 8px; font-size: 10.5px; font-weight: 600; letter-spacing: 1.2px; color: var(--gf-text-3); }
`;
const leftHtml = ({ h1, sub, strip, cap }) => `<div class="left">
  <span class="grid" style="left:-40px;top:200px;width:260px;height:180px"></span>
  <span class="grid" style="left:236px;top:332px;width:320px;height:210px"></span>
  <span class="grid" style="left:-60px;top:560px;width:300px;height:260px"></span>
  <span class="grid" style="left:250px;top:560px;width:300px;height:260px"></span>
  <h1>${h1}</h1><p class="sub">${sub}</p>
  <div class="row"><span class="logo"><img src="${LOGO}"></span><span class="eq">⇄</span>${strip}</div>
  <div class="cap">${cap}</div>
</div>`;
const barHtml = (url = "app.ledgerly.example/customers") => `<div class="bar"><i></i><i></i><i></i><span class="url">🔒&nbsp; ${url}</span><span class="ico"><img src="${LOGO}"></span></div>`;
const toastHtml = (text, tag, style) => `<div class="toast" style="${style}"><span class="t"><img src="${LOGO}"></span>${text}${tag ? `<span class="tag">${tag}</span>` : ""}</div>`;

// ─── 01 · Every way to capture ───────────────────────────────────────────────
const popup = await popupShot();
const shot = await pageShot();
const PAGE_H = Math.round(shot.height * (404 / 620));
const POP_W = 300;
const popH = Math.round(popup.h * (POP_W / 380));
const ic = (m) => popup.icons.find((i) => i.mode === m)?.svg || "";
const rec = (m, name, meta, pill, tone) => `<div class="rec"><span class="ri">${ic(m)}</span><span>${name}<small>${meta}</small></span><span class="pill" style="background:var(--gf-tint-${tone}-bg);color:var(--gf-tint-${tone}-ink)">${pill}</span></div>`;
const recent = rec("full-page", "Full page", "1280 × 4056 px · PNG", "Saved", "green")
  + rec("capture-element", "Element", "Payment method card", "Copied", "blue")
  + rec("capture-text", "Capture text", "Invoice 2026-0142", "Text copied", "lilac");
const chips = popup.icons.map((i) => `<span class="chip" title="${i.name}">${i.svg}</span>`).join("");

await render("01-all-modes", `<style>
  .left { position: absolute; inset: 0 auto 0 0; width: 506px; padding: 64px 0 0 48px; color: var(--gf-white); overflow: hidden; }
  .grid { position: absolute; border: 1px solid rgba(255,255,255,.07); border-radius: 20px; }
  h1 { position: relative; margin: 0; font: 400 62px/66px var(--gf-font-serif); letter-spacing: -.5px; }
  h1 em { font-style: italic; color: var(--gf-sky); }
  .sub { position: relative; margin: 26px 0 0; width: 410px; font-size: 18px; line-height: 28px; color: rgba(255,255,255,.78); }
  .row { position: absolute; left: 48px; bottom: 92px; display: flex; align-items: center; gap: 10px; }
  .logo { width: 52px; height: 52px; border-radius: 14px; background: var(--gf-white); display: grid; place-items: center; box-shadow: 0 8px 20px rgba(0,0,0,.18); }
  .logo img { width: 34px; height: 34px; }
  .eq { color: rgba(255,255,255,.5); font-size: 16px; }
  .chips { display: flex; gap: 4px; padding: 5px; border-radius: 14px; background: var(--gf-white); box-shadow: 0 8px 20px rgba(0,0,0,.18); }
  .chip { width: 34px; height: 34px; border-radius: 9px; background: var(--gf-accent-tint); color: var(--gf-brand); display: grid; place-items: center; }
  .chip svg { width: 18px; height: 18px; }
  .cap { position: absolute; left: 48px; bottom: 52px; font-size: 12px; letter-spacing: 1.6px; color: rgba(255,255,255,.62); }

  .right { position: absolute; left: 506px; top: 8px; right: 8px; bottom: 8px; border-radius: 18px; background: var(--gf-bg-canvas); overflow: hidden; }
  .bar { position: absolute; left: 20px; right: -20px; top: 92px; height: 38px; border-radius: 10px 0 0 10px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); display: flex; align-items: center; gap: 10px; padding: 0 12px; }
  .bar i { width: 7px; height: 7px; border-radius: 50%; corner-shape: round; background: var(--gf-border-strong); }
  .url { flex: 1; height: 26px; margin-left: 10px; border-radius: 13px; background: var(--gf-bg-sunken); display: flex; align-items: center; padding: 0 12px; font-size: 12px; color: var(--gf-text-2); }
  .ico { width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; background: var(--gf-accent-tint); box-shadow: 0 0 0 2px var(--gf-sky); position: relative; margin-right: 22px; }
  .ico img { width: 18px; height: 18px; }
  .ico b { position: absolute; right: -5px; bottom: -5px; min-width: 15px; height: 15px; border-radius: 8px; background: var(--gf-brand); color: #fff; font: 600 9px/15px var(--gf-font-sans); text-align: center; border: 1.5px solid #fff; }

  .sheet { position: absolute; border-radius: 14px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); }
  .page { left: 36px; top: 168px; width: 404px; height: ${PAGE_H}px; overflow: hidden; box-shadow: 0 24px 48px -16px rgba(26,26,25,.22), 0 2px 6px rgba(26,26,25,.05); }
  .page img { width: 404px; display: block; }
  .s1 { left: 50px; top: 156px; width: 376px; height: 40px; opacity: .9; }
  .s2 { left: 66px; top: 145px; width: 344px; height: 40px; opacity: .7; }
  .toast { position: absolute; left: 96px; top: 140px; display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 8px 0 6px; border-radius: 10px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); box-shadow: 0 8px 20px -6px rgba(26,26,25,.18); font-size: 12px; font-weight: 500; color: var(--gf-text); z-index: 3; }
  .toast .t { width: 22px; height: 22px; border-radius: 6px; background: var(--gf-accent-tint); display: grid; place-items: center; }
  .toast .t img { width: 14px; height: 14px; }
  .toast .tag { padding: 2px 7px; border-radius: 999px; background: var(--gf-tint-green-bg); color: var(--gf-tint-green-ink); font-size: 11px; }
  .measure { position: absolute; left: 22px; top: 168px; width: 8px; height: ${PAGE_H}px; border: 1.5px solid var(--gf-sky); border-right: 0; border-radius: 4px 0 0 4px; }
  .measure span { position: absolute; left: -14px; top: 50%; transform: translate(-50%, -50%) rotate(-90deg); white-space: nowrap; font-size: 10px; font-weight: 600; letter-spacing: .4px; color: var(--gf-brand); background: var(--gf-bg-canvas); padding: 0 4px; }
  .link { position: absolute; left: 442px; top: 360px; width: 14px; border-top: 1.5px dashed var(--gf-border-strong); }
  .popup { position: absolute; left: 456px; top: 142px; width: ${POP_W}px; height: ${popH}px; border-radius: 14px; overflow: hidden; border: 1px solid var(--gf-border);
    box-shadow: 0 28px 56px -16px rgba(26,26,25,.30), 0 2px 8px rgba(26,26,25,.08); }
  .popup img { width: 100%; display: block; }
  .recent { position: absolute; left: 36px; top: ${168 + PAGE_H + 22}px; width: 404px; padding: 6px; border-radius: 14px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); box-shadow: 0 12px 28px -14px rgba(26,26,25,.18); }
  .recent h4 { margin: 6px 8px 6px; font-size: 11px; font-weight: 600; letter-spacing: 1.2px; color: var(--gf-text-3); }
  .rec { display: flex; align-items: center; gap: 10px; padding: 7px 8px; border-radius: 9px; font-size: 12.5px; color: var(--gf-text); }
  .rec + .rec { border-top: 1px solid var(--gf-bg-sunken); }
  .rec .ri { width: 28px; height: 28px; border-radius: 8px; background: var(--gf-accent-tint); color: var(--gf-brand); display: grid; place-items: center; flex: none; }
  .rec .ri svg { width: 15px; height: 15px; }
  .rec small { display: block; color: var(--gf-text-3); font-size: 11px; }
  .rec .pill { margin-left: auto; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 500; }
  .count { position: absolute; left: 456px; top: ${142 + popH + 14}px; width: ${POP_W}px; text-align: center; font-size: 11px; letter-spacing: 1.4px; color: var(--gf-text-3); }
</style>
<div class="left">
  <span class="grid" style="left:-40px;top:200px;width:260px;height:180px"></span>
  <span class="grid" style="left:236px;top:332px;width:320px;height:210px"></span>
  <span class="grid" style="left:-60px;top:560px;width:300px;height:260px"></span>
  <span class="grid" style="left:250px;top:560px;width:300px;height:260px"></span>
  <h1>Nine ways to capture.<br><em>One click</em> each.</h1>
  <p class="sub">The whole page, one element, a scrolling panel, or just the words. GoFully scrolls, stitches and saves it, all on your device.</p>
  <div class="row"><span class="logo"><img src="${LOGO}"></span><span class="eq">⇄</span><span class="chips">${chips}</span></div>
  <div class="cap">9 CAPTURE MODES · ANY WEBSITE · NOTHING UPLOADED</div>
</div>
<div class="right">
  <div class="bar"><i></i><i></i><i></i><span class="url">🔒&nbsp; app.ledgerly.example/customers</span><span class="ico"><img src="${LOGO}"><b>9</b></span></div>
  <span class="sheet s2"></span><span class="sheet s1"></span>
  <div class="toast"><span class="t"><img src="${LOGO}"></span>Full page captured · 1280 × 4056 px<span class="tag">1 image</span></div>
  <div class="sheet page"><img src="${dataUrl(shot.buf)}"></div>
  <div class="measure"><span>4056 PX</span></div>
  <span class="link"></span>
  <div class="recent"><h4>RECENT CAPTURES</h4>${recent}</div>
  <div class="popup"><img src="${dataUrl(popup.buf)}"></div>
</div>`);

// ─── Small promo tile (440 x 280) ───────────────────────────────────────────
// Same system as the screenshots: navy brand panel on the left, the real popup cropping off the
// right edge. Rendered at 3x and scaled down so the small text stays crisp.
{
  const tile = await composer.newPage({ viewport: { width: 440, height: 280 }, deviceScaleFactor: 3 });
  await tile.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: "GoFully Inter"; font-weight: 100 900; src: url(${font("inter-latin-wght-normal.woff2")}) format("woff2"); }
    @font-face { font-family: "GoFully Instrument Serif"; font-weight: 400; src: url(${font("instrument-serif-latin-400-normal.woff2")}) format("woff2"); }
    ${TOKENS}
    *, *::before, *::after { box-sizing: border-box; corner-shape: squircle; }
    html, body { margin: 0; width: 440px; height: 280px; overflow: hidden; background: var(--gf-brand); font-family: var(--gf-font-sans); -webkit-font-smoothing: antialiased; color: #fff; }
    .glow { position: absolute; left: -80px; top: -120px; width: 380px; height: 320px; background: radial-gradient(closest-side, rgba(106,176,255,.28), transparent); }
    .grid { position: absolute; border: 1px solid rgba(255,255,255,.08); border-radius: 14px; }
    .logo { position: absolute; left: 22px; top: 22px; display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; letter-spacing: -.2px; }
    .logo span { width: 28px; height: 28px; border-radius: 8px; background: #fff; display: grid; place-items: center; box-shadow: 0 4px 10px rgba(0,0,0,.2); }
    .logo img { width: 20px; height: 20px; }
    h1 { position: absolute; left: 22px; top: 66px; width: 192px; margin: 0; font: 400 27px/29px var(--gf-font-serif); letter-spacing: -.3px; }
    h1 em { color: var(--gf-sky); }
    .chips { position: absolute; left: 22px; bottom: 22px; display: flex; gap: 3px; padding: 3px; border-radius: 9px; background: #fff; box-shadow: 0 6px 14px rgba(0,0,0,.2); }
    .chips i { width: 18px; height: 18px; border-radius: 5px; background: var(--gf-accent-tint); color: var(--gf-brand); display: grid; place-items: center; }
    .chips svg { width: 11px; height: 11px; }
    .right { position: absolute; left: 222px; top: 8px; right: 8px; bottom: 8px; border-radius: 14px; background: var(--gf-bg-canvas); overflow: hidden; }
    .pop { position: absolute; left: 18px; top: 18px; width: 236px; border-radius: 11px; border: 1px solid var(--gf-border); box-shadow: 0 18px 36px -12px rgba(26,26,25,.32); overflow: hidden; }
    .pop img { width: 100%; display: block; }
  </style></head><body>
    <div class="glow"></div>
    <span class="grid" style="left:-30px;top:150px;width:150px;height:110px"></span><span class="grid" style="left:120px;top:196px;width:150px;height:110px"></span>
    <div class="logo"><span><img src="${LOGO}"></span>GoFully</div>
    <h1>The screenshot studio that <em>stays on your device.</em></h1>
    <div class="chips">${popup.icons.map((i) => `<i>${i.svg}</i>`).join("")}</div>
    <div class="right"><div class="pop"><img src="${dataUrl(popup.buf)}"></div></div>
  </body></html>`);
  await tile.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  const png = await tile.screenshot({ type: "png" });
  fs.writeFileSync(path.join(OUT, "promo-small@3x.png"), png);
  await sharp(png).resize(440, 280).flatten({ background: "#014073" }).png().toFile(path.join(OUT, "promo-small.png"));
  console.log("wrote", path.relative(ROOT, path.join(OUT, "promo-small.png")));
  await tile.close();
}

// ─── Marquee promo tile (1400 x 560) ────────────────────────────────────────
// The big tile the store uses when it features an extension. Same system as the small tile:
// navy brand panel with the promise, and on the right the real popup over a captured page.
{
  const W = 1400, H = 560;
  const tile = await composer.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const mpH = Math.round(shot.height * (560 / 620));
  await tile.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: "GoFully Inter"; font-weight: 100 900; src: url(${font("inter-latin-wght-normal.woff2")}) format("woff2"); }
    @font-face { font-family: "GoFully Instrument Serif"; font-weight: 400; src: url(${font("instrument-serif-latin-400-normal.woff2")}) format("woff2"); }
    ${TOKENS}
    *, *::before, *::after { box-sizing: border-box; corner-shape: squircle; }
    html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: var(--gf-brand); font-family: var(--gf-font-sans); -webkit-font-smoothing: antialiased; color: #fff; }
    .glow { position: absolute; left: -160px; top: -220px; width: 760px; height: 620px; background: radial-gradient(closest-side, rgba(106,176,255,.26), transparent); }
    .grid { position: absolute; border: 1px solid rgba(255,255,255,.07); border-radius: 22px; }
    .logo { position: absolute; left: 56px; top: 52px; display: flex; align-items: center; gap: 12px; font-size: 22px; font-weight: 600; letter-spacing: -.3px; }
    .logo span { width: 44px; height: 44px; border-radius: 12px; background: #fff; display: grid; place-items: center; box-shadow: 0 8px 20px rgba(0,0,0,.2); }
    .logo img { width: 30px; height: 30px; }
    h1 { position: absolute; left: 56px; top: 134px; width: 520px; margin: 0; font: 400 60px/64px var(--gf-font-serif); letter-spacing: -.6px; }
    h1 em { color: var(--gf-sky); }
    .sub { position: absolute; left: 58px; top: 296px; width: 470px; margin: 0; font-size: 19px; line-height: 29px; color: rgba(255,255,255,.8); }
    .chips { position: absolute; left: 56px; bottom: 52px; display: flex; gap: 5px; padding: 6px; border-radius: 14px; background: #fff; box-shadow: 0 10px 24px rgba(0,0,0,.2); }
    .chips i { width: 38px; height: 38px; border-radius: 10px; background: var(--gf-accent-tint); color: var(--gf-brand); display: grid; place-items: center; }
    .chips svg { width: 20px; height: 20px; }
    .right { position: absolute; left: 640px; top: 12px; right: 12px; bottom: 12px; border-radius: 20px; background: var(--gf-bg-canvas); overflow: hidden; }
    .bar { position: absolute; left: 28px; right: -20px; top: 28px; height: 40px; border-radius: 11px 0 0 11px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); display: flex; align-items: center; gap: 9px; padding: 0 14px; color: var(--gf-text-2); }
    .bar i { width: 8px; height: 8px; border-radius: 50%; corner-shape: round; background: var(--gf-border-strong); }
    .url { flex: 1; height: 26px; margin-left: 10px; border-radius: 13px; background: var(--gf-bg-sunken); display: flex; align-items: center; padding: 0 12px; font-size: 12.5px; }
    .page { position: absolute; left: 28px; top: 80px; width: 560px; height: ${mpH}px; border-radius: 14px; overflow: hidden; border: 1px solid var(--gf-border); box-shadow: 0 28px 56px -18px rgba(26,26,25,.28); background: #fff; }
    .page img { width: 100%; display: block; }
    .toast { position: absolute; left: 60px; bottom: 26px; z-index: 3; display: flex; align-items: center; gap: 8px; height: 38px; padding: 0 10px 0 7px; border-radius: 11px; background: var(--gf-bg-surface); border: 1px solid var(--gf-border); box-shadow: 0 10px 24px -8px rgba(26,26,25,.22); font-size: 13px; font-weight: 500; color: var(--gf-text); white-space: nowrap; }
    .toast .t { width: 24px; height: 24px; border-radius: 7px; background: var(--gf-accent-tint); display: grid; place-items: center; }
    .toast .t img { width: 15px; height: 15px; }
    .toast .tag { padding: 2px 8px; border-radius: 999px; background: var(--gf-tint-green-bg); color: var(--gf-tint-green-ink); font-size: 11.5px; }
    .pop { position: absolute; left: 470px; top: 54px; width: 270px; border-radius: 13px; border: 1px solid var(--gf-border); box-shadow: 0 30px 60px -16px rgba(26,26,25,.38); overflow: hidden; z-index: 2; }
    .pop img { width: 100%; display: block; }
  </style></head><body>
    <div class="glow"></div>
    <span class="grid" style="left:-50px;top:300px;width:300px;height:220px"></span><span class="grid" style="left:250px;top:420px;width:320px;height:220px"></span>
    <div class="logo"><span><img src="${LOGO}"></span>GoFully</div>
    <h1>The screenshot studio that <em>stays on your device.</em></h1>
    <p class="sub">Full page, redact, measure, OCR, markup and PDF. Free, no account.</p>
    <div class="chips">${popup.icons.map((i) => `<i>${i.svg}</i>`).join("")}</div>
    <div class="right">
      <div class="bar"><i></i><i></i><i></i><span class="url">🔒&nbsp; app.ledgerly.example/customers</span></div>
      <div class="page"><img src="${dataUrl(shot.buf)}"></div>
      <div class="toast"><span class="t"><img src="${LOGO}"></span>Full page captured · 1280 × 4056 px<span class="tag">1 image</span></div>
      <div class="pop"><img src="${dataUrl(popup.buf)}"></div>
    </div>
  </body></html>`);
  await tile.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  const png = await tile.screenshot({ type: "png" });
  fs.writeFileSync(path.join(OUT, "promo-marquee@2x.png"), png);
  await sharp(png).resize(W, H).flatten({ background: "#014073" }).png().toFile(path.join(OUT, "promo-marquee.png"));
  console.log("wrote", path.relative(ROOT, path.join(OUT, "promo-marquee.png")));
  await tile.close();
}

if (process.env.GF_ONLY === "promo") {
  await composer.close();
  await ctx.close();
  server.close();
  process.exit(0);
}

// ─── 02 · Redact before you capture ──────────────────────────────────────────
{
  const page = await scenePage({ fakeKey: false });
  const before = await page.screenshot({ type: "png" });
  await tabMessage("INIT_INTERACTIVE_MODE", { mode: "redact-page" });
  await page.bringToFront();
  await page.waitForSelector("#gofully-live-redact");
  await sleep(900);
  const after = await page.screenshot({ type: "png" });
  await page.keyboard.press("Escape");
  await render("02-redact", `<style>${SHARED_CSS}
    .win .after { clip-path: inset(0 0 0 50%); }
    .split { position: absolute; z-index: 2; left: ${SCENE.w / 2}px; top: 0; bottom: 0; width: 2px; background: var(--gf-sky); }
    .split b { position: absolute; left: -15px; top: 46%; width: 32px; height: 32px; border-radius: 50%; corner-shape: round; background: var(--gf-white); border: 2px solid var(--gf-sky); display: grid; place-items: center; color: var(--gf-brand); font-size: 13px; font-weight: 700; box-shadow: 0 6px 14px rgba(1,64,115,.2); }
    .lbl { position: absolute; z-index: 3; bottom: 64px; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; letter-spacing: .6px; }
  </style>
  ${leftHtml({
    h1: "Hide private details <em>before</em> you capture.",
    sub: "GoFully finds emails, phone numbers, cards and keys on the live page and covers them. Click anything else to hide it too.",
    strip: pills([["Auto-find", "auto-redact"], ["Emails", "mail"], ["Keys", "lock"], ["Blur", "blur"]]),
    cap: "COVERED ON THE PAGE · BLACK OR BLUR",
  })}
  <div class="right">${barHtml()}
    <div class="win"><img src="${dataUrl(before)}"><img class="after" src="${dataUrl(after)}">
      <span class="split"><b>⇆</b></span>
      <span class="lbl" style="left:12px;background:var(--gf-bg-sunken);color:var(--gf-text-2)">BEFORE</span>
      <span class="lbl" style="left:${SCENE.w / 2 + 12}px;background:var(--gf-brand);color:var(--gf-white)">AFTER</span>
    </div>
    ${toastHtml("Private details covered before the shot", "On your device", "left:20px;top:44px")}
  </div>`);
}

// ─── 03 · Measure ────────────────────────────────────────────────────────────
{
  const page = await scenePage();
  await tabMessage("INIT_INTERACTIVE_MODE", { mode: "measure-page" });
  await page.bringToFront();
  await page.waitForSelector("#gofully-measure");
  // Grid check off: its "off grid" warnings read as errors in a store image.
  await page.keyboard.press("g"); await page.keyboard.press("g");
  const contact = await page.locator("#contact").boundingBox();
  await page.mouse.move(contact.x + contact.width - 40, contact.y + 40);
  await page.mouse.down(); await page.mouse.up();
  const pay = await page.locator("#payment").boundingBox();
  await page.mouse.move(pay.x + pay.width - 60, pay.y + 40);
  await sleep(400);
  const shot = await page.screenshot({ type: "png" });
  await page.keyboard.press("Escape");
  await render("03-measure", `<style>${SHARED_CSS}
    .sw { display: flex; align-items: center; gap: 10px; }
    .sw i { width: 34px; height: 34px; border-radius: 9px; background: var(--gf-brand); box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }
    .sw b { display: block; font-size: 14px; font-weight: 600; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .sw small { color: var(--gf-text-3); font-size: 11px; }
    .ok { margin-left: 6px; padding: 2px 8px; border-radius: 999px; background: var(--gf-tint-green-bg); color: var(--gf-tint-green-ink); font-size: 11px; font-weight: 500; }
  </style>
  ${leftHtml({
    h1: "Measure any page, <em>pixel by pixel</em>.",
    sub: "Hover for size and padding. Click two elements for the gap between them. Pick any color on screen as hex.",
    strip: pills([["Size", "square"], ["Padding", "layers"], ["Gap", "ruler"], ["Color", "color-picker"]]),
    cap: "HOVER · CLICK TWO · PICK ANY COLOR",
  })}
  <div class="right">${barHtml()}
    <div class="win"><img src="${dataUrl(shot)}"></div>
    <div class="card" style="right:26px;top:548px;width:236px"><h5>COLOR PICKER</h5>
      <div class="sw"><i></i><span><b>#014073</b><small>rgb(1, 64, 115)</small></span><span class="ok">Copied</span></div></div>
  </div>`);
}

// The editor opens the worker's last capture, so it runs before scene 04 makes a real one.
// ─── 05 · Edit and share ─────────────────────────────────────────────────────
{
  const page = await scenePage();
  await page.addStyleTag({ content: ".drop{display:none!important}" });
  const capture = await page.screenshot({ type: "png" });
  await sw.evaluate(async (url) => chrome.storage.session.set({ lastCaptureDataUrl: url }), dataUrl(capture));
  for (const p of ctx.pages()) if (p !== helper) await p.close();
  const ed = await ctx.newPage();
  await ed.setViewportSize({ width: 1100, height: 760 });
  await ed.goto(`chrome-extension://${extId}/editor.html`);
  await ed.waitForLoadState("domcontentloaded");
  await sleep(1200);
  const box = await ed.locator("#editorCanvas").boundingBox();
  const at = (fx, fy) => ({ x: box.x + box.width * fx, y: box.y + box.height * fy });
  const drag = async (a, b) => { await ed.mouse.move(a.x, a.y); await ed.mouse.down(); await ed.mouse.move(b.x, b.y, { steps: 8 }); await ed.mouse.up(); await sleep(200); };
  await ed.locator("#tool-blur").click();
  await drag(at(0.55, 0.24), at(0.95, 0.31));
  await ed.locator("#tool-arrow").click();
  await drag(at(0.30, 0.78), at(0.62, 0.60));
  await ed.locator("#tool-step").click();
  for (const [fx, fy] of [[0.05, 0.10], [0.05, 0.22], [0.05, 0.56]]) { const p = at(fx, fy); await ed.mouse.click(p.x, p.y); await sleep(150); }
  await ed.locator("#tool-select").click();
  await ed.mouse.click(5, 5);
  await ed.locator("#tool-beautify").click();
  await ed.locator('.bf-frame-btn[data-frame="macos"]').click().catch(() => {});
  await ed.locator(".bf-bg-swatch").nth(2).click().catch(() => {});
  await sleep(700);
  const shot = await ed.screenshot({ type: "png" });
  await ed.close();
  await render("05-edit", `<style>${SHARED_CSS}
    .win { height: ${Math.round(SCENE.w * 760 / 1100)}px; }
    .win > img { height: auto; }
  </style>
  ${leftHtml({
    h1: "Mark it up. <em>Share it</em> ready to go.",
    sub: "Arrows, numbered steps, blur, text reading and backgrounds, all in one editor that runs on your device.",
    strip: pills([["Arrows", "arrow"], ["Blur", "blur"], ["OCR", "text-ocr"], ["Beautify", "beautify"]]),
    cap: "FREE · NO ACCOUNT · NOTHING LEAVES YOUR DEVICE",
  })}
  <div class="right">${barHtml("GoFully editor")}
    <div class="win" style="top:150px"><img src="${dataUrl(shot)}"></div>
    ${toastHtml("Text copied · Invoice 2026-0142", "OCR", "left:20px;top:44px")}
  </div>`);
}
// ─── 04 · Menus and hover states ─────────────────────────────────────────────
{
  const page = await scenePage();
  await tabMessage("START_DELAYED_CAPTURE", { mode: "visible-area", seconds: 5 });
  await page.bringToFront();
  await page.waitForSelector("#gofully-countdown");
  const exp = await page.locator("#export button").boundingBox();
  await page.mouse.move(exp.x + exp.width / 2, exp.y + exp.height / 2, { steps: 6 });
  await sleep(1400);
  const shot = await page.screenshot({ type: "png" });
  await page.waitForSelector("#gofully-result-card-host", { timeout: 10000 }).catch(() => {});
  await render("04-menus", `<style>${SHARED_CSS}
    .seg { display: flex; gap: 3px; padding: 3px; border-radius: 10px; background: var(--gf-bg-sunken); }
    .seg span { flex: 1; text-align: center; padding: 6px 0; border-radius: 7px; font-size: 12.5px; font-weight: 500; color: var(--gf-text-2); }
    .seg .on { background: var(--gf-bg-surface); color: var(--gf-brand); box-shadow: 0 1px 3px rgba(26,26,25,.12); font-weight: 600; }
    .card p { margin: 8px 2px 0; color: var(--gf-text-3); font-size: 11px; line-height: 15px; }
  </style>
  ${leftHtml({
    h1: "Capture menus and <em>hover states</em>.",
    sub: "Set a 3, 5 or 10 second delay, open the menu, and GoFully takes the shot when the countdown ends.",
    strip: pills([["Delay", "timer"], ["Menus", "list"], ["Hover", "mouse"], ["Tooltips", "info"]]),
    cap: "MENUS · TOOLTIPS · HOVER STATES",
  })}
  <div class="right">${barHtml()}
    <div class="win"><img src="${dataUrl(shot)}"></div>
    <div class="card" style="left:36px;bottom:28px;width:230px"><h5>DELAY</h5>
      <div class="seg"><span>Off</span><span>3 s</span><span class="on">5 s</span><span>10 s</span></div>
      <p>Full page and visible area wait, so the menu stays open.</p></div>
  </div>`);
}


await composer.close();
await ctx.close();
server.close();
