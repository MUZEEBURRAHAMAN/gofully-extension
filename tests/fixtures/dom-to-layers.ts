// Reads a rendered page into a layer tree that a Figma script can rebuild as editable layers:
// frames (fill, border, radius, shadow, clipping), text (font, size, weight, colour, line height),
// SVG icons (as markup with colours resolved), and images for what really is a picture
// (canvas, video, img, CSS background images). Image regions are marked with data-layer-img so
// the caller can crop them; their own children are still exported as layers on top.

import type { Page } from "@playwright/test";

export interface LayerNode {
  t: "frame" | "text" | "svg" | "img";
  name?: string;
  x: number; y: number; w: number; h: number;
  fill?: string; stroke?: string; sw?: number; r?: number[]; clip?: boolean; op?: number;
  shadow?: { x: number; y: number; b: number; s: number; c: string };
  lines?: { s: string; x: number; y: number }[];
  chars?: string; size?: number; weight?: number; color?: string; lh?: number; ls?: number; align?: string; multi?: boolean;
  svg?: string; img?: string; children?: LayerNode[];
  /** A CSS linear-gradient as a Figma gradient: angle in CSS degrees, stops 0–1. */
  grad?: { angle: number; stops: { c: string; p: number }[] };
}

export async function domToLayers(page: Page): Promise<{ root: LayerNode; images: string[] }> {
  return page.evaluate(() => {
    const W = innerWidth, H = innerHeight;
    const images: string[] = [];
    let imgN = 0;
    document.querySelectorAll("[data-layer-img]").forEach((e) => e.removeAttribute("data-layer-img"));

    const col = (c: string): string | undefined => {
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (!m) return undefined;
      const [r, g, b, a = "1"] = m[1].split(/[,\s/]+/).filter(Boolean);
      if (Number(a) === 0) return undefined;
      const hex = (n: string) => Math.round(Number(n)).toString(16).padStart(2, "0");
      return `#${hex(r)}${hex(g)}${hex(b)}${Number(a) < 1 ? hex(String(Number(a) * 255)) : ""}`;
    };
    const px = (v: string) => (v.endsWith("px") ? parseFloat(v) : 0);
    const visible = (el: Element, cs: CSSStyleDeclaration) => cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) > 0.01;
    const inView = (r: DOMRect) => r.right > 0 && r.bottom > 0 && r.left < W && r.top < H && r.width > 0.5 && r.height > 0.5;
    const shadowOf = (s: string) => {
      if (!s || s === "none") return undefined;
      const first = s.split(/,(?![^(]*\))/)[0];
      if (first.includes("inset")) return undefined;
      const c = first.match(/rgba?\([^)]+\)|#[0-9a-f]+/i)?.[0] ?? "rgba(0,0,0,.2)";
      const nums = first.replace(c, "").trim().split(/\s+/).map(px);
      return { x: nums[0] || 0, y: nums[1] || 0, b: nums[2] || 0, s: nums[3] || 0, c: col(c) ?? "#00000033" };
    };
    const weightOf = (w: string) => Number(w) || (w === "bold" ? 700 : 400);

    const box = (el: Element, cs: CSSStyleDeclaration, r: DOMRect, base: DOMRect): Partial<import("./dom-to-layers").LayerNode> => {
      const n: any = { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
      const bg = col(cs.backgroundColor); if (bg) n.fill = bg;
      const bw = px(cs.borderTopWidth);
      if (bw > 0 && cs.borderTopStyle !== "none" && bw === px(cs.borderLeftWidth) && bw === px(cs.borderRightWidth) && bw === px(cs.borderBottomWidth)) {
        const bc = col(cs.borderTopColor); if (bc) { n.stroke = bc; n.sw = bw; }
      }
      const rad = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => Math.min(px(v) || (v.endsWith("%") ? (parseFloat(v) / 100) * Math.min(r.width, r.height) : 0), Math.min(r.width, r.height) / 2));
      if (rad.some((v) => v > 0)) n.r = rad;
      if (cs.overflow !== "visible" || cs.overflowX !== "visible") n.clip = true;
      if (Number(cs.opacity) < 1) n.op = Number(cs.opacity);
      const sh = shadowOf(cs.boxShadow); if (sh) n.shadow = sh;
      return n;
    };

    const pseudo = (el: Element, which: "::before" | "::after", r: DOMRect, base: DOMRect): any | null => {
      const ps = getComputedStyle(el, which);
      if (!ps || ps.content === "none" || ps.display === "none") return null;
      const w = px(ps.width), h = px(ps.height);
      if (!w || !h) return null;
      const bg = col(ps.backgroundColor); if (!bg) return null;
      let x = 0, y = 0;
      if (ps.position === "absolute") {
        x = ps.left !== "auto" ? px(ps.left) : ps.right !== "auto" ? r.width - w - px(ps.right) : 0;
        y = ps.top !== "auto" ? px(ps.top) : ps.bottom !== "auto" ? r.height - h - px(ps.bottom) : 0;
        x += px(ps.marginLeft); y += px(ps.marginTop);
        const m = ps.transform.match(/matrix\(([^)]+)\)/);
        if (m) { const v = m[1].split(",").map(Number); x += v[4]; y += v[5]; }
      }
      const rr = px(ps.borderTopLeftRadius) || (ps.borderTopLeftRadius.endsWith("%") ? (parseFloat(ps.borderTopLeftRadius) / 100) * Math.min(w, h) : 0);
      return { t: "frame", name: which.slice(2), x: r.left - base.left + x, y: r.top - base.top + y, w, h, fill: bg, ...(rr ? { r: [rr, rr, rr, rr] } : {}), ...(shadowOf(ps.boxShadow) ? { shadow: shadowOf(ps.boxShadow) } : {}) };
    };

    const textNodes = (el: Element, cs: CSSStyleDeclaration, base: DOMRect): any[] => {
      const out: any[] = [];
      const own = (s: string, rr: DOMRect, multi: boolean, ccs: CSSStyleDeclaration) => out.push({
        t: "text", x: rr.left - base.left, y: rr.top - base.top, w: rr.width, h: rr.height, chars: s,
        size: parseFloat(ccs.fontSize), weight: weightOf(ccs.fontWeight), color: col(ccs.color) ?? "#000000",
        lh: ccs.lineHeight === "normal" ? undefined : parseFloat(ccs.lineHeight), ls: px(ccs.letterSpacing) || undefined,
        align: ccs.textAlign, multi,
      });
      if (el instanceof HTMLSelectElement) {
        const o = el.selectedOptions[0];
        if (o) { const r = el.getBoundingClientRect(); own(o.text, new DOMRect(r.left + px(cs.paddingLeft), r.top, r.width - px(cs.paddingLeft) - 24, r.height), false, cs); }
        return out;
      }
      if (el instanceof HTMLInputElement && (el.type === "search" || el.type === "text") && (el.value || el.placeholder)) {
        const r = el.getBoundingClientRect();
        own(el.value || el.placeholder, new DOMRect(r.left + px(cs.paddingLeft), r.top, r.width - px(cs.paddingLeft) * 2, r.height), false, cs);
        return out;
      }
      for (const n of Array.from(el.childNodes)) {
        if (n.nodeType !== 3) continue;
        const s = (n.textContent || "").replace(/\s+/g, " ");
        if (!s.trim()) continue;
        const range = document.createRange(); range.selectNodeContents(n);
        const rects = Array.from(range.getClientRects()).filter((q) => q.width > 0);
        if (!rects.length) continue;
        const rr = range.getBoundingClientRect();
        if (!inView(rr)) continue;
        own(s.trim(), rr, rects.length > 1, cs);
        if (rects.length > 1) {
          // Record where the browser wrapped the text, word by word, so the lines survive the trip.
          const raw = n.textContent || "";
          const lines: { s: string; x: number; y: number }[] = [];
          const re = /\S+/g; let m: RegExpExecArray | null;
          while ((m = re.exec(raw))) {
            const wr = document.createRange(); wr.setStart(n, m.index); wr.setEnd(n, m.index + m[0].length);
            const q = wr.getBoundingClientRect();
            const last = lines[lines.length - 1];
            if (last && Math.abs(q.top - last.y - base.top) < 2) last.s += " " + m[0];
            else lines.push({ s: m[0], x: q.left - base.left, y: q.top - base.top });
          }
          out[out.length - 1].lines = lines;
        }
      }
      return out;
    };

    const svgMarkup = (el: SVGSVGElement, cs: CSSStyleDeclaration) => {
      const clone = el.cloneNode(true) as SVGSVGElement;
      const color = cs.color;
      clone.setAttribute("width", String(el.getBoundingClientRect().width));
      clone.setAttribute("height", String(el.getBoundingClientRect().height));
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      let s = clone.outerHTML.replace(/currentColor/g, color);
      // CSS variables don't exist in Figma: resolve var(--x) fills and strokes to colours.
      s = s.replace(/var\(--[^)]+\)/g, (v) => getComputedStyle(el).getPropertyValue(v.slice(4, -1).split(",")[0].trim()).trim() || color);
      return s;
    };

    const walk = (el: Element, base: DOMRect): any | null => {
      const cs = getComputedStyle(el);
      if (!visible(el, cs)) return null;
      const r = el.getBoundingClientRect();
      if (el instanceof HTMLInputElement && (el.type === "range" || el.type === "checkbox" && cs.opacity === "0")) return null;
      if (!inView(r) && cs.position !== "fixed") return null;
      const tag = el.tagName.toLowerCase();
      if (tag === "svg") {
        const icon = { t: "svg", x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, svg: svgMarkup(el as SVGSVGElement, cs) };
        // An icon with its own CSS box (tile background, ring) keeps that box behind it.
        const b = box(el, cs, r, base) as any;
        if (b.fill || b.stroke || b.shadow) return { t: "frame", name: "icon tile", ...b, children: [{ ...icon, x: 0, y: 0 }] };
        return icon;
      }
      const n: any = { t: "frame", name: (el.id ? `#${el.id}` : "") || (typeof el.className === "string" && el.className ? el.className.split(" ")[0] : tag), ...box(el, cs, r, base) };
      // Simple linear gradients become Figma gradient fills; small repeating dot patterns are texture, not content.
      const bgi = cs.backgroundImage || "none";
      const parts = bgi === "none" ? [] : bgi.split(/,(?![^(]*\))(?=\s*(?:linear|radial|url|repeating|conic))/);
      if (parts.length === 1 && bgi.startsWith("linear-gradient(")) {
        const inner = bgi.slice(16, -1).split(/,(?![^(]*\))/).map((q) => q.trim());
        let angle = 180;
        if (/^-?[\d.]+deg$/.test(inner[0])) angle = parseFloat(inner.shift()!);
        else if (inner[0].startsWith("to ")) { const d = inner.shift()!; angle = ({ "to right": 90, "to left": 270, "to top": 0, "to bottom": 180 } as Record<string, number>)[d] ?? 180; }
        const stops = inner.map((q, i, arr) => {
          const c = q.match(/rgba?\([^)]+\)/)?.[0] ?? "rgba(0,0,0,0)";
          const pm = q.replace(c, "").trim().match(/([\d.]+)%/);
          return { c: col(c) ?? "#00000000", p: pm ? parseFloat(pm[1]) / 100 : i / Math.max(1, arr.length - 1) };
        });
        n.grad = { angle, stops };
      }
      const dotTexture = bgi.startsWith("radial-gradient(") && parts.length === 1 && px(cs.backgroundSize.split(" ")[0]) > 0 && px(cs.backgroundSize.split(" ")[0]) <= 32;
      const isCheck = el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio");
      const isPicture = isCheck || tag === "canvas" || tag === "video" || tag === "img" || (bgi !== "none" && !n.grad && !dotTexture);
      if (isPicture) {
        const id = `img${imgN++}`;
        el.setAttribute("data-layer-img", id);
        images.push(id);
        n.img = id;
        if (tag !== "img" && tag !== "canvas" && tag !== "video") n.name = `${n.name} (image)`;
      }
      const kids: any[] = [];
      const b = pseudo(el, "::before", r, r); if (b) kids.push(b);
      kids.push(...textNodes(el, cs, r));
      for (const c of Array.from(el.children)) { const k = walk(c, r); if (k) kids.push(k); }
      const a = pseudo(el, "::after", r, r); if (a) kids.push(a);
      // Skip empty wrappers that draw nothing.
      if (!kids.length && !n.fill && !n.stroke && !n.img && !n.shadow && !n.grad) return null;
      if (kids.length) n.children = kids;
      return n;
    };

    const body = document.body.getBoundingClientRect();
    const root: any = { t: "frame", name: document.title, x: 0, y: 0, w: W, h: H, fill: col(getComputedStyle(document.body).backgroundColor) ?? "#ffffff", clip: true, children: [] };
    for (const c of Array.from(document.body.children)) { const k = walk(c, new DOMRect(0, 0, W, H)); if (k) root.children.push(k); }
    void body;
    return { root, images };
  });
}

/** Crop each marked picture region at its own size; its children are hidden while it is captured. */
export async function cropImages(page: Page, images: string[], dir: string, prefix: string): Promise<string[]> {
  const files: string[] = [];
  for (const id of images) {
    const loc = page.locator(`[data-layer-img="${id}"]`);
    if (!(await loc.count())) continue;
    await page.addStyleTag({ content: `[data-layer-img="${id}"]:not(input[type=checkbox]):not(input[type=radio]) { color: transparent !important; } [data-layer-img="${id}"] * { visibility: hidden !important; } [data-layer-img="${id}"]:not(input)::before, [data-layer-img="${id}"]:not(input)::after { visibility: hidden !important; }` }).then(async (h) => {
      const file = `${dir}/${prefix}-${id}.png`;
      await loc.screenshot({ path: file, animations: "disabled" }).catch(() => {});
      files.push(file);
      await h.evaluate((s) => s.remove());
    });
  }
  return files;
}
