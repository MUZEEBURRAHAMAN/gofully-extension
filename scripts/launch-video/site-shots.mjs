// Website before and after for the rebrand film: the hero at 1440 x 900 and the top 3,600 px of the page, at 2x.
// Usage: node scripts/launch-video/site-shots.mjs <url> <out-prefix>
import { chromium } from "@playwright/test";
const [url, out] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await p.goto(url, { waitUntil: "networkidle", timeout: 60000 });
// Hide the Next.js dev badge when shooting a local dev server.
await p.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
await p.waitForTimeout(1500);
// Scroll through once so lazy and reveal-on-scroll sections render, then back to the top.
for (let y = 0; y < 3600; y += 600) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(250); }
await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800);
await p.screenshot({ path: `${out}-hero.png` });
await p.screenshot({ path: `${out}-tall.png`, fullPage: true, clip: { x: 0, y: 0, width: 1440, height: 3600 } });
await b.close();
console.log("ok", url);
