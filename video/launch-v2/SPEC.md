# SPEC: GoFully rebrand film

A rebrand reel, not a feature demo: the old look, the new mark, the new design system, then the
extension UI and the website, each before and after. Music and type only, no voice.
(The earlier feature cut is kept in `archive/features-cut/` and `store-listing/video/gofully-launch-v2.mp4`.)

```text
GOAL:    a viewer who knew GoFully sees that every surface was redesigned, and that it is one system.
OUTPUT:  HyperFrames, 1920 x 1080, rendered at 60 fps. 49.3 s.
MUSIC:   "Ambient Cinematic" by leberch (Pixabay Content License). Beatless: percussive share 0.01, no kick
         or pulse. It lifts gently from 46 s under the end card. No beat grid, no beat-locked effects.
SOURCES: old extension UI = gofully-v1.1.2.zip rendered by scripts/launch-video/ui-pages.mjs;
         new extension UI = today's dist/ by the same script; old website = commit 8ebf73e rebuilt
         locally, new website = gofully-extension.vercel.app, both by scripts/launch-video/site-shots.mjs;
         design system = dist/ds tokens.css and components.css (transitions stripped for the film).
LOOK:    old world: neutral grey #F1F1F2, plain Inter, no accent. New world: navy #014073 type column,
         canvas #FAF9F7 stage, sky #6AB0FF only on the selection, the accent word and the mark.
         Titles Inter 600 72 px, one Instrument Serif italic accent word. Nothing to read under 28 px.
OBJECTS: the selection (sky edges, white handles) frames the old icon, holds the design system,
         and its edge is the before/after wipe.
MOTION:  enter expo.out; camera, floods and wipes power2.inOut; exits power3.in. Wipes 1.0-1.1 s.
SHOTS:   old look 0-6 · old icon to new mark 6-10.5 · design system 10.5-21 (colour, type, shape,
         icons, components; 2.1 s each) · extension UI 21-35 (popup side by side, welcome, settings,
         editor wiped; 3.5 s each) · website 35-42.5 (wipe, then a scroll down the new site) ·
         end card 42.5-49.275.
SOUND:   24 cues: soft swooshes on wipes and floods, soft pops as design pieces land, the logo shimmer
         on both mark reveals, one click on the CTA. No ticks, beeps or shutter.
BANNED:  feature demos; ticks on a beat; a dark void with floating UI; invented UI; titles that move
         after landing; the logo docked in a corner.
```
