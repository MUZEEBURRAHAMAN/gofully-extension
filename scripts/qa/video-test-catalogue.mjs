// Builds docs/qa/video-test-catalogue.md from the video spec files, so the catalogue of automated
// cases always matches the code. Run: node scripts/qa/video-test-catalogue.mjs
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { resolve, dirname, basename } from "path";
import { fileURLToPath } from "url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const specs = [
  ["tests/unit/video-compose.spec.ts", "Edit model, time mapping, canvas sizes, zoom easing, time labels (unit)"],
  ["tests/e2e/29-video-popup.spec.ts", "Popup: Image / Video tab"],
  ["tests/e2e/30-video-recorder.spec.ts", "Recorder: setup, recording, failures"],
  ["tests/e2e/31-video-studio-timeline.spec.ts", "Studio: playback, timeline editing, timeline zoom, menus"],
  ["tests/e2e/32-video-studio-inspector.spec.ts", "Studio: inspector (styles, canvas, frame, camera, zoom, audio, folding)"],
  ["tests/e2e/33-video-studio-item-pages.spec.ts", "Studio: zoom page and clip page"],
  ["tests/e2e/34-video-studio-export.spec.ts", "Studio: export"],
  ["tests/e2e/35-video-library-persistence.spec.ts", "Library and saving"],
  ["tests/e2e/36-video-a11y-robustness.spec.ts", "Accessibility, keyboard, layout, robustness"],
];

const rows = [];
let total = 0;
const out = [
  "# Video features: automated test catalogue",
  "",
  "Generated from the spec files by `scripts/qa/video-test-catalogue.mjs`. Do not edit by hand; change the tests and run the script again.",
  "",
  "Run everything with `npm run test:video` (needs a fresh `node build.mjs`). Loops over values (several canvas sizes, speeds, modes) run as one row here but as separate tests.",
  "",
];
for (const [file, title] of specs) {
  const src = readFileSync(resolve(root, file), "utf8");
  const cases = [...src.matchAll(/test\(\s*[`"]((?:UT|TC)-VID-[A-Z0-9-]+\.?[0-9]*)\s([^`"]+)[`"]/g)].map((m) => [m[1], m[2].replace(/\$\{[^}]+\}/g, "…")]);
  total += cases.length;
  rows.push([title, file, cases.length]);
  out.push(`## ${title}`, "", `\`${file}\` · ${cases.length} cases`, "", "| ID | Case |", "|---|---|");
  for (const [id, t] of cases) out.push(`| ${id} | ${t.replace(/\|/g, "\\|")} |`);
  out.push("");
}
out.splice(6, 0, "| Area | File | Cases |", "|---|---|---|", ...rows.map(([t, f, n]) => `| ${t} | \`${basename(f)}\` | ${n} |`), `| **Total** | | **${total}** |`, "");
mkdirSync(resolve(root, "docs/qa"), { recursive: true });
writeFileSync(resolve(root, "docs/qa/video-test-catalogue.md"), out.join("\n"));
console.log(`${total} case definitions written to docs/qa/video-test-catalogue.md`);
