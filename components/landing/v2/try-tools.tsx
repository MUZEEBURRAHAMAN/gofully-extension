"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/site/icon";
import type { IconName } from "@/ui/ds/icons";
import s from "./v2.module.css";

type Tool = "redact" | "draw" | "measure";
const TOOLS: Array<{ id: Tool; icon: IconName; name: string; hint: string }> = [
  { id: "redact", icon: "auto-redact", name: "Redact", hint: "Click any word to cover it, or let GoFully find the private parts." },
  { id: "draw", icon: "draw", name: "Draw", hint: "Drag over the message to circle something." },
  { id: "measure", icon: "ruler", name: "Measure", hint: "Point at anything for its size. Click it, then point at something else for the gap." },
];

// Plain strings split into words. Entries in {braces} are private details and stay in one piece.
const TEXT = "Hi Priya, the export button on the pricing page does nothing when I click it. My login is {maya@example.com} and the card on file is {4242 4242 4242 4242}. If it’s quicker, call me on {+1 415 555 0134}.";
const PARTS = TEXT.split(/(\{[^}]+\})/).flatMap((p) => (p.startsWith("{") ? [{ t: p.slice(1, -1), secret: true }] : p.split(/(\s+)/).filter(Boolean).map((t) => ({ t, secret: false }))));
const SECRETS = PARTS.flatMap((p, i) => (p.secret ? [i] : []));

type Box = { x: number; y: number; w: number; h: number; label: string; font: string };

/** `only` shows one tool without the switch, for that tool’s own page. */
export function TryTools({ only }: { only?: Tool }) {
  const [tool, setTool] = useState<Tool>(only ?? "redact");
  const [covered, setCovered] = useState<Set<number>>(new Set());
  const [lines, setLines] = useState<string[]>([]);
  const [hover, setHover] = useState<Box | null>(null);
  const [pinned, setPinned] = useState<Box | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drawing = useRef(false);

  useEffect(() => { setHover(null); setPinned(null); }, [tool]);
  // Sizes go stale when the layout changes.
  useEffect(() => {
    const clear = () => { setHover(null); setPinned(null); setLines([]); };
    let w = window.innerWidth;
    const on = () => { if (window.innerWidth !== w) { w = window.innerWidth; clear(); } };
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  const toggle = (i: number) => setCovered((c) => { const n = new Set(c); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const at = (e: React.PointerEvent) => { const r = stage.current!.getBoundingClientRect(); return [Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)]; };
  const boxOf = (target: EventTarget): Box | null => {
    const el = (target as HTMLElement).closest<HTMLElement>("[data-m]");
    if (!el || !stage.current?.contains(el)) return null;
    const r = el.getBoundingClientRect(), o = stage.current.getBoundingClientRect(), c = getComputedStyle(el);
    return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height, label: el.dataset.m!, font: `${c.fontFamily.split(",")[0].replace(/"| Variable/g, "")} ${Math.round(parseFloat(c.fontSize))}px, ${c.fontWeight}` };
  };

  const secretsHidden = SECRETS.every((i) => covered.has(i));
  const dirty = covered.size > 0 || lines.length > 0 || pinned;
  const status = tool === "redact"
    ? covered.size ? `${covered.size} ${covered.size === 1 ? "detail" : "details"} covered` : TOOLS[0].hint
    : TOOLS.find((t) => t.id === tool)!.hint;

  return (
    <div className={s.try}>
      {!only && <div className={s.dock} role="group" aria-label="Choose a tool">
        {TOOLS.map((t) => (
          <button key={t.id} type="button" aria-pressed={tool === t.id} className={s.dockBtn} onClick={() => setTool(t.id)}>
            <Icon name={t.icon} size={20} />{t.name}
          </button>
        ))}
      </div>}

      <div
        ref={stage}
        className={s.message}
        data-tool={tool}
        onPointerDown={(e) => {
          if (tool === "draw") { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); const [x, y] = at(e); setLines((l) => [...l, `M${x} ${y}`]); }
          if (tool === "measure") { const b = boxOf(e.target); setPinned((p) => (b && !(p && p.x === b.x && p.y === b.y && p.w === b.w) ? b : null)); }
        }}
        onPointerMove={(e) => {
          if (tool === "draw" && drawing.current) { const [x, y] = at(e); setLines((l) => [...l.slice(0, -1), `${l[l.length - 1]}L${x} ${y}`]); }
          if (tool === "measure") setHover(boxOf(e.target));
        }}
        onPointerUp={() => { drawing.current = false; }}
        onPointerCancel={() => { drawing.current = false; }}
        onPointerLeave={() => { if (tool === "measure") setHover(null); }}
      >
        <div className={s.from} data-m="Sender">
          <span className={s.face} data-m="Avatar" aria-hidden="true">M</span>
          <span><b>Maya</b> to support</span>
        </div>
        <p className={s.body} data-m="Message">
          {PARTS.map((p, i) => /^\s+$/.test(p.t) ? " " : (
            <span key={i} data-m={p.secret ? "Detail" : "Word"} className={`${s.word} ${p.secret ? s.secret : ""} ${covered.has(i) ? s.covered : ""}`} onClick={() => { if (tool === "redact") toggle(i); }}>
              {covered.has(i) ? <><span className={s.sr}>covered</span><span aria-hidden="true">{p.t}</span></> : p.t}
            </span>
          ))}
        </p>
        <svg className={s.ink} aria-hidden="true">{lines.map((d, i) => <path key={i} d={d} />)}</svg>
        {tool === "measure" && pinned && <Outline box={pinned} pinned />}
        {tool === "measure" && hover && !(pinned && pinned.x === hover.x && pinned.y === hover.y) && <Outline box={hover} />}
        {tool === "measure" && pinned && hover && <Gap a={pinned} b={hover} />}
      </div>

      <div className={s.tryFoot}>
        <p aria-live="polite">{status}</p>
        <div>
          {tool === "redact" && !secretsHidden && <button type="button" className={s.tryAct} onClick={() => setCovered((c) => new Set([...c, ...SECRETS]))}>Cover private details</button>}
          {dirty && <button type="button" className={s.tryClear} onClick={() => { setCovered(new Set()); setLines([]); setPinned(null); }}>Start over</button>}
        </div>
      </div>
    </div>
  );
}

function Outline({ box, pinned }: { box: Box; pinned?: boolean }) {
  return (
    <div className={`${s.outline} ${pinned ? s.outlinePin : ""}`} style={{ left: box.x, top: box.y, width: box.w, height: box.h }} aria-hidden="true">
      <span className={box.y < 60 ? s.tagBelow : ""}><b>{Math.round(box.w)} × {Math.round(box.h)} px</b>{box.font}</span>
    </div>
  );
}

function Gap({ a, b }: { a: Box; b: Box }) {
  const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w));
  const dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));
  if (dx < 1 && dy < 1) return null;
  const side = dx >= dy;
  const px = Math.round(side ? dx : dy);
  const style = side
    ? { left: b.x > a.x ? a.x + a.w : b.x + b.w, top: a.y + a.h / 2, width: dx, height: 2 }
    : { top: b.y > a.y ? a.y + a.h : b.y + b.h, left: a.x + Math.min(a.w, 60) / 2, height: dy, width: 2 };
  return <div className={s.gap} style={style} aria-hidden="true"><span>{px} px</span></div>;
}
