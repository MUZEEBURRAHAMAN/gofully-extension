#!/usr/bin/env node
// YouTube thumbnail for the launch video: the outro lockup (logo, tagline, site) on a soft branded
// background, framed by a capture selection. Rendered at 2x, downscaled to 1280 x 720.
// Output: store-listing/video/gofully-launch-thumbnail.png
//
// Usage: node scripts/launch-video/thumbnail.mjs

import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const OUT = path.join(ROOT, "store-listing/video/gofully-launch-thumbnail.png");
const WORK = path.join(ROOT, ".video-work/thumbnail.html");
const url = (p) => pathToFileURL(path.join(ROOT, p)).href;
const LOGO = url("public/brand/gofully-symbol.png");

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Inter"; font-weight: 100 900; src: url(${url("dist/ds/fonts/inter-latin-wght-normal.woff2")}) format("woff2"); }
@font-face { font-family: "Serif"; font-weight: 400; src: url(${url("dist/ds/fonts/instrument-serif-latin-400-normal.woff2")}) format("woff2"); }
:root { --navy:#014073; --sky:#6AB0FF; --ink-2:#5E5D58; --line:#E3E2DE; }
*, *::before, *::after { box-sizing: border-box; corner-shape: squircle; }
html, body { margin:0; width:1280px; height:720px; overflow:hidden; font-family:"Inter", sans-serif; -webkit-font-smoothing:antialiased; }
body { position:relative; background:
  radial-gradient(42% 60% at 12% 8%, rgba(106,176,255,.38), transparent 70%),
  radial-gradient(38% 55% at 92% 96%, rgba(1,64,115,.22), transparent 70%),
  radial-gradient(30% 40% at 88% 10%, rgba(106,176,255,.18), transparent 70%),
  linear-gradient(180deg, #F7FAFF 0%, #FAF9F7 100%); }
.dots { position:absolute; inset:0; background-image: radial-gradient(rgba(1,64,115,.16) 1.2px, transparent 1.4px); background-size: 24px 24px;
  -webkit-mask: radial-gradient(60% 70% at 50% 50%, transparent 30%, #000 85%); mask: radial-gradient(60% 70% at 50% 50%, transparent 30%, #000 85%); }
/* A capture selection around the lockup: dashed edge, corner handles, size tag. */
.sel { position:absolute; left:170px; top:132px; width:940px; height:440px; border:2px dashed rgba(1,64,115,.28); border-radius:28px; }
.sel i { position:absolute; width:16px; height:16px; background:#fff; border:3px solid var(--sky); border-radius:5px; }
.sel i:nth-child(1) { left:-9px; top:-9px; } .sel i:nth-child(2) { right:-9px; top:-9px; }
.sel i:nth-child(3) { left:-9px; bottom:-9px; } .sel i:nth-child(4) { right:-9px; bottom:-9px; }
.size { position:absolute; left:0; top:-44px; height:30px; padding:0 12px; border-radius:9px; background:var(--navy); color:#fff; font-size:15px; font-weight:600; display:flex; align-items:center; gap:8px; letter-spacing:.2px; }
.size b { width:8px; height:8px; border-radius:50%; corner-shape:round; background:var(--sky); }
.center { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; }
.lockup { display:flex; align-items:center; gap:30px; }
.tile { width:132px; height:132px; border-radius:36px; background:#fff; border:1px solid var(--line); box-shadow:0 30px 60px -24px rgba(1,64,115,.5); display:grid; place-items:center; }
.tile img { width:88px; height:88px; }
.word { font-size:128px; font-weight:700; letter-spacing:-4.5px; color:var(--navy); line-height:1; }
.tag { margin-top:30px; font-size:40px; font-weight:500; letter-spacing:-1.2px; color:#2B2A27; }
.tag em { font-family:"Serif", Georgia, serif; font-style:italic; font-weight:400; font-size:50px; letter-spacing:-.5px; color:var(--navy); }
.site { margin-top:30px; display:flex; align-items:center; gap:10px; height:46px; padding:0 20px 0 16px; border-radius:14px; background:#fff; border:1px solid var(--line); color:var(--ink-2); font-size:20px; font-weight:500; box-shadow:0 10px 24px -14px rgba(1,64,115,.35); }
.site span { width:10px; height:10px; border-radius:50%; corner-shape:round; background:#2BB673; }
</style></head><body>
<div class="dots"></div>
<div class="sel"><i></i><i></i><i></i><i></i><div class="size"><b></b>9 ways to capture</div></div>
<div class="center">
  <div class="lockup"><span class="tile"><img src="${LOGO}"></span><span class="word">GoFully</span></div>
  <div class="tag">The screenshot studio that <em>stays on your device.</em></div>
  <div class="site"><span></span>Free on the Chrome Web Store</div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
fs.mkdirSync(path.dirname(WORK), { recursive: true });
fs.writeFileSync(WORK, html);
await page.goto(pathToFileURL(WORK).href, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const shot = await page.screenshot({ type: "png" });
await browser.close();
await sharp(shot).resize(1280, 720, { kernel: "lanczos3" }).png({ compressionLevel: 9 }).toFile(OUT);
console.log(`${path.relative(ROOT, OUT)}  ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
