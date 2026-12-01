#!/usr/bin/env node
// GoFully logo animation for social posts: the real mark (components/site/footer-mark.tsx) built up
// part by part, then the wordmark and tagline. Same seek-and-capture method as build.mjs.
// Output: store-listing/video/gofully-logo-{square,vertical,wide}.mp4, 60 fps, 6 s, with sound.
//
// Usage: node scripts/launch-video/logo.mjs [--still 1.2,2.5] [--audio-only]

import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const WORK = path.join(ROOT, ".video-work/logo");
const OUT = path.join(ROOT, "store-listing/video");
const FPS = 60, TOTAL = 6;
const FORMATS = { square: [1080, 1080], vertical: [1080, 1920], wide: [1920, 1080] };
const stillAt = process.argv.includes("--still") ? process.argv[process.argv.indexOf("--still") + 1].split(",").map(Number) : null;
fs.mkdirSync(WORK, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const url = (p) => pathToFileURL(path.join(ROOT, p)).href;
const G_PATH = fs.readFileSync(path.join(ROOT, "components/site/footer-mark.tsx"), "utf8").match(/<path d="([^"]+)"/)[1];
const E = "cubic-bezier(.16,1,.3,1)";          // expo out
const SPRING = "cubic-bezier(.34,1.56,.64,1)";  // small overshoot
const a = (name, at, dur, ease = E, fill = "both") => `${name} ${dur}s ${ease} ${at}s 1 normal ${fill}`;

const tagline = "The screenshot studio that stays on your device.".split(" ");
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Inter"; font-weight: 100 900; src: url(${url("dist/ds/fonts/inter-latin-wght-normal.woff2")}) format("woff2"); }
@property --p { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
* { box-sizing: border-box; animation-play-state: paused !important; }
html, body { margin: 0; width: 100vw; height: 100vh; overflow: hidden; font-family: "Inter", sans-serif; -webkit-font-smoothing: antialiased; }
body { background: radial-gradient(110% 80% at 50% 30%, #0a5596 0%, #014073 48%, #01223f 100%); }
.grid { position: absolute; inset: -10%; background-image: linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px);
  background-size: 6vmin 6vmin; animation: ${a("gridIn", 0, 1.6)}, ${a("drift", 0, TOTAL, "linear")}; }
.stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.lockup { display: flex; align-items: center; gap: 4vmin; animation: ${a("slideL", 1.95, 0.9)}; }
.mark { position: relative; width: 26vmin; height: 26vmin; animation: ${a("float", 3.2, 2.8, "ease-in-out")}; }
.mark svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.sq { transform-origin: 32px 32px; animation: ${a("sqIn", 0.45, 1.05)}; }
.g { transform-origin: 32px 32px; }
.gwrap { position: absolute; inset: 0; -webkit-mask: conic-gradient(from 200deg, #000 var(--p), transparent 0); mask: conic-gradient(from 200deg, #000 var(--p), transparent 0);
  animation: ${a("sweep", 1.0, 0.8, "cubic-bezier(.65,0,.35,1)")}; }
.disk { transform-origin: 31.95px 31.95px; animation: ${a("pop", 1.45, 0.6, SPRING)}; }
.dot { transform-origin: 34.81px 29.81px; animation: ${a("dotIn", 0.05, 0.55, SPRING)}, ${a("dotLand", 0.55, 0.9)}; }
.ripple { position: absolute; left: 50%; top: 50%; width: 26vmin; height: 26vmin; margin: -13vmin 0 0 -13vmin; border-radius: 30%; border: .5vmin solid rgba(106,176,255,.9); animation: ${a("ripple", 1.72, 0.9, "cubic-bezier(.2,.7,.3,1)")}; }
.flash { position: absolute; inset: 0; background: #fff; mix-blend-mode: soft-light; animation: ${a("flash", 1.72, 0.45, "ease-out")}; }
.sheen { position: absolute; inset: 0; border-radius: 31%; overflow: hidden; }
.sheen i { position: absolute; top: -20%; bottom: -20%; width: 35%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent); transform: translateX(-160%) skewX(-18deg); animation: ${a("sheen", 3.35, 0.9, "cubic-bezier(.5,0,.3,1)")}; }
.word { position: relative; font-size: 15vmin; font-weight: 700; letter-spacing: -.55vmin; color: #fff; line-height: 1; }
.word span { display: inline-block; clip-path: inset(0 100% 0 0); animation: ${a("reveal", 2.35, 0.55)}; }
.word b { position: absolute; left: -1vmin; right: -1vmin; top: 6%; bottom: 2%; background: #6AB0FF; border-radius: 1.4vmin; transform-origin: left; animation: ${a("barIn", 2.05, 0.4)}, ${a("barOut", 2.45, 0.45, "cubic-bezier(.7,0,.2,1)", "forwards")}; }
.tag { margin-top: 5vmin; display: flex; flex-wrap: wrap; justify-content: center; max-width: 78vmin; row-gap: .4vmin; gap: 1.4vmin; font-size: 4.6vmin; font-weight: 500; color: rgba(255,255,255,.82); letter-spacing: -.1vmin; }
.tag span { display: inline-block; }
.tag .br { flex-basis: 100%; height: 0; }
.tag span.acc { color: #6AB0FF; }
.chip { margin-top: 4.5vmin; display: flex; align-items: center; gap: 1.4vmin; padding: 1.3vmin 2.6vmin; border-radius: 99vmin; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.18); color: #fff; font-size: 2.6vmin; font-weight: 500; animation: ${a("up", 4.1, 0.8)}; }
.chip i { width: 1.4vmin; height: 1.4vmin; border-radius: 50%; background: #3DDC97; box-shadow: 0 0 0 .6vmin rgba(61,220,151,.2); }

@keyframes gridIn { from { opacity: 0; transform: scale(1.15); } to { opacity: 1; transform: none; } }
@keyframes drift { from { background-position: 0 0; } to { background-position: 0 -6vmin; } }
@keyframes sqIn { 0% { transform: scale(9) rotate(-18deg); opacity: 0; } 12% { opacity: 1; } 100% { transform: none; opacity: 1; } }
@keyframes sweep { from { --p: 0deg; } to { --p: 360deg; } }
@keyframes pop { from { transform: scale(0); } to { transform: none; } }
@keyframes dotIn { from { transform: translate(-2.8px, 2.2px) scale(0); } to { transform: translate(-2.8px, 2.2px) scale(2.2); } }
@keyframes dotLand { from { transform: translate(-2.8px, 2.2px) scale(2.2); } to { transform: none; } }
@keyframes ripple { 0% { opacity: 0; transform: scale(1); } 8% { opacity: 1; } 100% { opacity: 0; transform: scale(2.4); } }
@keyframes flash { 0% { opacity: 0; } 25% { opacity: .55; } 100% { opacity: 0; } }
@keyframes sheen { to { transform: translateX(420%) skewX(-18deg); } }
@keyframes slideL { from { transform: translateX(calc(7.5vmin + 15vmin * 1.9)); } to { transform: none; } }
@keyframes barIn { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes barOut { from { transform: scaleX(1); transform-origin: right; } to { transform: scaleX(0); transform-origin: right; } }
@keyframes reveal { to { clip-path: inset(0 0 0 0); } }
@keyframes up { from { opacity: 0; transform: translateY(3vmin); filter: blur(1vmin); } to { opacity: 1; transform: none; filter: none; } }
@keyframes float { 0%,100% { transform: none; } 50% { transform: translateY(-1vmin); } }
</style></head><body>
<div class="grid"></div>
<div class="flash"></div>
<div class="stage">
  <div class="lockup">
    <div class="mark">
      <span class="ripple"></span>
      <svg viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A94EC"/><stop offset="1" stop-color="#6DB2FF"/></linearGradient>
        <clipPath id="c"><rect width="64" height="64" rx="20"/></clipPath></defs>
        <rect class="sq" width="64" height="64" rx="20" fill="url(#bg)"/></svg>
      <div class="gwrap"><svg viewBox="0 0 64 64"><g clip-path="url(#c2)"><defs><clipPath id="c2"><rect width="64" height="64" rx="20"/></clipPath></defs><path class="g" d="${G_PATH}" fill="#fff"/></g></svg></div>
      <svg viewBox="0 0 64 64"><rect class="disk" x="21.5" y="21.5" width="20.91" height="20.91" rx="10.455" fill="#fff"/>
        <rect class="dot" x="31" y="26" width="7.62" height="7.62" rx="3.81" fill="#59A1F5"/></svg>
      <div class="sheen"><i></i></div>
    </div>
    <div class="word"><b></b><span>GoFully</span></div>
  </div>
  <div class="tag">${tagline.map((w, i) => `${i === 3 ? '<i class="br"></i>' : ""}<span class="${i >= 4 ? "acc" : ""}" style="animation:${a("up", 2.95 + i * 0.1, 0.8)}">${w}</span>`).join("")}</div>
  <div class="chip"><i></i>Free on the Chrome Web Store</div>
</div>
</body></html>`;
fs.writeFileSync(path.join(WORK, "logo.html"), html);

// Sound: original music from the start, then the build-up cues.
const timeline = {
  total: TOTAL, musicGain: 0.5, musicFadeIn: 0.05, musicFadeOut: 1.2, vo: [],
  sfx: [{ type: "pop", t: 0.08, gain: 0.7 }, { type: "riser", t: 0.0, gain: 0.5 }, { type: "whoosh", t: 0.42, gain: 0.9 }, { type: "tick", t: 1.0, gain: 0.5 },
    { type: "pop", t: 1.48, gain: 0.6 }, { type: "shutter", t: 1.7, gain: 1 }, { type: "hit", t: 1.72, gain: 0.55 }, { type: "chime", t: 1.75, gain: 0.8 }, { type: "whoosh", t: 2.0, gain: 0.6 },
    { type: "tick", t: 2.4, gain: 0.5 }, { type: "sparkle", t: 3.35, gain: 0.8 }, { type: "pop", t: 4.12, gain: 0.4 }],
};
fs.writeFileSync(path.join(WORK, "timeline.json"), JSON.stringify(timeline));
execFileSync("python3", [path.join(HERE, "audio.py"), path.join(WORK, "timeline.json"), path.join(WORK, "logo.wav")], { stdio: "inherit" });

const browser = await chromium.launch();
for (const [name, [w, h]] of Object.entries(FORMATS)) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(pathToFileURL(path.join(WORK, "logo.html")).href);
  await page.evaluate(() => document.fonts.ready);
  const seek = (sec) => page.evaluate((ms) => { for (const an of document.getAnimations()) an.currentTime = ms; }, sec * 1000);
  if (stillAt) {
    for (const at of stillAt) { await seek(at); await page.screenshot({ path: path.join(WORK, `${name}-${at}.png`) }); }
    await page.close();
    continue;
  }
  const dir = path.join(WORK, `frames-${name}`);
  const reuse = process.argv.includes("--audio-only") && fs.existsSync(path.join(dir, `${String(TOTAL * FPS - 1).padStart(4, "0")}.jpg`));
  if (!reuse) {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir);
    for (let f = 0; f < TOTAL * FPS; f++) {
      await seek(f / FPS);
      await page.screenshot({ path: path.join(dir, `${String(f).padStart(4, "0")}.jpg`), type: "jpeg", quality: 93 });
    }
  }
  await page.close();
  const out = path.join(OUT, `gofully-logo-${name}.mp4`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(FPS), "-i", path.join(dir, "%04d.jpg"), "-i", path.join(WORK, "logo.wav"),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out]);
  console.log("wrote", path.relative(ROOT, out));
}
await browser.close();
