// A short guided tour: the page dims, one part of it is lit up, and a card next to it says what
// it does. Previous / Next walk through the steps; Esc or ✕ ends it. Steps whose part isn't on
// screen (no camera, no sound…) are skipped.

import { tr } from "./i18n";

export interface TourStep {
  /** The element to light up. */
  target: () => HTMLElement | null;
  title: string;
  body: string;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const visible = (el: HTMLElement | null): el is HTMLElement => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
};

let active = false;

export function tourRunning(): boolean { return active; }

export function startTour(all: TourStep[], onEnd: () => void): void {
  const steps = all.filter((s) => visible(s.target()));
  if (!steps.length || active) return;
  active = true;
  const root = $("tour"), hole = $("tourHole"), card = $("tourCard");
  const prev = $<HTMLButtonElement>("tourPrev"), next = $<HTMLButtonElement>("tourNext");
  let i = 0;
  const before = document.activeElement as HTMLElement | null;

  const place = () => {
    const el = steps[i].target();
    if (!visible(el)) return;
    const r = el.getBoundingClientRect();
    const pad = 6;
    Object.assign(hole.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
    // The card goes below the part, or above it, or beside it: wherever it fits.
    const cw = card.offsetWidth, ch = card.offsetHeight, gap = 16, vw = innerWidth, vh = innerHeight;
    let x: number, y: number;
    if (r.bottom + gap + ch <= vh - 8) { y = r.bottom + gap; x = r.left + r.width / 2 - cw / 2; }
    else if (r.top - gap - ch >= 8) { y = r.top - gap - ch; x = r.left + r.width / 2 - cw / 2; }
    else if (r.left - gap - cw >= 8) { x = r.left - gap - cw; y = r.top + r.height / 2 - ch / 2; }
    else { x = r.right + gap; y = r.top + r.height / 2 - ch / 2; }
    card.style.left = `${Math.max(8, Math.min(vw - cw - 8, x))}px`;
    card.style.top = `${Math.max(8, Math.min(vh - ch - 8, y))}px`;
  };

  const show = () => {
    const s = steps[i];
    $("tourTitle").textContent = tr(s.title);
    $("tourBody").textContent = tr(s.body);
    $("tourStep").textContent = tr("Step {n} of {total}", { n: i + 1, total: steps.length });
    prev.hidden = i === 0;
    next.textContent = tr(i === steps.length - 1 ? "Done" : "Next");
    requestAnimationFrame(place);
    next.focus();
  };

  const end = () => {
    active = false;
    root.classList.add("hidden");
    removeEventListener("resize", place);
    root.removeEventListener("keydown", keys);
    prev.onclick = next.onclick = $("tourClose").onclick = null;
    before?.focus?.();
    onEnd();
  };
  const keys = (e: KeyboardEvent) => {
    e.stopPropagation(); // the Studio's shortcuts wait until the tour is over
    if (e.key === "Escape") { e.preventDefault(); end(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); next.click(); }
    else if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); prev.click(); }
  };

  prev.onclick = () => { if (i > 0) { i--; show(); } };
  next.onclick = () => { if (i < steps.length - 1) { i++; show(); } else end(); };
  $("tourClose").onclick = end;
  root.addEventListener("keydown", keys);
  addEventListener("resize", place);
  root.classList.remove("hidden");
  show();
}
