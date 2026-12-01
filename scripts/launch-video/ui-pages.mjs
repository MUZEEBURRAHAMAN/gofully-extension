import { chromium } from "@playwright/test";
import path from "node:path";
// Usage: node scripts/launch-video/old-design.mjs <unpacked-extension-dir> <out-dir> [prefix]
// Renders the extension's own pages (popup, welcome, editor, settings) with a stub for the chrome.* APIs,
// so the shipped v1.1.2 UI and the current dist/ UI can be shown side by side.
const DIR = process.argv[2], OUT = process.argv[3], PREFIX = process.argv[4] || "";
const stub = `(() => {
  const noop = () => {}, ev = { addListener: noop, removeListener: noop, hasListener: () => false };
  const store = {};
  const area = { get: (k, cb) => { const r = {}; const p = Promise.resolve(r); cb && cb(r); return p; }, set: (o, cb) => { cb && cb(); return Promise.resolve(); }, remove: (k, cb) => { cb && cb(); return Promise.resolve(); }, onChanged: ev };
  window.chrome = { runtime: { id: "old", getURL: (p) => p, sendMessage: (m, cb) => { cb && cb({}); return Promise.resolve({}); }, onMessage: ev, getManifest: () => ({ version: "1.1.2" }), lastError: null, connect: () => ({ onMessage: ev, onDisconnect: ev, postMessage: noop }) },
    storage: { local: area, sync: area, session: area, onChanged: ev },
    tabs: { query: (q, cb) => { const t = [{ id: 1, url: "https://app.ledgerly.example/customers", title: "Ledgerly" }]; cb && cb(t); return Promise.resolve(t); }, create: noop, sendMessage: (a, b, cb) => { cb && cb({}); return Promise.resolve({}); }, onUpdated: ev, getCurrent: (cb) => cb && cb({ id: 1 }) },
    commands: { getAll: (cb) => { cb && cb([]); return Promise.resolve([]); } }, i18n: { getMessage: () => "", getUILanguage: () => "en" },
    scripting: { executeScript: () => Promise.resolve([]) }, downloads: { download: noop }, action: { setBadgeText: noop }, permissions: { contains: (p, cb) => { cb && cb(true); return Promise.resolve(true); } } };
})();`;
const b = await chromium.launch();
for (const [page, w, h] of [["popup.html", 400, 760], ["welcome.html", 1280, 840], ["editor.html", 1280, 840], ["settings.html", 1280, 840]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await p.addInitScript(stub);
  p.on("pageerror", (e) => console.log(page, "err:", e.message.slice(0, 120)));
  await p.goto("file://" + path.join(DIR, page));
  await p.waitForTimeout(900);
  const full = page === "popup.html";
  await p.screenshot({ path: path.join(OUT, PREFIX + page.replace(".html", ".png")), fullPage: full });
  if (full) console.log("popup height", await p.evaluate(() => document.documentElement.scrollHeight));
}
await b.close();
