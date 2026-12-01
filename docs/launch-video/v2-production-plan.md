# GoFully launch film v2: research and production plan

Status: built. Decisions (2026-11-01): storyline **A, The Selection**; music and type only (no voice); music from the Pixabay free library ("Modern Chillout (Future Calm)" by penguinmusic, plus Pixabay sound effects); validation with HyperFrames' built-in `snapshot --against`. Project: `video/launch-v2/` (see its `SPEC.md`).

---

## 1. The two repositories

### Reanimate (NiazMorshed2007/reanimate, commit 3f7a55a)
A Claude Code skill that clones a motion from a site or a video into your code, then films the clone the same way and compares the two until they match.

- Loop: **capture → spec → build → verify → repeat** (2 to 5 rounds). Fidelity levels: *motion-faithful* (default: order, stagger, timing within 80 ms, easing family, distance), *pixel-faithful*, *mixed*.
- For a video reference: `frames.ts` (extract and crop), `sheet.ts` (filmstrips, side-by-side sheets), `compare.ts` (timing error, mismatch, activity curves), `easing.ts` (fits named easings, detects springs).
- Spec template: one row per element per property, with `from → to | start ms | duration ms | easing | stagger | source`. Easing is read from where the midpoint lands: past half the distance at a third of the time means ease-out; under a quarter means ease-in.
- **Status here:** cloned. Its setup script (`bun install` of Playwright, ffmpeg-static and pixelmatch) was **blocked by the auto-mode safety check**, because it runs an install script from an outside repo. I did its frame-reading step by hand with ffmpeg (section 3). Its compare scripts are only needed in the validation loop, and HyperFrames can do the same job (`snapshot --against ref.mp4`).

### HyperFrames (heygen-com/hyperframes, commit af0d68d, CLI 0.8.226)
HTML, CSS and GSAP compositions rendered into a deterministic MP4 by seeking a paused timeline frame by frame.

- **The skill names in the brief are out of date.** `/product-launch-video`, `/hyperframes-animation`, `/hyperframes-keyframes`, `/hyperframes-creative` and `/hyperframes-audio` no longer exist. The repo now ships 7 skills, and their content lives in `/hyperframes` references instead:

  | Brief asked for | Where it lives now |
  |---|---|
  | /hyperframes | `skills/hyperframes/SKILL.md` (contract and work loop) |
  | /product-launch-video | `references/types/launch.md` and `references/story.md` |
  | /hyperframes-animation, /hyperframes-keyframes | `references/motion.md`, plus `npx hyperframes keyframes` |
  | /hyperframes-creative | `references/look.md`, `references/spec.md`, `references/film.md` |
  | /hyperframes-audio | `references/sound.md` |
  | /media-use | `skills/media-use` (unchanged) |
  | /hyperframes-cli | `skills/hyperframes-cli` (unchanged) |
  | (new) | `/hyperframes-registry` (about 450 ready-made blocks), `reverse-any-video` (internal, paid plan only, not needed here) |

- **Contract highlights:** every timed element is a `.clip` with `data-start` and `data-duration`; there is one paused timeline per scene, registered in `window.__timelines`; no `Date.now`, no unseeded random, no timers. Animate transforms, not left/top. Audio goes in separate `<audio id>` tags.
- **Built-in verification:** `check --json` (lint), `snapshot --review`, `keyframes --shot` (draws an element's motion path), `snapshot --at … --against ref.mp4` (side-by-side with a reference), `audio --json` (where the hits land, loudness).
- **Status here:** the CLI runs through `npx` (Node 24, Bun 1.3.9 and ffmpeg are all present). No project has been scaffolded yet.

### Where HyperFrames' rules and these references disagree
HyperFrames bans these "generated-film defaults" **unless the brand or the reference uses them, and then only the way they use them**: a dark navy void, glow, blue gradients, serif italic accent words, corner brackets.
- Serif italic accents: **allowed**. They are part of GoFully's brand (Instrument Serif), and both Orbix and Bleap use them, but only on one word per line.
- Corner marks: **allowed**. They are GoFully's own capture-selection UI, not decoration.
- Navy ground: **allowed as one world among several**, never as the only stage.
- Glow and blue light leaks (Bleap): **one moment only**, the reveal. Not a constant background.

---

## 2. The three reference films at a glance

| | hu4304 (Lloyds Brand OS) | orbixstudio (rebrand reel) | baikovphilipp (Bleap app) |
|---|---|---|---|
| Length | 18.3 s, 29.97 fps, no audio | 43.8 s, 60 fps, music | 29.2 s, 30 fps, music |
| Story | A brand system as one living wall of tiles. One tile is "updated" and becomes the hero | A greeting, then the rebrand's values, then the logo, then proof with numbers, then the system, then a sign-off | "Everything evolved. Money didn't. So we rebuilt it." Then the product verbs, then the logo |
| Form | **One frame that rebuilds**: a masonry grid drifting under the camera | **Type carries the argument**, then **match cuts** (circle to lens to logo) | **Object-to-object chain**: a dot becomes a shape, then a word, then the logo |
| Ground | Near-black #141414 with brand-green tiles in 4 tones | Deep green-black #021A17, lime accent | Black, white, and blue light from the bottom |
| Type | Sans inside tiles, never over the ground | Sans with a serif italic word in lime | Sans with a serif italic word, plus a text-selection highlight |

---

## 3. Sequences reverse-engineered frame by frame

Times are read from frame strips (spacing = 1 ÷ extraction fps). "≈" means ±1 extracted frame.

### R1. Orbix: word-swap title stack (0.6 to 4.2 s, read at 5 fps)
| element | property | from → to | start | duration | easing | notes |
|---|---|---|---|---|---|---|
| each word | opacity + blur | 0, ~6 px → 1, 0 | on the cut | ≈130 ms | ease-out | one word or phrase on screen at a time, centred |
| accent word ("our", "Identity") | colour | grey #5a6b66 → lime | +0 | ≈300 ms | ease-out | starts with the sans word, lands ~1 frame later |
| hold | | | | 0.6 to 1.0 s a line | | one-word lines hold 0.6 s, two-word lines ~0.9 s |
| exit | blur + opacity | 0 → 6 px, 1 → 0 | | ≈130 ms | ease-in | blur swap on one stage; the ground never cuts |
| logo | opacity | 0 → 0.55, then lime | 4.2 s | ≈1.0 s | ease-in-out | appears with **ghost construction circles** behind it |

### R2. Orbix: circle, lens, three values, lockup (7.4 to 12.6 s, read at 5 fps)
| element | property | from → to | start | duration | easing | notes |
|---|---|---|---|---|---|---|
| circle stroke | dash offset | 0 → 360° drawn | 7.6 | ≈400 ms | ease-in-out | 1 px lime stroke at ~45% opacity; label sits inside |
| second circle | x | over the first → offset 30% | 9.0 | ≈400 ms | ease-out | the overlap (lens) fills white over ≈200 ms |
| lens label | text | Refined → Vibrant → Dynamic | | ≈400 ms each | step | label colour flips to dark on the white lens |
| three circles | x | stacked → row | 10.4 | ≈200 ms | expo.out | they touch edge to edge |
| middle circle | scale | 1 → 1.3 | 11.6 | ≈200 ms | ease-in | a punch-in right before the cut |
| lockup | appear | hard cut | 12.4 | 0 | | **corner-handle selection frame** around the lockup, held 1 s |

### R3. Orbix: colour-system wall (17.0 to 18.8 s, read at 7.5 fps)
A 3×4 grid of brand-colour tiles, each holding the logo and wordmark. The wordmarks drop out tile by tile in random order, ≈1 tile per 130 ms, until only the symbols remain. Then a hard cut to the type world.

### R4. Bleap: dot carrier and selection highlight (0 to 4.6 s, read at 5 fps)
| element | property | from → to | start | duration | easing | notes |
|---|---|---|---|---|---|---|
| dot | scale | 0 → 1 | 0 | ≈200 ms | back-out | a blue dot, alone on black |
| "Everything" | opacity | 0 → 1 | 0.4 | ≈200 ms | ease-out | |
| separator | shape | dot → square → diamond → bar → dot | 1.8 | ≈200 ms per shape | step | the dot **morphs** between the two words |
| "evolved" | selection | highlight grows letter by letter → whole word | 3.0 | ≈400 ms | linear | a blue selection box like a text cursor; "Everything" leaves first |
| exit | cut | | 4.4 | | | to black for ≈200 ms |

### R5. Bleap: light-leak reveal and depth-blur type (6.0 to 9.4 s, read at 5 fps)
- A blue light leak rises from the bottom edge, fills the frame in ≈600 ms, then fades back to a horizon glow.
- "So we rebuilt it." words start scattered in depth, with 20+ px blur and different scale and y. They settle to one line, blur → 0, over ≈1.0 s on expo.out.
- Words then leave **one at a time** ("So we rebuilt." → "rebuilt." → "."), ≈200 ms apart. The last "." is the dot that becomes the logo.

### R6. Bleap: UI pill into a bento-grid world (9.3 to 14.3 s, read at 6 fps)
- A hard cut to white. A real search pill types "Spend" (≈80 ms a letter) with the app mark.
- **Object becomes the world:** the pill's word scales up as the camera pushes into a dark 1 px line grid. "Spend" is now a headline in one grid cell.
- Photo tiles and 3D icons slide into neighbouring cells, ≈150 ms apart. Then the camera pans one cell (≈600 ms, ease-in-out) to "Earn". The grid never cuts; only the camera moves.

### R7. Bleap: letters in depth assemble the claim, then the logo draws (21.5 to 25 s, read at 5 fps)
- Letters of "beyond money" and 3D brand objects fly in at different depths (near ones blurred, like depth of field) and lock into a two-line word mark in ≈1.2 s.
- The objects recede and blur out. Hard cut to black: the logo's arc draws as a stroke (≈400 ms), its dot pops, then the wordmark types in letter by letter (≈60 ms a letter).

### R8. Lloyds: drifting tile wall, then one tile becomes the hero (0 to 4 s, read at 7.5 fps)
- The camera drifts diagonally (~40 px/s) over a masonry grid of rounded tiles (radius ≈14% of the tile's short side) with 24 px gutters.
- New tiles scale in from 0.9 with fade, staggered ≈130 ms.
- A "Brand OS update" card's progress bar fills over ≈3 s. Then the camera punches into that card (≈300 ms). **The card's container morphs**: it grows, recolours white → brand green and its label swaps to "Updated".
- Exit: the card slides left as **colour stripes in 4 tones** push in from the right (a whip with a stepped colour wipe, ≈400 ms).

---

## 4. Reference breakdown

### A. Motion techniques to reuse (as measured)
1. **Blur swap on one stage** for title changes: opacity plus 6 px blur, 130 ms in and out, ground fixed (R1).
2. **Grey-to-ink accent word**: the sans word lands, then the serif accent word warms to colour ≈300 ms later (R1).
3. **Stroke-drawn circles with a label inside**, 400 ms, ease-in-out (R2).
4. **Corner-handle selection frame around the lockup** (R2). For GoFully this is literally the product's UI.
5. **Text-selection highlight** sweeping a key word (R4). Also literally our product: select, then capture.
6. **One-at-a-time word exit that collapses to a dot** that carries into the next shot (R5).
7. **Camera pans across one persistent grid** instead of cutting (R6, R8).
8. **Container morph**: a card grows, changes colour and swaps its label (R8).
9. **Logo performed, not faded**: a stroke draws, the dot pops, the wordmark types (R7).

### B. Creative techniques to adapt
1. **The dot carrier (R4, R5) becomes GoFully's sky-blue dot**, the same dot that sits inside the G mark. It morphs into each tool's shape between words (a crop corner, a ruler tick, a redaction bar, a QR square) and finally becomes the dot in the logo.
2. **Orbix's values Venn (R2) becomes "Capture ∩ Edit ∩ Private"**: three stroked circles whose overlap is GoFully. The lens fills white and reveals the mark.
3. **Lloyds' tile wall (R8) becomes the nine capture modes** as a bento grid of real popup and result crops. One tile is clicked and morphs into the full feature demo.
4. **Bleap's bento grid world (R6) becomes the feature proof stage**: one navy 1 px grid. The camera pans cell to cell; each cell holds a real UI result.
5. **Orbix's colour wall (R3) becomes the export wall**: the same capture repeated in PNG, JPG, WebP, PDF and Markdown tiles, with labels dropping out tile by tile.
6. **Bleap's light leak (R5) becomes one sky-blue light sweep** at the reveal only, used as a "shutter" moment rather than an ambient glow.

### C. Techniques to avoid
- Bleap's constant blue glow, dark void and floating 3D trinkets as a base look (generic, and banned by HyperFrames unless used once, on purpose).
- Orbix's long run of brand-guideline slides (colour swatches, type specimens): those prove a rebrand, not a product.
- Lloyds' tiny 8 px tile labels: unreadable at phone width. Text stays at least 28 px at 1080p.
- Photo stock tiles (Bleap) and the 3D card cascade: GoFully has nothing like that, and invented imagery reads fake.
- Words that keep drifting after they land, breathing loops, every scene entering the same way.
- Hard-cutting between worlds more than a third of the time.

---

## 5. Motion system (one language for the whole film)

**Primary style:** *capture-native*. Every big move is something a capture tool does: select, snap, scroll-stitch, cover, measure, export. **Secondary style:** *editorial type*, with blur-swapped sans lines and one serif accent word.

| Token | Value | Use |
|---|---|---|
| Duration xs | 0.13 s (8 f @60) | blur swap, per-word reveal, whip settle |
| Duration s | 0.25 s (15 f) | chip pop, label swap, exit of a card |
| Duration m | 0.45 s (27 f) | camera move, stroke draw, selection snap |
| Duration l | 0.7 s (42 f) | object becomes world, container morph |
| Duration xl | 1.1 s (66 f) | depth-blur type settle, payoff stitch |
| Stagger | letters 1 f · words 4 f (67 ms) · list or tiles 8 f (130 ms) | |
| Enter | `expo.out` (arrivals land on a long tail) | |
| Move or camera | `power2.inOut` | pans, colour floods |
| Exit or zoom-through | `power3.in`, 40 to 50% shorter than the entrance | |
| Spring | damping 0.8 (premium, no visible bounce) on selection handles and tiles only; never on opacity, colour or UI text | |
| Motion blur | `data-motion-blur="on"`, 6 to 12 px on text, 15 to 20 px full-frame | fast moves only |

- **Entrances:** title lines blur in per word (6 px → 0, 130 ms, 67 ms apart, no translate). UI enters by being *selected*: the selection rectangle draws first, then the content resolves inside it.
- **Exits:** blur-out per word, or the scene's own move carries it off. Never slide, stop, then leave.
- **Transitions (5 kinds, each with a cause):** (1) selection becomes the world, (2) the dot carrier morph, (3) colour flood white ↔ navy behind a fixed hero, (4) camera pan across the grid, (5) whip with motion blur for the montage. Hard cuts only inside a scene.
- **Camera:** scale and x/y on a wrapper, 0.4 to 0.6 s, arriving where the cursor needs to be, then still while the UI acts. Real UI is shown at 1.6 to 2× its real size. No 3D tilt on product UI.
- **UI interaction:** a big cursor (5% of frame height) enters from off-screen; its click causes the next thing on the same frame; the target button depresses 2 px for 3 f.
- **Typography:** Inter 600 at 7.5% of frame height for hero lines, tracking −2.5%; Instrument Serif italic accent at 1.15× size, one word per line, sky on navy or navy on white. At most 6 words a line, one line on screen at a time.
- **Logo:** the selection frame tightens around empty space, the dot lands, the G stroke sweeps 0 → 100% (`@property` conic mask or SVG dash, 0.45 s), the disk pops (spring 0.8), the wordmark wipes in behind a sky bar, then the CTA. The end card holds 2.5 s.
- **Sound sync:** each effect peaks **1 frame after** its picture. Layout changes land on the bar; cuts follow motion, not drums. The riser into an impact happens once (the payoff).

---

## 6. Three storylines (pick one)

### ★ A. "The Selection" (recommended: the product's own motif carries the whole film)
- **Device and form:** the selection rectangle is a character; one frame that rebuilds, as an object-to-object chain.
- **What you see:** GoFully's capture rectangle (dashed edge, four sky handles) moves through the film. Whatever it closes around becomes the next world: an email it frames is covered by Redact, a card it frames is captured as an Element, a gap it narrows to is measured, a page it stretches down is stitched into one image. It ends tightening around the logo.
- **First 2 s:** a real, busy web page (the Ledgerly demo) fills the frame. Frame 0 already shows the selection handles snapping onto it, with the line "Screenshots are still a mess" blur-swapping in.
- **Beats:** hook (selection on a messy page) → tension (five tools as a dot morphing through their shapes, "Too many steps") → reveal (the selection collapses to the dot, which becomes the G: "GoFully") → proof (Redact, Element and Draw, Measure, Delay, OCR, each entered through the selection) → payoff (full page: the selection drags down and the whole page stitches into one tall image, the biggest move, once) → claim ("Capture ∩ Edit ∩ Private" Venn, then "The screenshot studio that stays on your device") → end card.
- **Look:** two worlds. White (#FFFFFF, product UI at 1.8×) and navy (#014073 with a 1 px sky grid at 8%), joined by colour floods. Sky (#6AB0FF) is used only for the selection and the accent word.
- **Sound:** a minimal pulse at 112 BPM that stays near-silent through the tension, opens on the reveal and adds a riser into the stitch; effects on clicks, snaps, covers and the shutter.

### B. "Screenshots, evolved" (type carries the argument)
- **Device and form:** type carries the argument; cut on the beat.
- **What you see:** an editorial kinetic-type film in the Orbix and Bleap grammar. Big sans lines with one serif word; the sky dot morphs between words into each tool's shape; real UI appears only in short 2 to 3 s inserts that cut on the beat.
- **First 2 s:** the dot appears, then "Everything moved on." Then "*Screenshots* didn't." with a selection highlight sweeping "Screenshots".
- **Beats:** hook (type) → tension (word stack: scroll, stitch, crop, blur, retype) → reveal (light sweep; "So we rebuilt them."; the words collapse to the dot, which becomes the G) → proof (6 verb lines, each with a 2 s real-UI insert) → payoff (the nine-mode wall) → claim → end card.
- **Look:** deep navy ground with type in white and sky; one light sweep; UI inserts on white cards.
- **Sound:** a confident 120 BPM beat; cuts every half bar; few effects.
- **Tradeoff:** the most "premium brand film" feel, but the weakest product proof.

### C. "The Wall" (bold: the whole film is one living grid)
- **Device and form:** one frame that rebuilds, as a flight through one world.
- **What you see:** one endless bento wall of real GoFully pieces (popup modes, result cards, a redacted invoice, a measured gap, an OCR'd receipt, export tiles) drifting under a slow camera, Lloyds-style. Each feature tile is clicked, morphs to fill the frame, plays its real action, then shrinks back into its cell while the camera flies to the next.
- **First 2 s:** the wall is already moving; one tile ("Capture full page") gets the cursor and starts filling.
- **Beats:** hook (wall, one click) → proof ×6 (tile → full → back) → payoff (the wall zooms out to show all nine modes forming the popup's shape) → claim → end card from the last tile.
- **Look:** canvas #FAF9F7, tiles in white, navy and sky tint; 24 px gutters; 14% radius squircles.
- **Sound:** a steady 100 BPM groove; tile morphs on the bar.
- **Tradeoff:** the strongest system feel and the most reuse of real UI, but less emotional arc.

---

## 7. Storyboard for A ("The Selection"), 1920×1080 at 60 fps, ~58 s

The music is the clock (112 BPM = 32.14 frames a beat, a bar every 2.14 s). The frame numbers below are planned and will be snapped to beats once the track is fixed.

| # | Time | Hero move (one per shot) | Viewer reads | Real UI source | Sound | Hand-off |
|---|---|---|---|---|---|---|
| 1 | 0.0 to 3.2 | Selection handles snap onto a cluttered page (spring 0.8), then jitter as the page scrolls away under them | "Screenshots are still a *mess*" | Ledgerly page (store-shot rig) | soft tick on snap, room tone | the selection shrinks to a dot |
| 2 | 3.2 to 7.5 | The dot morphs through 5 tool shapes (crop corner, scroll arrow, blur square, text cursor, folder) ≈8 f each, each spawning its tool name | "Scroll. Stitch. Crop. Blur. Retype." then "Too many *tools*" | drawn icons from `src/ui/ds/icons.ts` | key ticks per word, music near-silent | the dot drops to centre |
| 3 | 7.5 to 11.0 | The dot lands in a navy squircle, the G stroke sweeps, the disk pops; colour flood white → navy | "*GoFully*" (the first time the name appears) | real mark (`footer-mark.tsx`) | **music opens** on the downbeat, soft impact | the G's selection frame widens into a browser |
| 4 | 11.0 to 17.5 | Selection drags across a real page; covers drop onto the email, card and key one by one (8 f stagger) | "Hide private details *before* you capture" | redact-page frames (`public/landing/redact-page-*`) | 3 soft swipes, click on Done | camera pans right one grid cell |
| 5 | 17.5 to 23.5 | Hover outline jumps between elements, snaps on a card, which lifts out as a captured card (container morph) | "Capture *exactly* what matters" | element frames | hover ticks, shutter | the card's corner becomes a ruler origin |
| 6 | 23.5 to 29.0 | The selection narrows to a 20 px gap; the measure tag pops; colour swatch | "Measure any page, *pixel by pixel*" | measure frames | ruler ticks | the measure tag rolls into a countdown pill |
| 7 | 29.0 to 34.0 | The countdown 3 → 2 → 1 while a menu opens, then the shutter flash | "Capture menus and *hover states*" | delay frames | beeps on each number, shutter | flash to white |
| 8 | 34.0 to 39.0 | A scan line sweeps an image; words lift off as selectable text; a QR decodes | "Copy text from *any image*" | OCR and capture-stack frames | scan sweep, pop | the lifted text collapses into the selection |
| 9 | 39.0 to 46.5 | **Payoff:** the selection drags down a long page as it scrolls under it, segments stitch with a light sweep, then pull back to one tall image in the editor, already being marked up and beautified | "The whole page. *One image.*" | full-page and beautify frames | riser → impact on the stitch, whoosh on pull-back | the export row's 5 format tiles |
| 10 | 46.5 to 50.5 | 5 export tiles (PNG, JPG, WebP, PDF, Markdown) lose their labels tile by tile (R3), leaving the formats | "Save it *your* way" | export row | 5 pops on the beat | tiles fly into a 3×3: the nine modes |
| 11 | 50.5 to 53.0 | Three stroked circles (Capture, Edit, Private) converge; the lens fills white | "No account. No uploads. *Free.*" | drawn | 3 soft hits | the lens becomes the selection around the mark |
| 12 | 53.0 to 58.0 | End card: the selection tightens, the lockup lands, the tagline blurs in per word, the CTA, hold 2.5 s | "The screenshot studio that *stays on your device.*" plus "Add to Chrome, free" | real lockup | final chord, last hit 1 f after the CTA lands | end |

---

## 8. Music and sound strategy

- **The clock:** music only, or music plus voice (open question 2). If narrated, the voice sets beat starts and text lands on its word.
- **Music arc:** near-silent in the tension (shots 1 and 2), opens on the reveal (shot 3), a steady pulse through the proof, one riser into the payoff (shot 9), resolving under the end card. Enter at the track's strongest bar; end on a bar line.
- **Effects (few and causal):** click (real cursor clicks), snap (selection handles), swipe (redaction covers), tick (hover, ruler, typing), shutter (each capture), pop (chips and tiles), one riser into impact (the payoff). Two or three takes of each, rotated. Each hit 3 to 6 dB over the bed, peaking 1 f after its picture.
- **Levels:** music under a voice at about 0.14; mix at −14 LUFS, true peak −1 dBTP; checked with `npx hyperframes audio <video> --json`.
- **Music source:** HyperFrames' rules say to use the person's own track or a catalog track, and **not** to synthesise music in code. That means retiring v1's numpy track (open question 3).

---

## 9. Production plan

| Step | Output | Checkpoint |
|---|---|---|
| 1. Pick storyline, voice and music | `STORYLINES.md`, choice recorded | **you** |
| 2. `SPEC.md` (numbers for look, motion and shots; BANNED list) | spec file | — |
| 3. Scaffold `video/` with `npx hyperframes init`; brand fonts in `assets/fonts`; real frames in `assets/` | project | `check --json` clean |
| 4. Build the motion kit as reusable sub-compositions: `selection`, `dot-carrier`, `blur-title`, `grid-pan`, `colour-flood`, `logo-perform` | components | `keyframes --shot` per component |
| 5. **Validation loop** on R1, R2, R4 and R8: render our version, `snapshot --at … --against ref.mp4` side-by-side; fix the biggest timing or easing gap; 2 to 3 rounds | compare sheets | motion-faithful: order, stagger and timing within 80 ms |
| 6. Build scenes 1 to 12 from the kit | full film | Studio preview for **you** |
| 7. Sound: music in, effects placed 1 f after picture, voice if chosen, normalise | mix | `audio --json` at −14 LUFS, hits aligned |
| 8. `snapshot --review` and `REVIEW.md`; fix | review | — |
| 9. Render 1920×1080 at 60 fps, plus 1080×1080 and 1080×1920 cut-downs | MP4s | **you** |

---

## 10. Open questions (only you can answer)

1. **Storyline:** A (recommended), B or C, or a mix such as "A with B's opening".
2. **Voice:** the brief and the references are music-driven with type carrying the words. Keep a narrator (the af_heart voice, re-recorded to the new script) or go music and type only?
3. **Music:** HyperFrames' rules rule out code-made music. Options: (a) a royalty-free track you license (Artlist, Epidemic, Musicbed, or a free library such as Pixabay), (b) the HeyGen music catalog through `/media-use`, which needs a HeyGen sign-in and may cost credits, or (c) keep v1's original track anyway.
4. **Reanimate's compare scripts:** the auto-mode check blocked `bun install` in the Reanimate repo. Allow it (one-time install of Playwright, ffmpeg-static and pixelmatch inside the cloned skill folder) or use only HyperFrames' built-in `snapshot --against` for the validation loop (enough for motion-faithful work).
