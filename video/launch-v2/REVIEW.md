# REVIEW: GoFully launch film v2

## Checks
- `hyperframes check`: ok, 0 errors, 0 warnings, after fixing contrast (accent #2A78D6 on light grounds), the "Too many tools" hold, and the 34 px countdown digits.
- `snapshot --review`: every scene start and middle, all seven seams, and phone width read correctly. Fixed from it: the first tool word showing before its tile had grown, and one empty white frame in the work → payoff whip.

## Reference validation (HyperFrames `snapshot --against`, references time-aligned with ffmpeg)
| Sequence | Reference | Round 1 gap | Fix | Round 2 |
|---|---|---|---|---|
| Short title swap | Orbix R1 ("Meet *our*") | ours staggered per word; Orbix lands the line whole | short lines land whole, accent warms 0.3 s later | matches |
| Lockup frame | Orbix R2 (lockup with corner marks) | ours dragged out from one corner (a small box over the mark) | `GF.selFrame`: appears at 94 %, eases to size in 0.6 s expo.out, handles after | matches |
| Carrier morph | Bleap R4 (dot morphing between words) | ours blurred through empty frames between shapes | instant swap with a 1.18 → 1 scale punch | matches; cadence kept at 0.4 s (Bleap 0.2 s) so each word can be read |

Sheets: `.hyperframes/cmp-c1.jpg`, `cmp-c2.jpg` → `cmp-c2-r2.jpg`, `cmp-c3.jpg` → `cmp-c3-r2.jpg`.

## Defaults avoided (from the BANNED list)
No dark void with floating UI (the navy is a column and a world, the product fills its own viewport); one light sweep only, at the payoff; no title moves after landing; no invented UI (every product pixel is a real extension frame); the popup is not reopened per feature.

## Known compromises
- The six redaction covers are wiped in one by one from the real `redact-page-2` frame; the extension applies them at once.
- The countdown's 2 and 1 are drawn over the real badge (its colours sampled from `delay-3`); the frames only contain the 3.
- Element frames are captured at a different page zoom than the redact frames; the blur swap between features hides the jump.

## Sound
Round 2: the first effect set was replaced (it was too bright and clicky, and the shutter clipped). The new set is 12 files, mostly one creator (universfield), chosen by measurement: no clipping, warm centroids (540 Hz-2.6 kHz except the shutter), short tails; countdown beeps became soft ticks; result panels get a soft notification. 44 cues, each peak one frame after its picture, levels set from measured LUFS. Measured, not heard.
