// The site's default link preview (public/og-image.png, 1200 × 630), drawn from the same HTML mockups as the site.
// Needs the dev server on :3000 and Google Chrome. Usage: node scripts/site-shots/og-image.mjs [out.png]
import { chromium } from "playwright-core";

const out = process.argv[2] ?? "public/og-image.png";
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
await page.goto("http://localhost:3000/features/full-page-screenshot", { waitUntil: "networkidle" });
await page.evaluate(async () => {
  const shot = document.querySelectorAll('[role="img"][class*="fit"]')[1].cloneNode(true);
  document.body.replaceChildren();
  document.body.style.margin = "0";
  const card = document.createElement("div");
  card.style.cssText = `width:1200px;height:630px;box-sizing:border-box;display:grid;grid-template-columns:430px 1fr;align-items:center;gap:36px;padding:0 0 0 64px;overflow:hidden;font-family:var(--gf-font-sans);color:var(--gf-text);
    background:radial-gradient(55% 70% at 8% 0%, color-mix(in srgb, var(--gf-sky) 45%, transparent), transparent 70%),radial-gradient(50% 60% at 100% 10%, var(--gf-tint-lilac-bg), transparent 70%),radial-gradient(60% 60% at 70% 100%, var(--gf-tint-peach-bg), transparent 70%),linear-gradient(180deg, var(--gf-tint-blue-bg), var(--gf-accent-tint));`;
  card.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:22px">
      <div style="display:flex;align-items:center;gap:12px;font:700 30px/1 var(--gf-font-display);letter-spacing:-0.02em;color:var(--gf-brand)">
        <img src="/brand/gofully-symbol.png" width="48" height="48" alt="">GoFully</div>
      <div style="font:700 50px/1.05 var(--gf-font-display);letter-spacing:-0.035em">Screenshots and screen recordings, <span style="color:var(--gf-text-3)">on your device.</span></div>
      <div style="font:500 21px/1.45 var(--gf-font-sans);color:var(--gf-text-2)">Full page capture, recording, editing and redaction in one free Chrome extension.</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${["Free", "No account", "No watermark"].map((t) => `<span style="padding:7px 14px;border-radius:999px;background:var(--gf-bg-surface);border:1px solid var(--gf-border);font:600 16px/1 var(--gf-font-sans);color:var(--gf-brand)">${t}</span>`).join("")}</div>
      <div style="font:600 18px/1 var(--gf-font-sans);color:var(--gf-link)">gofully.app</div>
    </div>
    <div style="width:700px;margin-right:-6px"></div>`;
  card.lastElementChild.append(shot);
  shot.style.borderRadius = "18px";
  document.body.append(card);
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
});
await page.waitForTimeout(400);
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
console.log("wrote", out);
