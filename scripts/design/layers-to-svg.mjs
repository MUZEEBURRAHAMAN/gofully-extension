// Turns the layer trees exported by tests/e2e/90-design-shots.spec.ts into one SVG per screen.
// Figma imports these as editable layers: each element becomes a named group with a rectangle
// (fill, border, radius, shadow, gradient), live text, vector icons, and image fills only for real
// pictures. Run: node scripts/design/layers-to-svg.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const IN = resolve(root, "docs/design/video/layers");
const OUT = resolve(root, "docs/design/video/svg");
mkdirSync(OUT, { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const r1 = (n) => Math.round(n * 10) / 10;
const fillAttr = (hex) => {
  if (!hex) return 'fill="none"';
  if (hex.length === 9) return `fill="${hex.slice(0, 7)}" fill-opacity="${r1(parseInt(hex.slice(7), 16) / 255)}"`;
  return `fill="${hex}"`;
};
const strokeAttr = (hex, w) => {
  if (!hex) return "";
  const base = `stroke="${hex.slice(0, 7)}" stroke-width="${w}"`;
  return hex.length === 9 ? `${base} stroke-opacity="${r1(parseInt(hex.slice(7), 16) / 255)}"` : base;
};
const roundedPath = (x, y, w, h, [tl, tr, br, bl]) =>
  `M${r1(x + tl)} ${r1(y)}H${r1(x + w - tr)}${tr ? `A${r1(tr)} ${r1(tr)} 0 0 1 ${r1(x + w)} ${r1(y + tr)}` : ""}V${r1(y + h - br)}${br ? `A${r1(br)} ${r1(br)} 0 0 1 ${r1(x + w - br)} ${r1(y + h)}` : ""}H${r1(x + bl)}${bl ? `A${r1(bl)} ${r1(bl)} 0 0 1 ${r1(x)} ${r1(y + h - bl)}` : ""}V${r1(y + tl)}${tl ? `A${r1(tl)} ${r1(tl)} 0 0 1 ${r1(x + tl)} ${r1(y)}` : ""}Z`;
const shape = (x, y, w, h, r, attrs) => {
  if (!r || r.every((v) => v === 0)) return `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" ${attrs}/>`;
  if (r.every((v) => v === r[0])) return `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(r[0])}" ${attrs}/>`;
  return `<path d="${roundedPath(x, y, w, h, r)}" ${attrs}/>`;
};
const WEIGHT = { 400: 400, 500: 500, 600: 600, 700: 700 };

function convert(name) {
  const tree = JSON.parse(readFileSync(resolve(IN, `${name}.json`), "utf8"));
  const defs = [];
  let uid = 0;
  const id = (p) => `${p}${uid++}`;

  const node = (n, ox, oy) => {
    const x = ox + n.x, y = oy + n.y;
    if (n.t === "text") {
      const size = n.size || 14, lh = n.lh || size * 1.25;
      // Baseline inside a line box for Inter: half-leading, then the ascender (0.969 em of the 1.211 em content area).
      const base = (top) => r1(top + (lh - size * 1.211) / 2 + size * 0.969);
      // The layer name carries the real size and weight; Figma's SVG import rounds weights.
      const attrs = `id="gf-text s${size} w${n.weight || 400}" font-family="Inter" font-size="${size}" font-weight="${WEIGHT[n.weight] || 400}" ${fillAttr(n.color)}${n.ls ? ` letter-spacing="${n.ls}"` : ""}`;
      if (n.lines && n.lines.length > 1) {
        const spans = n.lines.map((l) => `<tspan x="${r1(ox + l.x)}" y="${base(oy + l.y)}">${esc(l.s)}</tspan>`).join("");
        return `<text ${attrs}>${spans}</text>`;
      }
      return `<text x="${r1(x)}" y="${base(y)}" ${attrs}>${esc(n.chars)}</text>`;
    }
    if (n.t === "svg") {
      // Place the icon's own markup at its position and size.
      return n.svg.replace(/^<svg\b/, `<svg x="${r1(x)}" y="${r1(y)}"`);
    }
    // Frames: a group with the box, then the children; clipping and images use clip paths.
    const parts = [];
    const rr = n.r && n.r.map((v) => Math.max(0, v));
    let fill = n.fill ? fillAttr(n.fill) : 'fill="none"';
    if (n.grad) {
      const gid = id("g");
      const a = ((n.grad.angle - 90) * Math.PI) / 180;
      const x1 = 0.5 - Math.cos(a) / 2, y1 = 0.5 - Math.sin(a) / 2, x2 = 0.5 + Math.cos(a) / 2, y2 = 0.5 + Math.sin(a) / 2;
      defs.push(`<linearGradient id="${gid}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}">${n.grad.stops.map((s) => `<stop offset="${s.p}" stop-color="${s.c.slice(0, 7)}"${s.c.length === 9 ? ` stop-opacity="${r1(parseInt(s.c.slice(7), 16) / 255)}"` : ""}/>`).join("")}</linearGradient>`);
      fill = `fill="url(#${gid})"`;
    }
    let filter = "";
    if (n.shadow) {
      const fid = id("s");
      const c = n.shadow.c;
      defs.push(`<filter id="${fid}" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="${n.shadow.x}" dy="${n.shadow.y}" stdDeviation="${r1(n.shadow.b / 2)}" flood-color="${c.slice(0, 7)}" flood-opacity="${c.length === 9 ? r1(parseInt(c.slice(7), 16) / 255) : 1}"/></filter>`);
      filter = ` filter="url(#${fid})"`;
    }
    if (n.fill || n.grad || n.stroke || n.shadow) parts.push(shape(x, y, n.w, n.h, rr, `${fill} ${strokeAttr(n.stroke, n.sw)}${filter}`));
    if (n.img) {
      const file = resolve(IN, `${name}-${n.img}.png`);
      if (existsSync(file)) {
        const cid = id("c");
        defs.push(`<clipPath id="${cid}">${shape(x, y, n.w, n.h, rr, "")}</clipPath>`);
        parts.push(`<image href="data:image/png;base64,${readFileSync(file).toString("base64")}" x="${r1(x)}" y="${r1(y)}" width="${r1(n.w)}" height="${r1(n.h)}" preserveAspectRatio="none" clip-path="url(#${cid})"/>`);
      }
    }
    const kids = (n.children || []).map((c) => node(c, x, y)).join("");
    let inner = parts.join("") + kids;
    if (n.clip && kids) {
      const cid = id("c");
      defs.push(`<clipPath id="${cid}">${shape(x, y, n.w, n.h, rr, "")}</clipPath>`);
      inner = parts.join("") + `<g clip-path="url(#${cid})">${kids}</g>`;
    }
    const label = esc((n.name || "frame").replace(/^#/, "").replace(/\s+/g, " ").slice(0, 40));
    return `<g id="${label}"${n.op ? ` opacity="${n.op}"` : ""}>${inner}</g>`;
  };

  const body = node({ ...tree, x: 0, y: 0 }, 0, 0);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${tree.w}" height="${tree.h}" viewBox="0 0 ${tree.w} ${tree.h}"><defs>${defs.join("")}</defs>${body}</svg>`;
  writeFileSync(resolve(OUT, `${name}.svg`), svg);
  return svg.length;
}

for (const f of readdirSync(IN).filter((f) => f.endsWith(".json")).sort()) {
  const n = f.replace(/\.json$/, "");
  console.log(n.padEnd(32), `${Math.round(convert(n) / 1024)} KB`);
}
