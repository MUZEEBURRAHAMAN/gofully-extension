// Motion kit shared by every scene. Durations and eases follow SPEC.md.
      window.GF = window.GF || {
        D: { xs: 0.13, s: 0.25, m: 0.45, l: 0.7, xl: 1.1 },
        BAR: 1.8576, BEAT: 0.4644,

        // Wrap each word of a title in .w spans (accent words keep their <em>).
        split(el) {
          if (el.dataset.split) return el;
          const walk = (node) => {
            [...node.childNodes].forEach((n) => {
              if (n.nodeType === 3) {
                const frag = document.createDocumentFragment();
                n.textContent.split(/(\s+)/).forEach((part) => {
                  if (!part) return;
                  if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
                  const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s);
                });
                n.replaceWith(frag);
              } else if (n.nodeType === 1) walk(n);
            });
          };
          walk(el); el.dataset.split = "1"; return el;
        },

        // Per word: blur 6 px → 0 and opacity 0 → 1 in 0.13 s, 67 ms apart, no translate.
        // The accent word lands grey and warms to its colour 0.3 s later (Orbix R1).
        blurIn(tl, el, at, accent = "var(--sky)", from = "rgba(255,255,255,0.6)", stagger = 0.067) {
          const words = GF.split(el).querySelectorAll(".w");
          tl.fromTo(words, { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: GF.D.xs, stagger, ease: "power4.out" }, at);
          const em = el.querySelectorAll("em .w");
          if (em.length) tl.fromTo(em, { color: from }, { color: accent, duration: 0.3, ease: "power2.out" }, at + stagger * words.length + 0.05);
          return at + stagger * words.length + 0.35;
        },
        blurOut(tl, el, at) {
          const words = GF.split(el).querySelectorAll(".w");
          tl.to(words, { opacity: 0, filter: "blur(8px)", duration: 0.18, stagger: 0.03, ease: "power3.in" }, at);
        },

        // Build the eight parts of a selection inside `host` (coordinates are host pixels).
        sel(host, thick = 4, handle = 22) {
          const s = document.createElement("div"); s.className = "sel";
          for (let i = 0; i < 4; i++) { const e = document.createElement("i"); e.className = "e"; s.appendChild(e); }
          for (let i = 0; i < 4; i++) { const h = document.createElement("b"); h.className = "h"; h.style.width = h.style.height = handle + "px"; s.appendChild(h); }
          s.dataset.t = thick; s.dataset.hs = handle; host.appendChild(s); return s;
        },
        // Tween (or set, when dur is 0) a selection to rect r = [x, y, w, h].
        selTo(tl, s, r, at, dur = GF.D.m, ease = "expo.out") {
          const [x, y, w, h] = r, t = +s.dataset.t, hs = +s.dataset.hs, o = hs / 2;
          const e = s.querySelectorAll(".e"), b = s.querySelectorAll(".h");
          const parts = [
            [e[0], { x, y: y - t / 2, scaleX: w, scaleY: t }], [e[1], { x, y: y + h - t / 2, scaleX: w, scaleY: t }],
            [e[2], { x: x - t / 2, y, scaleX: t, scaleY: h }], [e[3], { x: x + w - t / 2, y, scaleX: t, scaleY: h }],
            [b[0], { x: x - o, y: y - o }], [b[1], { x: x + w - o, y: y - o }], [b[2], { x: x - o, y: y + h - o }], [b[3], { x: x + w - o, y: y + h - o }],
          ];
          parts.forEach(([el, v]) => {
            if (el.classList.contains("e")) { el.style.width = "1px"; el.style.height = "1px"; }
            dur ? tl.to(el, { ...v, duration: dur, ease }, at) : tl.set(el, v, at);
          });
        },
        // Draw a selection in: edges grow from the top-left corner, handles pop 2 frames apart.
        selIn(tl, s, r, at) {
          const [x, y, w, h] = r;
          GF.selTo(tl, s, [x, y, 0.001, 0.001], at - 0.001, 0);
          tl.set(s, { opacity: 1 }, at);
          GF.selTo(tl, s, r, at, GF.D.m, "expo.out");
          tl.fromTo(s.querySelectorAll(".h"), { scale: 0 }, { scale: 1, duration: GF.D.s, stagger: 0.033, ease: "back.out(1.6)" }, at + 0.12);
        },

        // A frame around a finished lockup (Orbix R2): it appears at 94% and eases out to size.
        selFrame(tl, s, r, at) {
          const [x, y, w, h] = r, k = 0.03;
          GF.selTo(tl, s, [x + w * k, y + h * k, w * (1 - 2 * k), h * (1 - 2 * k)], at - 0.001, 0);
          tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.08, ease: "none" }, at);
          GF.selTo(tl, s, r, at, 0.6, "expo.out");
          tl.fromTo(s.querySelectorAll(".h"), { scale: 0 }, { scale: 1, duration: GF.D.s, stagger: 0.033, ease: "back.out(1.6)" }, at + 0.05);
        },

        // Camera over an image plane: show image rect r at scale S, centred on point p of the viewport.
        camTo(tl, cam, r, S, p, at, dur = GF.D.m, ease = "power2.inOut") {
          const cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
          const v = { x: p[0] - cx * S, y: p[1] - cy * S, scale: S };
          dur ? tl.to(cam, { ...v, duration: dur, ease }, at) : tl.set(cam, v, at);
        },
      };
