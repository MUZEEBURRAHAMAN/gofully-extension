// Recording tracker: runs in the tab being recorded and reports clicks, the cursor path and
// keyboard shortcuts to the recorder, so the Studio can draw click ripples, a cursor highlight
// and keystroke captions, and suggest zooms where you clicked.
//
// Privacy: typed characters are never sent. Only shortcuts (with ⌘, Ctrl or Alt) and a few
// named keys (Enter, Esc, Tab, arrows…) are reported, and nothing at all while focus is in a
// password field. Positions are shares of the viewport, not page content. It stops as soon as
// the recorder disconnects.

declare global { interface Window { __gfRecTracker?: boolean } }

(() => {
  if (window.__gfRecTracker) return;
  window.__gfRecTracker = true;

  const port = chrome.runtime.connect({ name: "gf-rec-tracker" });
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);
  const send = (e: object) => { try { port.postMessage(e); } catch { stop(); } };
  const pos = (e: PointerEvent | MouseEvent) => ({ x: +(e.clientX / innerWidth).toFixed(4), y: +(e.clientY / innerHeight).toFixed(4) });

  let lastMove = 0;
  const onMove = (e: PointerEvent) => {
    const now = Date.now();
    if (now - lastMove < 33) return; // about 30 samples a second is plenty for a smooth path
    lastMove = now;
    send({ k: "m", t: now, ...pos(e) });
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    send({ k: "c", t: Date.now(), ...pos(e) });
  };

  const NAMED: Record<string, string> = {
    Enter: "Enter", Escape: "Esc", Tab: "Tab", Backspace: "⌫", Delete: "Del",
    ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→",
    PageUp: "Page Up", PageDown: "Page Down", Home: "Home", End: "End",
  };
  const isSecret = (el: Element | null) => {
    if (!el) return false;
    if (el instanceof HTMLInputElement && (el.type === "password" || el.autocomplete?.includes("password") || el.autocomplete === "one-time-code")) return true;
    return !!el.closest?.("[data-gf-redact-field], [type=password]");
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.repeat || isSecret(document.activeElement)) return;
    if (["Meta", "Control", "Alt", "Shift", "CapsLock"].includes(e.key)) return;
    const mod = e.metaKey || e.ctrlKey || e.altKey;
    const named = NAMED[e.key] ?? (/^F\d{1,2}$/.test(e.key) ? e.key : null);
    if (!mod && !named) return; // plain typing is never recorded
    const parts: string[] = [];
    if (mac) {
      if (e.ctrlKey) parts.push("⌃");
      if (e.altKey) parts.push("⌥");
      if (e.shiftKey) parts.push("⇧");
      if (e.metaKey) parts.push("⌘");
    } else {
      if (e.ctrlKey) parts.push("Ctrl");
      if (e.altKey) parts.push("Alt");
      if (e.shiftKey) parts.push("Shift");
      if (e.metaKey) parts.push("Win");
    }
    const key = named ?? (e.code.startsWith("Key") ? e.code.slice(3) : e.code.startsWith("Digit") ? e.code.slice(5) : e.key.length === 1 ? e.key.toUpperCase() : e.key);
    parts.push(key);
    send({ k: "k", t: Date.now(), label: parts.join(mac ? "" : "+") });
  };

  addEventListener("pointermove", onMove, { capture: true, passive: true });
  addEventListener("pointerdown", onDown, { capture: true, passive: true });
  addEventListener("keydown", onKey, { capture: true, passive: true });

  function stop(): void {
    removeEventListener("pointermove", onMove, { capture: true });
    removeEventListener("pointerdown", onDown, { capture: true });
    removeEventListener("keydown", onKey, { capture: true });
    window.__gfRecTracker = false;
    try { (navigator.mediaDevices as MediaDevices & { setCaptureHandleConfig?: (c: object) => void }).setCaptureHandleConfig?.({}); } catch { /* not supported */ }
  }
  port.onDisconnect.addListener(stop);
  send({ k: "hello", t: Date.now(), w: innerWidth, h: innerHeight });
})();

export {};
