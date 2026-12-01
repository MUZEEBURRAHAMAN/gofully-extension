import { execSync } from "child_process";
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { build } from "vite";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dist = resolve(__dirname, "dist");

// Step 1: Run main Vite build (ES modules: service-worker, popup, settings, editor)
console.log("Step 1: Building ES module entries...");
execSync("npx vite build", { stdio: "inherit", cwd: __dirname });

// Step 2: Build content scripts as IIFE (no imports, self-contained)
console.log("Step 2: Building content scripts as IIFE...");
const contentScripts = [
  "page-analyzer",
  "sticky-manager",
  "lazy-loader",
  "result-bar",
  "region-selector",
  "scrolling-area-ui",
  "ocr-overlay",
  "live-annotate",
  "pin-overlay",
  "element-picker",
  "measure-overlay",
  "live-redact",
  "rec-tracker",
];

for (const name of contentScripts) {
  await build({
    configFile: false,
    // configFile: false means vite.config.ts's publicDir: false doesn't
    // apply here — without repeating it, each of these 7 separate builds
    // would independently re-copy the whole (shared, Next.js) public/
    // folder into dist/ on its own.
    publicDir: false,
    build: {
      outDir: dist,
      emptyOutDir: false,
      write: true,
      rollupOptions: {
        input: resolve(__dirname, `src/content/${name}.ts`),
        output: {
          entryFileNames: `${name}.js`,
          format: "iife",
          name: `SnapForge_${name.replace(/-/g, "_")}`,
        },
      },
      target: "esnext",
      minify: false,
      sourcemap: false,
    },
  });
}

// Step 3: Copy manifest.json & SEO files
console.log("Step 3: Copying manifest.json, robots.txt, sitemap.xml...");
cpSync(resolve(__dirname, "manifest.json"), resolve(dist, "manifest.json"));

if (existsSync(resolve(__dirname, "public/robots.txt"))) {
  cpSync(resolve(__dirname, "public/robots.txt"), resolve(dist, "robots.txt"));
}
if (existsSync(resolve(__dirname, "public/sitemap.xml"))) {
  cpSync(resolve(__dirname, "public/sitemap.xml"), resolve(dist, "sitemap.xml"));
}
if (existsSync(resolve(__dirname, "_locales"))) {
  cpSync(resolve(__dirname, "_locales"), resolve(dist, "_locales"), { recursive: true });
}
// gofully-wordmark(-dark).png were previously copied here too, but nothing
// in popup/editor/settings/help.html references them — they're the
// website's Open Graph images, not used by the extension. Dropped to keep
// the Chrome Web Store upload from carrying 1.15MB of dead weight.

// Step 4: Copy assets (icons)
console.log("Step 4: Copying assets...");
mkdirSync(resolve(dist, "assets"), { recursive: true });
for (const size of ["16", "32", "48", "128"]) {
  cpSync(
    resolve(__dirname, `assets/icon-${size}.png`),
    resolve(dist, `assets/icon-${size}.png`)
  );
}
if (existsSync(resolve(__dirname, "assets/shutter.mp3"))) {
  cpSync(
    resolve(__dirname, "assets/shutter.mp3"),
    resolve(dist, "assets/shutter.mp3")
  );
}
if (existsSync(resolve(__dirname, "assets/Archivo.woff2"))) {
  cpSync(
    resolve(__dirname, "assets/Archivo.woff2"),
    resolve(dist, "assets/Archivo.woff2")
  );
}
for (const name of ["gofully-symbol.png", "onboarding-ocr.jpg", "onboarding-editor.jpg", "onboarding-export.jpg"]) {
  if (existsSync(resolve(__dirname, `assets/${name}`))) {
    cpSync(resolve(__dirname, `assets/${name}`), resolve(dist, `assets/${name}`));
  }
}

// Copy local Tesseract OCR assets
if (existsSync(resolve(__dirname, "node_modules/tesseract.js/dist/worker.min.js"))) {
  cpSync(
    resolve(__dirname, "node_modules/tesseract.js/dist/worker.min.js"),
    resolve(dist, "assets/tesseract-worker.min.js")
  );
}
// OCR engine: the plain loader plus the separate .wasm binary. Not tesseract-core.wasm.js, which inlines
// the WebAssembly as one 4.6 MB base64 line that Chrome Web Store review can read as concealed code.
for (const file of ["tesseract-core.js", "tesseract-core.wasm"]) {
  if (existsSync(resolve(__dirname, `node_modules/tesseract.js-core/${file}`))) {
    cpSync(resolve(__dirname, `node_modules/tesseract.js-core/${file}`), resolve(dist, `assets/${file}`));
  }
}
for (const lang of ["eng", "spa", "fra", "deu", "por", "chi_sim"]) {
  if (existsSync(resolve(__dirname, `assets/${lang}.traineddata.gz`))) {
    cpSync(
      resolve(__dirname, `assets/${lang}.traineddata.gz`),
      resolve(dist, `assets/${lang}.traineddata.gz`)
    );
  }
}

// Step 5: Copy HTML files (popup, editor, settings, offscreen)
console.log("Step 5: Copying HTML files...");

// Popup HTML — replace .ts script reference with .js
const popupHtml = readFileSync(resolve(__dirname, "src/popup/popup.html"), "utf8");
const popupFixed = popupHtml.replace(
  /<script\s+src="popup\.ts"\s+type="module"><\/script>/,
  '<script type="module" src="popup.js"></script>'
);
writeFileSync(resolve(dist, "popup.html"), popupFixed);

// Editor HTML — replace .ts script reference with .js
const editorHtml = readFileSync(resolve(__dirname, "src/editor/editor.html"), "utf8");
const editorFixed = editorHtml.replace(
  /src="canvas-editor\.ts"/,
  'src="canvas-editor.js"'
);
writeFileSync(resolve(dist, "editor.html"), editorFixed);

// Settings HTML — replace .ts script reference with .js
const settingsHtml = readFileSync(resolve(__dirname, "src/settings/settings.html"), "utf8");
const settingsFixed = settingsHtml.replace(
  /<script\s+src="settings\.ts"\s+type="module"><\/script>/,
  '<script type="module" src="settings.js"></script>'
);
writeFileSync(resolve(dist, "settings.html"), settingsFixed);

// Help HTML — replace .ts script reference with .js
const helpHtml = readFileSync(resolve(__dirname, "src/help/help.html"), "utf8");
const helpFixed = helpHtml.replace(
  /<script\s+src="help\.ts"\s+type="module"><\/script>/,
  '<script type="module" src="help.js"></script>'
);
writeFileSync(resolve(dist, "help.html"), helpFixed);

// Offscreen HTML — replace .ts script reference with .js
const offscreenHtml = readFileSync(resolve(__dirname, "src/offscreen/offscreen.html"), "utf8");
const offscreenFixed = offscreenHtml.replace(
  /<script\s+src="canvas-stitcher\.ts"\s+type="module"><\/script>/,
  '<script type="module" src="offscreen.js"></script>'
);
writeFileSync(resolve(dist, "offscreen.html"), offscreenFixed);

// Welcome HTML — replace .ts script reference with .js
const welcomeHtml = readFileSync(resolve(__dirname, "src/welcome/welcome.html"), "utf8");
const welcomeFixed = welcomeHtml.replace(
  /<script\s+src="welcome\.ts"\s+type="module"><\/script>/,
  '<script type="module" src="welcome.js"></script>'
);
writeFileSync(resolve(dist, "welcome.html"), welcomeFixed);

// Review HTML — replace .ts script reference with .js
const reviewHtml = readFileSync(resolve(__dirname, "src/review/review.html"), "utf8");
const reviewFixed = reviewHtml.replace(
  /<script\s+type="module"\s+src="review\.ts"><\/script>/,
  '<script type="module" src="review.js"></script>'
);
writeFileSync(resolve(dist, "review.html"), reviewFixed);

// Guide HTML — replace .ts script reference with .js
const guideHtml = readFileSync(resolve(__dirname, "src/guide/guide.html"), "utf8");
const guideFixed = guideHtml.replace(
  /<script\s+type="module"\s+src="guide\.ts"><\/script>/,
  '<script type="module" src="guide.js"></script>'
);
writeFileSync(resolve(dist, "guide.html"), guideFixed);

// Video: recorder and studio pages
for (const page of ["recorder", "studio"]) {
  const html = readFileSync(resolve(__dirname, `src/video/${page}.html`), "utf8");
  writeFileSync(
    resolve(dist, `${page}.html`),
    html.replace(new RegExp(`<script\\s+src="${page}\\.ts"\\s+type="module"><\\/script>`), `<script type="module" src="${page}.js"></script>`)
  );
}

// Step 6: Design system (Figma "GoFully DS v2"): tokens, components, fonts, icons
console.log("Step 6: Design system...");
execSync("node scripts/ds-build.mjs", { stdio: "inherit", cwd: __dirname });
mkdirSync(resolve(dist, "ds/fonts"), { recursive: true });
for (const f of ["tokens.css", "components.css", "chrome-stub.js"]) {
  cpSync(resolve(__dirname, `src/ui/ds/${f}`), resolve(dist, `ds/${f}`));
}
for (const [pkg, file] of [
  ["@fontsource-variable/inter", "inter-latin-wght-normal.woff2"],
  ["@fontsource-variable/inter", "inter-latin-ext-wght-normal.woff2"],
  ["@fontsource/instrument-serif", "instrument-serif-latin-400-normal.woff2"],
]) {
  cpSync(resolve(__dirname, `node_modules/${pkg}/files/${file}`), resolve(dist, `ds/fonts/${file}`));
}
// Injected overlays load Inter from assets/* (web-accessible in manifest.json).
cpSync(resolve(__dirname, "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"), resolve(dist, "assets/inter-latin-wght-normal.woff2"));
// <i class="gf-icon" data-icon="name" data-size="20"></i> → inline SVG, so pages
// carry no runtime icon code and glyphs inherit currentColor.
const icons = JSON.parse(readFileSync(resolve(__dirname, "src/ui/ds/icons.source.json"), "utf8"));
const ills = JSON.parse(readFileSync(resolve(__dirname, "src/ui/ds/illustrations.json"), "utf8"));
for (const page of ["popup", "editor", "settings", "help", "welcome", "review", "guide", "recorder", "studio"]) {
  const file = resolve(dist, `${page}.html`);
  const html = readFileSync(file, "utf8").replace(
    /<i class="gf-ill([^"]*)" data-ill="([a-z0-9-]+)"(?: data-width="(\d+)")?><\/i>/g,
    (_, extra, name, width = "160") => {
      if (!ills[name]) throw new Error(`${page}.html: unknown illustration "${name}"`);
      const svg = ills[name].replace('width="240" height="192"', `width="${width}" height="${Math.round(width * 0.8)}" aria-hidden="true" focusable="false"`);
      return `<span class="gf-ill${extra}">${svg}</span>`;
    }
  ).replace(
    /<i class="gf-icon([^"]*)" data-icon="([a-z0-9-]+)"(?: data-size="(\d+)")?><\/i>/g,
    (_, extra, name, size = "20") => {
      if (!icons[name]) throw new Error(`${page}.html: unknown icon "${name}"`);
      const svg = icons[name].replace('width="24" height="24"', `width="${size}" height="${size}" aria-hidden="true" focusable="false"`);
      return `<span class="gf-icon${extra}">${svg}</span>`;
    }
  );
  writeFileSync(file, html);
}

// Release builds (npm run package:extension) drop the design-preview shim and website-only files.
if (process.env.GF_RELEASE) {
  const { stripPreviewOnly } = await import("./scripts/release-clean.mjs");
  const policy = JSON.parse(readFileSync(resolve(__dirname, "security/package-policy.json"), "utf8"));
  stripPreviewOnly(dist, policy);
  console.log("Release build: preview-only files removed.");
}

// Chrome Web Store MV3 policy: no remotely hosted code. Blank unused CDN fallbacks and verify.
{
  const { stripRemoteCode } = await import("./scripts/strip-remote-code.mjs");
  stripRemoteCode(dist);
}

console.log("\nBuild complete! Load dist/ as unpacked extension in Chrome.");
