#!/usr/bin/env node
// GoFully launch video (docs/launch-video/script.md). Voice-over first, so every scene is as long as
// its narration; then the scenes are drawn as one HTML page whose CSS animations are seeked frame by
// frame; then audio.py builds the music, sound effects and mix; ffmpeg joins them.
// Output: store-listing/video/gofully-launch.mp4 (1920 x 1080, 60 fps). Voice: GF_VOICE (default kokoro:af_heart; or a macOS voice name), GF_RATE.
//
// Usage: node scripts/launch-video/build.mjs            (full render)
//        node scripts/launch-video/build.mjs --still 3,30  (single frames at 3 s and 30 s, for checking)
//        node scripts/launch-video/build.mjs --audio-only  (new mix on the frames already rendered)

import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const WORK = path.join(ROOT, ".video-work");
const OUT = path.join(ROOT, "store-listing/video");
const FPS = 60;
const VOICE = process.env.GF_VOICE || "kokoro:af_heart";
const stillAt = process.argv.includes("--still") ? process.argv[process.argv.indexOf("--still") + 1].split(",").map(Number) : null;
fs.mkdirSync(path.join(WORK, "vo"), { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const url = (p) => pathToFileURL(path.join(ROOT, p)).href;
const ICONS = JSON.parse(fs.readFileSync(path.join(ROOT, "src/ui/ds/icons.ts"), "utf8").match(/export const ICONS = (\{.*\}) as const;/)[1]);
const icon = (n) => ICONS[n] || "";
const LOGO = url("public/brand/gofully-symbol.png");
const F = (name) => url(`public/landing/${name}.webp`);

// ─── Scenes and narration ────────────────────────────────────────────────────
const SCENES = [
  { id: "problem", vo: "Screenshots have always been messy.", lead: 1.4, min: 4.6 },
  { id: "orbit", vo: "Scroll, stitch, crop, blur, retype. Too many separate tools.", lead: 0.4, min: 6.4 },
  { id: "turn", vo: "What if one click could do it all?", lead: 1.1, min: 4.2 },
  { id: "logo", vo: "Meet GoFully. The screenshot studio that stays on your device.", lead: 0.6, min: 6.2 },
  { id: "full", vo: "Click once. GoFully scrolls the page, waits for images, and joins it all into one clean capture.", lead: 1.2, min: 8,
    head: "The whole page, *in one image*", frames: ["full-page-1", "full-page-2", "full-page-3", "full-page-4"], navy: true, focus: "45% 62%" },
  { id: "redact", vo: "Before you capture, Redact page finds emails, cards and keys, and covers them right on the live page.", lead: 1.2, min: 8,
    head: "Hide private details *before* you capture", frames: ["redact-page-1", "redact-page-2", "redact-page-3", "redact-page-4"], focus: "60% 45%" },
  { id: "element", vo: "Grab one element, or draw on the page itself.", lead: 1.2, min: 7,
    head: "Capture *exactly* what matters", frames: ["element-2", "element-3", "draw-2", "draw-3", "draw-4"], focus: "45% 50%" },
  { id: "measure", vo: "Measure gaps, padding and colors, down to the pixel.", lead: 1.2, min: 7,
    head: "Measure any page, *pixel by pixel*", frames: ["measure-2", "measure-3", "measure-4"], focus: "50% 45%" },
  { id: "delay", vo: "Set a short delay, open the menu, and GoFully takes the shot for you.", lead: 1.2, min: 7.4,
    head: "Capture menus and *hover states*", frames: ["delay-1", "delay-2", "delay-3", "delay-4"], focus: "70% 35%" },
  { id: "text", vo: "Copy words straight from pixels, and read QR codes, all on your device.", lead: 1.2, min: 7.4,
    head: "Copy text from *any image*", frames: ["text-2", "text-3", "text-4", "stack-1"], focus: "70% 55%" },
  { id: "edit", vo: "Then mark it up, blur, add steps, and drop it on a clean background. Save as PNG, JPG or PDF.", lead: 1.2, min: 8.4,
    head: "Mark it up. *Share it* ready to go.", frames: ["beautify-1", "beautify-2", "beautify-3", "beautify-4"], focus: "50% 50%" },
  { id: "modes", vo: "Nine ways to capture, all in one popup.", lead: 0.9, min: 5.6 },
  { id: "privacy", vo: "No account. No uploads. Free.", lead: 0.5, min: 4.6 },
  { id: "outro", vo: "GoFully. Add it to Chrome, free.", lead: 0.7, min: 5.6 },
];

// Voice-over: one file per scene, measured so the scene fits it. "kokoro:<voice>" uses the neural
// voice in voice.py, which also transcribes every line back and fails on any misspoken word;
// anything else is a macOS `say` voice.
const voDir = path.join(WORK, "vo");
const stamp = path.join(voDir, "voice.txt");
const want = JSON.stringify([VOICE, SCENES.map((s) => s.vo)]);
if (!fs.existsSync(stamp) || fs.readFileSync(stamp, "utf8") !== want) {
  if (VOICE.startsWith("kokoro:")) {
    const py = process.env.GF_VOICE_PY || path.join(process.env.HOME, "voice ai/.venv/bin/python");
    fs.writeFileSync(path.join(voDir, "lines.json"), JSON.stringify(SCENES.map((s, i) => ({ id: String(i), text: s.vo }))));
    execFileSync(py, [path.join(HERE, "voice.py"), path.join(voDir, "lines.json"), voDir, VOICE.slice(7), process.env.GF_RATE || "0.95"], { stdio: "inherit" });
  } else {
    for (const [i, s] of SCENES.entries()) {
      const aiff = path.join(voDir, `${i}.aiff`);
      execFileSync("say", ["-v", VOICE, "-r", process.env.GF_RATE || "170", "-o", aiff, s.vo]);
      execFileSync("ffmpeg", ["-v", "error", "-y", "-i", aiff, "-ar", "44100", "-ac", "1", path.join(voDir, `${i}.wav`)]);
    }
  }
  fs.writeFileSync(stamp, want);
}
let t = 0;
for (const [i, s] of SCENES.entries()) {
  const wav = path.join(voDir, `${i}.wav`);
  s.voDur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]).toString());
  s.voFile = wav;
  s.start = t;
  s.dur = Math.max(s.min, s.lead + s.voDur + 0.8);
  t += s.dur;
}
const TOTAL = t;

// ─── Animation helpers (absolute times, seeked later) ─────────────────────────
const SFX = [];
const cue = (type, at, gain = 1) => SFX.push({ type, t: +at.toFixed(3), gain });
const a = (name, at, dur, fill = "both", ease = "cubic-bezier(.16,1,.3,1)") => `${name} ${dur}s ${ease} ${at}s 1 normal ${fill}`;
let keyframeCss = "";
let kfId = 0;
const keyframes = (body) => { const n = `k${kfId++}`; keyframeCss += `@keyframes ${n}{${body}}\n`; return n; };
const rnd = (() => { let x = 7; return () => ((x = (x * 16807) % 2147483647) / 2147483647); })();

/** Kinetic headline: words fly in from scattered spots and settle; *word* is the accent. */
function kin(text, at, { size = 76, color = "var(--ink)", accent = "var(--navy)", serif = false, stagger = 0.07 } = {}) {
  const words = text.split(" ");
  let acc = false;
  return `<div class="kin" style="font-size:${size}px;color:${color};${serif ? "font-family:var(--serif);letter-spacing:-.5px;font-weight:400" : ""}">` + words.map((w, i) => {
    if (w.startsWith("*")) acc = true;
    const isAcc = acc;
    if (w.endsWith("*") || w.endsWith("*.") || w.endsWith("*,")) acc = false;
    const clean = w.replace(/\*/g, "");
    const dx = Math.round((rnd() - 0.5) * 170), dy = Math.round((rnd() - 0.5) * 100), sc = (0.75 + rnd() * 0.5).toFixed(2);
    return `<span class="w" style="--dx:${dx}px;--dy:${dy}px;--s:${sc};${isAcc ? `color:${accent};${serif ? "font-style:italic" : ""}` : ""};animation:${a("wIn", at + i * stagger, 1.1)}">${clean}</span>`;
  }).join(" ") + `</div>`;
}

/** Scene shell: blur-and-scale in and out, overlapping the neighbours by 0.3 s. */
function scene(s, inner, { bg = "var(--paper)", cls = "" } = {}) {
  const end = s.start + s.dur;
  return `<section class="scene ${cls}" style="background:${bg};animation:${a("sIn", Math.max(0, s.start - 0.45), 0.9, "both")},${a("sOut", end - 0.45, 0.9, "forwards", "cubic-bezier(.65,0,.35,1)")}">${inner}</section>`;
}

// ─── Scene builders ──────────────────────────────────────────────────────────
const build = {
  problem(s) {
    const t0 = s.start;
    const text = "Screenshots have always been";
    const letters = [...text].map((c, i) => `<span class="ch" style="animation:${a("chIn", t0 + 0.25 + i * 0.035, 0.01, "both", "steps(1)")}">${c === " " ? "&nbsp;" : c}</span>`).join("");
    for (let i = 0; i < text.length; i += 4) cue("key", t0 + 0.25 + i * 0.035, 0.6);
    const tSel = t0 + 0.25 + text.length * 0.035 + 0.15;
    cue("tick", tSel + 0.35);
    cue("riser", t0, 0.7);
    const chips = [["Scroll and stitch", "scroll", -620, -300], ["Crop by hand", "region", 560, -310], ["Blur in Paint", "blur", -700, 120],
      ["Retype the text", "keyboard", 640, 140], ["Find the file", "search", -260, 330], ["Hide the email", "lock", 320, 340]];
    const chipHtml = chips.map(([label, ic, x, y], i) => {
      const at = t0 + 1.9 + i * 0.22; cue("pop", at, 0.5);
      const drift = keyframes(`from{transform:translate(${x}px,${y}px)}to{transform:translate(${x + (rnd() - 0.5) * 60}px,${y + (rnd() - 0.5) * 40}px)}`);
      return `<div class="chip" style="animation:${a("pIn", at, 0.6)},${a(drift, at, s.dur, "both", "ease-in-out")}">${icon(ic)}<span>${label}</span><em>${["12 min", "Manual", "3 apps", "Again", "Lost", "Missed"][i]}</em></div>`;
    }).join("");
    return scene(s, `<div class="center"><div class="type">${letters}&nbsp;<span class="sel" style="--at:${tSel}s"><i style="animation:${a("selIn", tSel, 0.45)}"></i><b>messy</b><u style="animation:${a("fadeIn", tSel + 0.3, 0.2)}"></u><u class="r" style="animation:${a("fadeIn", tSel + 0.3, 0.2)}"></u></span></div></div>${chipHtml}`);
  },
  orbit(s) {
    const t0 = s.start;
    cue("whoosh", t0 - 0.2, 0.7);
    const rings = [[260, ["region", "blur", "text-ocr"]], [400, ["pdf", "image", "edit", "copy"]], [540, ["download", "keyboard", "search", "camera", "palette"]]];
    const html = rings.map(([r, icons], ri) => {
      const spin = keyframes(`from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(${ri % 2 ? -60 : 60}deg)}`);
      const items = icons.map((ic, i) => {
        const ang = (i / icons.length) * 360 + ri * 25; const at = t0 + 0.4 + ri * 0.25 + i * 0.12; cue("pop", at, 0.35);
        const counter = keyframes(`from{transform:translate(-50%,-50%) rotate(${-ang}deg)}to{transform:translate(-50%,-50%) rotate(${-ang - (ri % 2 ? -60 : 60)}deg)}`);
        return `<div class="orb" style="transform:rotate(${ang}deg) translate(${r / 2}px)"><div class="orb-i" style="animation:${a("pIn", at, 0.5)},${a(counter, t0, s.dur + 0.6, "both", "linear")}">${icon(ic)}</div></div>`;
      }).join("");
      return `<div class="ring" style="width:${r}px;height:${r}px;animation:${a("ringIn", t0 + ri * 0.15, 0.8)},${a(spin, t0, s.dur + 0.6, "both", "linear")}">${items}</div>`;
    }).join("");
    const swap = t0 + 2.4;
    return scene(s, `<div class="rings">${html}<div class="ring-label"><span style="animation:${a("fadeOut", swap, 0.3, "forwards")}">Too many<br><b>steps</b></span><span class="alt" style="animation:${a("fadeIn", swap + 0.2, 0.4)}">Too many<br><b>separate tools</b></span></div></div>`);
  },
  turn(s) {
    const t0 = s.start;
    cue("whoosh", t0 - 0.2, 0.6); cue("tick", t0 + 0.3); cue("tick", t0 + 1.3);
    return scene(s, `<div class="center">
      <div class="box" style="animation:${a("boxIn", t0 + 0.2, 0.5)},${a("fadeOut", t0 + 1.05, 0.25, "forwards")}"><span>But...</span></div>
      <div class="box abs" style="animation:${a("boxIn", t0 + 1.25, 0.6)}"><span>What if <b>one click</b> did it all?</span></div></div>`);
  },
  logo(s) {
    const t0 = s.start;
    cue("whoosh", t0 - 0.2, 0.8); cue("hit", t0 + 0.45, 0.5); cue("chime", t0 + 0.55, 0.9); cue("sparkle", t0 + 1.0, 0.6);
    return scene(s, `<div class="center col">
      <div class="lockup"><span class="tile" style="animation:${a("tileIn", t0 + 0.2, 0.9, "both", "cubic-bezier(.3,1.5,.5,1)")}"><img src="${LOGO}"></span>
      <span class="word" style="animation:${a("wordIn", t0 + 0.6, 0.8)}">GoFully</span></div>
      <div style="margin-top:28px">${kin("The screenshot studio that *stays on your device*", t0 + 1.6, { size: 46, color: "var(--ink-2)", stagger: 0.06 })}</div></div>`);
  },
  feature(s) {
    const t0 = s.start, end = s.start + s.dur;
    cue("whoosh", t0 - 0.2, 0.7);
    const navy = !!s.navy;
    const up = t0 + 1.25;
    cue("pop", up + 0.2, 0.6);
    const n = s.frames.length;
    const first = up + 0.3, span = end - 0.5 - first;
    const imgs = s.frames.map((f, i) => {
      const at = first + (i * span) / n;
      if (i > 0) cue(s.id === "delay" && i < 3 ? "beep" : i === n - 1 ? "shutter" : "click", at, 0.7);
      return `<img src="${F(f)}" style="animation:${a("xfade", i === 0 ? 0 : at - 0.15, i === 0 ? 0.01 : 0.6, "both", "cubic-bezier(.45,0,.25,1)")}">`;
    }).join("");
    const push = keyframes(`0%{transform:scale(1)}35%{transform:scale(1.1)}75%{transform:scale(1.1)}100%{transform:scale(1.04)}`);
    return scene(s, `
      <div class="hwrap" style="animation:${a("hUp", up, 1.2, "forwards")}">${kin(s.head, t0 + 0.05, { size: 84, serif: true, color: navy ? "#fff" : "var(--ink)", accent: navy ? "var(--sky)" : "var(--navy)" })}</div>
      <div class="device" style="animation:${a("dUp", up, 1.3)}"><div class="cam" style="transform-origin:${s.focus};animation:${a(push, up + 0.9, end - up - 0.6, "both", "cubic-bezier(.45,0,.25,1)")}">${imgs}</div></div>`,
      { bg: navy ? "radial-gradient(120% 90% at 20% 0%, #0b5a9c 0%, #014073 55%, #012c50 100%)" : "var(--paper)" });
  },
  modes(s) {
    const t0 = s.start;
    cue("whoosh", t0 - 0.2, 0.6);
    const modes = [["full-page", "Full page"], ["visible", "Visible area"], ["region", "Selected area"], ["scrolling", "Scrolling area"], ["element", "Element"],
      ["draw", "Draw on page"], ["text-ocr", "Capture text"], ["auto-redact", "Redact page"], ["ruler", "Measure"]];
    const tiles = modes.map(([ic, label], i) => {
      const at = t0 + 0.9 + i * 0.12; cue("pop", at, 0.45);
      const from = keyframes(`from{opacity:0;transform:translate(${Math.round((rnd() - 0.5) * 1400)}px,${Math.round((rnd() - 0.5) * 900)}px) rotate(${Math.round((rnd() - 0.5) * 60)}deg) scale(.6);filter:blur(6px)}to{opacity:1;transform:none;filter:none}`);
      return `<div class="mode" style="animation:${a(from, at, 0.8)}"><span>${icon(ic)}</span>${label}</div>`;
    }).join("");
    cue("tick", t0 + 0.9 + 9 * 0.12 + 0.5);
    return scene(s, `<div class="center col"><div style="margin-bottom:44px">${kin("Nine ways to capture, *all in one popup*", t0 + 0.05, { size: 68, serif: true })}</div><div class="modes">${tiles}</div></div>`);
  },
  privacy(s) {
    const t0 = s.start;
    cue("whoosh", t0 - 0.2, 0.6);
    const words = ["No account.", "No uploads.", "Free."];
    const html = words.map((w, i) => { const at = t0 + 0.45 + i * 0.75; cue("hit", at, 0.8); return `<span class="stamp${i === 2 ? " acc" : ""}" style="animation:${a("stamp", at, 0.45, "both", "cubic-bezier(.2,1.4,.4,1)")}">${w}</span>`; }).join("");
    cue("tick", t0 + 2.8);
    return scene(s, `<div class="center col"><div class="lock" style="animation:${a("pIn", t0 + 0.2, 0.5)}">${icon("shield")}</div><div class="stamps">${html}</div></div>`,
      { bg: "radial-gradient(120% 90% at 50% 0%, #0b5a9c 0%, #014073 55%, #012c50 100%)" });
  },
  outro(s) {
    const t0 = s.start;
    cue("whoosh", t0 - 0.2, 0.7); cue("chime", t0 + 0.4, 1);
    const site = "gofully-extension.vercel.app";
    const typed = [...site].map((c, i) => `<span class="ch" style="animation:${a("chIn", t0 + 2.2 + i * 0.03, 0.01, "both", "steps(1)")}">${c}</span>`).join("");
    return scene(s, `<div class="center col">
      <div class="lockup"><span class="tile" style="animation:${a("tileIn", t0 + 0.1, 0.8, "both", "cubic-bezier(.3,1.5,.5,1)")}"><img src="${LOGO}"></span><span class="word" style="animation:${a("wordIn", t0 + 0.45, 0.7)}">GoFully</span></div>
      <div style="margin-top:22px">${kin("The screenshot studio that *stays on your device.*", t0 + 0.9, { size: 44, color: "var(--ink-2)" })}</div>
      <div class="cta" style="animation:${a("pIn", t0 + 1.6, 0.5)},${a("pulse", t0 + 2.4, 0.8)}"><img src="${LOGO}">Add to Chrome, it's free</div>
      <div class="site">${typed}</div></div>`);
  },
};

const scenesHtml = SCENES.map((s) => (build[s.id] || build.feature)(s)).join("\n");

// ─── The page ────────────────────────────────────────────────────────────────
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Inter"; font-weight: 100 900; src: url(${url("dist/ds/fonts/inter-latin-wght-normal.woff2")}) format("woff2"); }
@font-face { font-family: "Serif"; font-weight: 400; src: url(${url("dist/ds/fonts/instrument-serif-latin-400-normal.woff2")}) format("woff2"); }
:root { --navy:#014073; --sky:#6AB0FF; --ink:#1A1A19; --ink-2:#5E5D58; --paper:#FFFFFF; --canvas:#FAF9F7; --line:#E3E2DE; --tint:#E8F3FF; --serif:"Serif", Georgia, serif; }
*, *::before, *::after { box-sizing: border-box; corner-shape: squircle; }
* { animation-play-state: paused !important; }
html, body { margin:0; width:1920px; height:1080px; overflow:hidden; background:#fff; font-family:"Inter", sans-serif; -webkit-font-smoothing:antialiased; color:var(--ink); }
.scene { position:absolute; inset:0; overflow:hidden; }
.center { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; }
.col { flex-direction:column; }
.kin { text-align:center; line-height:1.12; font-weight:500; letter-spacing:-1px; max-width:1500px; }
.w { display:inline-block; }
.type { font-size:72px; font-weight:500; letter-spacing:-1.5px; display:flex; align-items:center; }
.ch { display:inline-block; }
.sel { position:relative; display:inline-block; padding:0 6px; }
.sel i { position:absolute; inset:-4px 0; background:rgba(106,176,255,.32); transform-origin:left; border-radius:6px; }
.sel b { position:relative; font-weight:500; }
.sel u { position:absolute; left:-2px; top:-14px; width:4px; height:calc(100% + 24px); background:var(--sky); border-radius:2px; }
.sel u::before { content:""; position:absolute; left:-5px; top:-8px; width:14px; height:14px; border-radius:50%; corner-shape:round; background:var(--sky); }
.sel u.r { left:auto; right:-2px; top:auto; bottom:-14px; }
.sel u.r::before { top:auto; bottom:-8px; }
.chip { position:absolute; left:50%; top:50%; margin:-24px 0 0 -130px; display:flex; align-items:center; gap:12px; height:52px; padding:0 14px 0 12px; border-radius:14px; background:#fff; border:1px solid var(--line); box-shadow:0 14px 30px -14px rgba(26,26,25,.25); font-size:19px; font-weight:500; white-space:nowrap; }
.chip svg { width:22px; height:22px; color:var(--navy); }
.chip em { font-style:normal; font-size:15px; color:#B3261E; background:#FBE6E4; padding:3px 9px; border-radius:999px; }
.rings { position:absolute; inset:0; }
.ring { position:absolute; left:50%; top:50%; border:3px solid var(--ink); border-radius:50%; corner-shape:round; }
.orb { position:absolute; left:50%; top:50%; width:0; height:0; }
.orb-i { position:absolute; width:62px; height:62px; border-radius:18px; background:#fff; border:1px solid var(--line); box-shadow:0 10px 24px -10px rgba(26,26,25,.3); display:grid; place-items:center; color:var(--navy); }
.orb-i svg { width:30px; height:30px; }
.ring-label { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); text-align:center; font-size:26px; line-height:1.2; color:var(--ink-2); width:240px; height:80px; }
.ring-label span { position:absolute; inset:0; display:flex; flex-direction:column; justify-content:center; }
.ring-label b { color:var(--ink); font-size:34px; font-weight:600; }
.box { position:relative; padding:18px 30px; border:2px solid var(--ink); font-size:64px; font-weight:500; letter-spacing:-1px; background:#fff; }
.box b { color:var(--navy); font-weight:600; }
.box::before, .box::after { content:""; position:absolute; width:14px; height:14px; background:var(--sky); }
.box::before { left:-8px; top:-8px; } .box::after { right:-8px; bottom:-8px; }
.box.abs { position:absolute; }
.lockup { display:flex; align-items:center; gap:28px; }
.tile { width:150px; height:150px; border-radius:40px; background:#fff; border:1px solid var(--line); box-shadow:0 30px 60px -24px rgba(1,64,115,.45); display:grid; place-items:center; }
.tile img { width:100px; height:100px; }
.word { font-size:132px; font-weight:700; letter-spacing:-4px; color:var(--navy); }
.hwrap { position:absolute; left:0; right:0; top:50%; transform:translateY(-50%); display:flex; justify-content:center; z-index:2; }
.device { position:absolute; left:50%; top:232px; width:1300px; height:853px; margin-left:-650px; border-radius:26px; overflow:hidden; background:var(--canvas); box-shadow:0 50px 100px -40px rgba(1,30,60,.45), 0 4px 14px rgba(26,26,25,.08); }
.cam { position:absolute; inset:0; }
.cam img { position:absolute; inset:0; width:100%; height:100%; }
.modes { display:grid; grid-template-columns:repeat(3, 330px); gap:18px; }
.mode { display:flex; align-items:center; gap:16px; height:84px; padding:0 20px; border-radius:20px; background:#fff; border:1px solid var(--line); box-shadow:0 18px 36px -20px rgba(26,26,25,.3); font-size:25px; font-weight:600; }
.mode span { width:52px; height:52px; border-radius:14px; background:var(--tint); color:var(--navy); display:grid; place-items:center; }
.mode svg { width:28px; height:28px; }
.lock { width:110px; height:110px; border-radius:30px; background:rgba(255,255,255,.12); color:#fff; display:grid; place-items:center; margin-bottom:40px; }
.lock svg { width:56px; height:56px; }
.stamps { display:flex; gap:40px; font-family:var(--serif); font-size:110px; color:#fff; letter-spacing:-1px; }
.stamp.acc { color:var(--sky); font-style:italic; }
.cta { margin-top:46px; display:flex; align-items:center; gap:14px; height:76px; padding:0 34px 0 18px; border-radius:22px; background:var(--navy); color:#fff; font-size:28px; font-weight:600; box-shadow:0 24px 50px -20px rgba(1,64,115,.6); }
.cta img { width:44px; height:44px; background:#fff; border-radius:12px; padding:5px; }
.site { margin-top:26px; font-size:24px; color:var(--ink-2); letter-spacing:.3px; height:30px; }

@keyframes sIn { from { opacity:0; filter:blur(18px); transform:scale(1.05) translateY(20px); } to { opacity:1; filter:blur(0); transform:none; } }
@keyframes sOut { from { opacity:1; filter:blur(0); transform:none; } to { opacity:0; filter:blur(18px); transform:scale(.96) translateY(-20px); } }
@keyframes wIn { from { opacity:0; transform:translate(var(--dx),var(--dy)) scale(var(--s)); filter:blur(12px); } 60% { opacity:1; } to { opacity:1; transform:none; filter:blur(0); } }
@keyframes xfade { from { opacity:0; filter:blur(6px); } to { opacity:1; filter:blur(0); } }
@keyframes chIn { from { opacity:0; } to { opacity:1; } }
@keyframes selIn { from { transform:scaleX(0); } to { transform:scaleX(1); } }
@keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
@keyframes fadeOut { from { opacity:1; } to { opacity:0; } }
@keyframes pIn { from { opacity:0; transform:scale(.6); filter:blur(6px); } to { opacity:1; transform:none; filter:none; } }
@keyframes ringIn { from { opacity:0; scale:.6; } to { opacity:1; scale:1; } }
@keyframes boxIn { from { opacity:0; transform:scale(.85); filter:blur(8px); } to { opacity:1; transform:none; filter:none; } }
@keyframes tileIn { from { opacity:0; transform:scale(.2) rotate(-25deg); } to { opacity:1; transform:none; } }
@keyframes wordIn { from { opacity:0; clip-path:inset(0 100% 0 0); transform:translateX(-30px); } to { opacity:1; clip-path:inset(0 0 0 0); transform:none; } }
@keyframes hUp { from { transform:translateY(-50%); } to { transform:translateY(calc(-50% - 420px)) scale(.66); } }
@keyframes dUp { from { opacity:0; transform:translateY(700px) scale(.92); } to { opacity:1; transform:none; } }
@keyframes stamp { from { opacity:0; transform:scale(1.6); filter:blur(8px); } to { opacity:1; transform:none; filter:none; } }
@keyframes pulse { 0%,100% { transform:scale(1); } 40% { transform:scale(1.06); } }
${keyframeCss}
</style></head><body>${scenesHtml}</body></html>`;
fs.writeFileSync(path.join(WORK, "video.html"), html);
fs.writeFileSync(path.join(WORK, "timeline.json"), JSON.stringify({
  total: TOTAL, fps: FPS,
  vo: SCENES.map((s) => ({ file: s.voFile, t: +(s.start + s.lead).toFixed(3), dur: s.voDur })),
  sfx: SFX.filter((c) => c.t >= 0 && c.t < TOTAL).sort((x, y) => x.t - y.t),
}, null, 1));
console.log(`timeline: ${SCENES.length} scenes, ${TOTAL.toFixed(1)} s, ${SFX.length} sound cues`);
SCENES.forEach((s) => console.log(`  ${s.start.toFixed(1).padStart(6)}  ${s.id}`));

// ─── Render ──────────────────────────────────────────────────────────────────
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(pathToFileURL(path.join(WORK, "video.html")).href);
await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
const seek = (sec) => page.evaluate((ms) => { for (const an of document.getAnimations()) an.currentTime = ms; }, sec * 1000);

if (stillAt !== null) {
  for (const at of stillAt) {
    await seek(at);
    await page.screenshot({ path: path.join(WORK, `still-${at}.png`) });
  }
  console.log("wrote", stillAt.length, "stills to", WORK);
  await browser.close();
  process.exit(0);
}

const framesDir = path.join(WORK, "frames");
const count = Math.ceil(TOTAL * FPS);
const audioOnly = process.argv.includes("--audio-only") && fs.existsSync(path.join(framesDir, `${String(count - 1).padStart(5, "0")}.jpg`));
if (!audioOnly) {
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir);
  for (let f = 0; f < count; f++) {
    await seek(f / FPS);
    await page.screenshot({ path: path.join(framesDir, `${String(f).padStart(5, "0")}.jpg`), type: "jpeg", quality: 92 });
    if (f % 300 === 0) console.log(`frame ${f}/${count}`);
  }
} else console.log("audio only: reusing", count, "frames");
await browser.close();

execFileSync("python3", [path.join(HERE, "audio.py"), path.join(WORK, "timeline.json"), path.join(WORK, "mix.wav")], { stdio: "inherit" });
const out = path.join(OUT, "gofully-launch.mp4");
execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(FPS), "-i", path.join(framesDir, "%05d.jpg"), "-i", path.join(WORK, "mix.wav"),
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], { stdio: "inherit" });
console.log("wrote", path.relative(ROOT, out));
