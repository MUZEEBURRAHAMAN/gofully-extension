// Crops the landing screenshots to the browser window itself (no beige margin, no baked-in shadow),
// so the website frames them on its own stage. Writes public/landing/win/<name>.webp.
// Every shot from scripts/landing-shots/shoot.mjs draws the window at the same place: its 1px
// border runs from (80, 81) to (2478, 1598) in the 2560 x 1680 image.
// Run after shoot.mjs: node scripts/landing-shots/crop-windows.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const NAMES = ["full-page-2", "full-page-3", "record-1", "record-2", "record-3", "record-5", "redact-page-2", "redact-page-3",
  "measure-3", "measure-4", "text-3", "delay-3", "stack-1", "draw-3", "element-2", "record-4", "draw-1", "text-4"];
const BOX = { left: 80, top: 81, width: 2399, height: 1518 };
mkdirSync("public/landing/win", { recursive: true });

for (const n of NAMES) {
  await sharp(`public/landing/${n}.webp`).extract(BOX).webp({ quality: 88 }).toFile(`public/landing/win/${n}.webp`);
}
console.log(`cropped ${NAMES.length}`);

// Close-ups (16:10) of the part that matters, so the interface can still be read at card and phone sizes.
// [left, top, width] inside the cropped window above. Writes public/landing/close/<name>.webp.
const CLOSE = {
  "full-page-2": [599, 260, 1800], "full-page-3": [0, 350, 1869], "record-1": [999, 280, 1400], "record-2": [500, 360, 1400],
  "record-3": [0, 360, 1852], "record-4": [370, 400, 1690], "record-5": [799, 360, 1600], "draw-1": [0, 360, 1850],
  "draw-3": [399, 268, 2000], "redact-page-2": [200, 144, 2199], "redact-page-3": [200, 144, 2199], "measure-3": [399, 268, 2000],
  "measure-4": [399, 268, 2000], "element-2": [420, 360, 1280], "text-3": [499, 300, 1899], "text-4": [919, 600, 1440],
  "delay-3": [550, 310, 1849], "stack-1": [599, 360, 1800],
};
mkdirSync("public/landing/close", { recursive: true });
for (const [n, [left, top, width]] of Object.entries(CLOSE)) {
  await sharp(`public/landing/win/${n}.webp`).extract({ left, top, width, height: Math.round(width / 1.6) }).webp({ quality: 88 }).toFile(`public/landing/close/${n}.webp`);
}
console.log(`close-ups ${Object.keys(CLOSE).length}`);
