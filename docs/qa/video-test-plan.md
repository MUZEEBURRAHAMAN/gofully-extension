# GoFully video features: test plan

Version 1.0 · 15 Nov 2026 · covers the v1.3 video work (popup Video tab, recorder, Video Studio, Recordings library).

This plan has two halves:

- **Automated** (373 tests): unit tests for the edit model and end-to-end tests that drive the real extension in Chromium with Chrome's fake camera, microphone and screen. The full list, generated from the code, is in [video-test-catalogue.md](video-test-catalogue.md).
- **Manual** (125 cases below): what automation can't reach. That means real share pickers and devices, the floating control window, system audio, long recordings, other operating systems, screen readers, file compatibility and visual quality.

---

## 1. Scope

**In scope**

| Area | What it covers |
|---|---|
| Popup Video tab | Image/Video switch, the three record buttons, mic/tab-audio/countdown options, Recordings link, behaviour with History and on pages where image capture isn't available |
| Recorder | Mode choice, camera and mic pickers, level meter, camera preview, countdown, floating control window, pause/resume, restart, discard, stop and edit, Chrome's "Stop sharing", error handling |
| Video Studio | Preview, playback, transport, timeline (split, trim, delete, undo/redo, reset, timeline zoom, right-click and Add menus), inspector (styles, canvas, frame, camera, zoom, audio, folding), zoom page, clip page and speed, export, inspector toggle |
| Recordings library | List, order, thumbnails, search, open, delete with confirmation |
| Storage | Recordings and edits in IndexedDB, autosave, reload, old projects, per-recording edits |

**Out of scope for this release**: auto zoom on clicks, cursor effects, keystrokes, captions, sharing links, crash recovery, faster-than-real-time export, translations of the new video text (English only today). Each has its own roadmap item.

## 2. Test approach

| Level | Tool | Where |
|---|---|---|
| Unit | Playwright test runner, pure TypeScript | `tests/unit/video-compose.spec.ts` |
| End to end | Playwright + Chromium with the built extension, fake media devices | `tests/e2e/29-…36-video-*.spec.ts`, fixture `tests/fixtures/video.ts` |
| Exported-file checks | `ffprobe` (container, codec, size, frame rate, duration, audio) | inside `34-video-studio-export.spec.ts` |
| Manual | Real Chrome on real hardware | section 6 of this plan |

How the automated suite stays fast and stable:

- One Chromium per worker, launched with `--use-fake-device-for-media-stream`, `--use-fake-ui-for-media-stream` and `--auto-select-desktop-capture-source="Entire screen"`.
- Before every test, all video state is wiped: recordings, saved styles, folded sections, popup tab and options.
- Studio tests don't record live. `seedRecording()` builds real WebM tracks in the page and stores them where the recorder would. The screen footage is blue, the camera footage is orange, and both carry a frame counter, a moving yellow block and a 440 Hz tone. Because the colours are known, tests can check what the preview draws by reading pixel colours.
- Failure paths (cancelled share, blocked camera or mic, Chrome's Stop sharing) are simulated by replacing the media calls before the page loads.

## 3. How to run

```bash
node build.mjs
```

```bash
npm run test:video
```

```bash
npx playwright test tests/e2e/34-video-studio-export.spec.ts
```

```bash
HEADED=true npx playwright test tests/e2e/31-video-studio-timeline.spec.ts -g "TL-02"
```

```bash
node scripts/qa/video-test-catalogue.mjs
```

The full run takes about 20 minutes on one worker. Export tests need `ffprobe` on the PATH and skip themselves without it. Reports go to `tests/results/test-results.json`, and traces of failed tests to `test-results/`.

## 4. Environments

| | Minimum | Also test (manual) |
|---|---|---|
| Browser | Chrome stable | Chrome beta, Edge stable, Brave (Chromium) |
| OS | macOS 15+ | Windows 11, Ubuntu 24.04, ChromeOS |
| Displays | 1440×900 | 4K at 200% scale, two monitors with different scales, 1366×768 laptop |
| Devices | Built-in camera and mic | USB webcam, Bluetooth headset, no camera at all, virtual camera (OBS) |

## 5. Entry, exit and severity

**Entry**: build succeeds, type check clean, `npm run test:video` green on the build under test.

**Exit for release**:
- All P1 manual cases pass on macOS and Windows.
- All P2 manual cases pass on at least one OS.
- No open Critical or High bugs.
- Automated suite green twice in a row (no flaky tests).

| Severity | Meaning | Example |
|---|---|---|
| Critical | Data loss, recording lost, extension unusable | Stop and edit loses the recording |
| High | Core flow broken or wrong output | Export has no sound; cut sections appear in the export |
| Medium | Feature works with a workaround or looks wrong | Bubble overlaps the frame edge; label wrong |
| Low | Cosmetic | 1px misalignment, tooltip typo |

Priority in the manual tables: **P1** blocks release, **P2** should pass before release, **P3** nice to verify.

---

## 6. Manual test cases

Each case: preconditions (if any), steps, expected result. Record Pass/Fail, OS, Chrome version, build and notes for each run.

### 6.1 Popup Video tab (MT-VID-POP)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-POP-01 | P1 | On a normal web page, open the popup and choose Video | Record screen, Screen + camera, Camera only, the three options and Recordings are shown; capture modes are hidden |
| MT-VID-POP-02 | P1 | Choose Record screen | Popup closes; a Recorder tab opens in Screen mode with the popup's options applied |
| MT-VID-POP-03 | P2 | On chrome://extensions, open the popup | Image tab says capture isn't available here; Video tab still lets you record |
| MT-VID-POP-04 | P2 | Choose Video, close the popup, reopen it on another site | Video tab is still selected |
| MT-VID-POP-05 | P2 | Untick Microphone, set countdown Off, record | Recorder opens with No microphone and countdown Off; reopening the popup shows the same options |
| MT-VID-POP-06 | P3 | Open the popup at 200% browser zoom | No horizontal scroll; all three buttons readable |
| MT-VID-POP-07 | P3 | Switch to dark mode in the OS | Video tab colours follow the theme; text stays readable |
| MT-VID-POP-08 | P2 | Navigate the popup with Tab and Enter only | Can reach Video, each record button, each option and Recordings; focus ring visible |

### 6.2 Recorder: devices and permissions (MT-VID-DEV)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-DEV-01 | P1 | Fresh profile, open the recorder in Screen + camera | Chrome asks for camera and microphone; after Allow, a live mirrored camera preview and moving meter appear |
| MT-VID-DEV-02 | P1 | Fresh profile, deny camera | Message explains how to allow camera access or pick Screen; Start does not record |
| MT-VID-DEV-03 | P1 | Fresh profile, deny microphone | Message explains it; Microphone falls back to No microphone; recording without sound still works |
| MT-VID-DEV-04 | P2 | Plug in a USB webcam with the recorder open | It appears in the Camera list without reloading |
| MT-VID-DEV-05 | P2 | Pick the USB webcam | Preview switches to it within a second |
| MT-VID-DEV-06 | P2 | Pair a Bluetooth headset and pick its mic | Meter moves when speaking into the headset |
| MT-VID-DEV-07 | P2 | Machine with no camera; open in Camera mode | Clear camera error; Screen mode still works |
| MT-VID-DEV-08 | P3 | Use a virtual camera (OBS) | Listed and recordable like a real camera |
| MT-VID-DEV-09 | P2 | Camera already in use by another app (Zoom, FaceTime) | Clear error, no hang; works after the other app releases it |
| MT-VID-DEV-10 | P3 | Revoke camera permission in site settings while the recorder is open, then switch camera | Error message shown; no crash |

### 6.3 Recorder: Chrome's share picker (MT-VID-SHR)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-SHR-01 | P1 | Start in Screen mode; in Chrome's picker choose a Chrome tab | Recording starts; the recorder's own tab is not offered in the list |
| MT-VID-SHR-02 | P1 | Choose a window | Recording shows only that window |
| MT-VID-SHR-03 | P1 | Choose Entire screen | Whole screen recorded |
| MT-VID-SHR-04 | P1 | Click Cancel in the picker | "Recording didn't start: nothing was chosen to share."; Start works again |
| MT-VID-SHR-05 | P1 | Tab share with "Also share tab audio" on; play a YouTube video in that tab | Exported video has the tab's sound |
| MT-VID-SHR-06 | P2 | Windows: Entire screen with "Also share system audio" | System sound is recorded |
| MT-VID-SHR-07 | P2 | macOS: share Entire screen and play music | No system audio (Chrome limitation); mic still recorded; nothing errors |
| MT-VID-SHR-08 | P2 | While sharing a tab, use Chrome's "Share this tab instead" on another tab | Recording continues with the new tab, no gap or crash |
| MT-VID-SHR-09 | P1 | Click Chrome's "Stop sharing" bar | Recording stops and opens in the Studio with everything up to that moment |
| MT-VID-SHR-10 | P2 | Close the shared tab while recording | Recording stops and saves |
| MT-VID-SHR-11 | P3 | Share a window, then minimise it | No crash; recording either shows the last frame or continues when restored |
| MT-VID-SHR-12 | P2 | Two monitors: share the second one | Correct monitor recorded at its own resolution |
| MT-VID-SHR-13 | P2 | Admin policy that blocks screen capture | Clear error, no hang |

### 6.4 Recorder: the session (MT-VID-SES)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-SES-01 | P1 | Start with a 3 s countdown | 3, 2, 1 shown on the page and in the control window; recording starts after "1" |
| MT-VID-SES-02 | P1 | Start recording | A small floating control window opens with camera (if any), clock, Pause and Stop; it stays on top of other apps |
| MT-VID-SES-03 | P1 | Click Pause in the control window, wait 5 s, Resume | Clock freezes, then resumes; the export has no 5 s gap |
| MT-VID-SES-04 | P1 | Click Stop in the control window | Recording opens in the Studio |
| MT-VID-SES-05 | P2 | Close the control window with its × while recording | Recording keeps going; can still stop from the recorder tab or Chrome's bar |
| MT-VID-SES-06 | P2 | Drag and resize the control window | Moves and resizes freely; camera stays framed |
| MT-VID-SES-07 | P2 | Switch to another app for 1 minute while recording | Recording continues; clock correct on return |
| MT-VID-SES-08 | P1 | Try to close the recorder tab while recording | Chrome asks to confirm leaving |
| MT-VID-SES-09 | P1 | Discard during recording, confirm | Nothing saved; back to setup |
| MT-VID-SES-10 | P2 | Restart during recording, confirm | New take starts at 00:00; only the new take is saved |
| MT-VID-SES-11 | P2 | Lock the computer for 30 s during recording, unlock | Recording continues or stops cleanly; never loses what was recorded before the lock |
| MT-VID-SES-12 | P2 | Unplug the USB webcam during a camera recording | No crash; Stop still saves what was recorded |
| MT-VID-SES-13 | P2 | Unplug the headset mic during recording | No crash; Stop saves |
| MT-VID-SES-14 | P3 | Start two recorder tabs at once | Second one either works or explains it can't; neither corrupts the other |
| MT-VID-SES-15 | P1 | Record Screen + camera for 30 s while talking | Studio opens with screen and camera as separate tracks; lips and voice in sync |
| MT-VID-SES-16 | P1 | Camera only, 30 s, talking | Studio opens with the camera full frame and sound |
| MT-VID-SES-17 | P1 | Record Entire screen with a 3 s countdown, open it in the Studio and step to the first frame | The countdown number is not in the first frame |

### 6.5 Long recordings and performance (MT-VID-PERF)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-PERF-01 | P1 | Record 10 minutes of Screen + camera | Saves; Studio opens in under 10 s; timeline thumbnails appear |
| MT-VID-PERF-02 | P2 | Record 30 minutes | Saves without the tab crashing; note memory use in Chrome's Task Manager |
| MT-VID-PERF-03 | P3 | Record 60 minutes | Saves, or fails with a clear message (record which) |
| MT-VID-PERF-04 | P2 | Export the 10-minute recording at 1080p 60 fps | Completes; progress keeps moving; file plays end to end; sound in sync at the end |
| MT-VID-PERF-05 | P2 | Scrub quickly across a 10-minute timeline | Playhead and time follow the pointer; preview catches up within a second |
| MT-VID-PERF-06 | P2 | 4K screen at 200% scale, record and edit | Preview sharp; export at Original keeps the full resolution |
| MT-VID-PERF-07 | P3 | Low-end laptop (4 GB RAM), record 5 minutes with camera | No dropped recording; playback may stutter but export is smooth |
| MT-VID-PERF-08 | P2 | Disk nearly full, try to record 10 minutes | Fails with a clear message, never a silent loss |
| MT-VID-PERF-09 | P3 | Keep 20 recordings in the library | Library opens in under 3 s; thumbnails load progressively |

### 6.6 Studio: preview, playback and timeline (MT-VID-STU)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-STU-01 | P1 | Open a 30 s recording; play to the end | Smooth playback; stops at the end; time reads total / total |
| MT-VID-STU-02 | P1 | Split twice, delete the middle, play through the cut | Playback jumps cleanly over the removed part; no flash of removed footage |
| MT-VID-STU-03 | P1 | Trim both ends with the handles | Handles follow the pointer; preview shows the frame under the handle |
| MT-VID-STU-04 | P2 | Undo 10 times then Redo 10 times after a mixed edit | Every step comes back exactly |
| MT-VID-STU-05 | P2 | Zoom the timeline in fully, scroll sideways, play | Timeline follows the playhead |
| MT-VID-STU-06 | P2 | Right-click a zoom block | Menu opens without moving the playhead; Delete removes that zoom |
| MT-VID-STU-07 | P2 | Trackpad pinch over the timeline (Ctrl + scroll) | Zooms around the pointer, not the left edge |
| MT-VID-STU-08 | P2 | Add 3 zooms, play through them | Each eases in and out; no jump at the start or end |
| MT-VID-STU-09 | P1 | Set a zoom target on a button in the recording, play | Zoom pushes in on that button |
| MT-VID-STU-10 | P2 | Set a clip to 2× and play | Video and sound run at double speed; voice keeps its pitch |
| MT-VID-STU-11 | P3 | Set a clip to 0.5× | Slow motion; sound stays understandable |
| MT-VID-STU-12 | P2 | Hide the inspector (⌘I), play and export | Floating Export works; preview isn't covered |
| MT-VID-STU-13 | P2 | Resize the browser window narrow and wide | Preview, dock and inspector reflow without overlap |
| MT-VID-STU-14 | P3 | Open the same recording in two tabs, edit in both | Last saved edit wins; no crash (known limitation: no live sync) |
| MT-VID-STU-15 | P2 | Drag the top edge of the timeline up and down, double-click it, reopen the Studio | Lanes grow and shrink between 56 and 160 px; double-click resets; the height is remembered |

### 6.7 Studio: look and layout (MT-VID-LOOK)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-LOOK-01 | P1 | Try every canvas shape | Preview reshapes; screen stays centred and uncropped |
| MT-VID-LOOK-02 | P2 | Hover across all 12 backgrounds | Each previews instantly; leaving restores the chosen one |
| MT-VID-LOOK-03 | P2 | Padding 0 and corners 0 | Screen fills edge to edge, square corners |
| MT-VID-LOOK-04 | P2 | Shadow 0 vs 100 on a light background | Shadow clearly visible at 100, gone at 0 |
| MT-VID-LOOK-05 | P1 | Each camera layout in 16:9 and 9:16 | Bubble, Circle, Split, Camera only, Screen only all look right in both shapes; nothing clipped |
| MT-VID-LOOK-06 | P2 | Bubble in each corner, sizes 12% and 50% | Stays inside the frame with a margin |
| MT-VID-LOOK-07 | P2 | Portrait bubble with rounding 50% | Pill shape, camera not stretched |
| MT-VID-LOOK-08 | P2 | Save a style, open another recording, apply it | Same look applied |
| MT-VID-LOOK-09 | P3 | Save 10 styles | Strip scrolls sideways; Save style tile reachable |
| MT-VID-LOOK-10 | P2 | Fold sections, close the browser, reopen a recording | Same sections folded |
| MT-VID-LOOK-11 | P1 | Split: camera Left and Right, Screen Fit and Fill, Width 25% and 60%, Spacing 0% and 10%, in 16:9 and 9:16 | Camera on the chosen side (top for Left in portrait); Fill crops the screen to its side, Fit shows all of it; nothing clipped |
| MT-VID-LOOK-12 | P2 | Bubble with Shrink 60%, add a zoom, play through it | Bubble eases smaller as the zoom pushes in and back as it leaves; Shrink 0% keeps it the same size |
| MT-VID-LOOK-13 | P2 | Open a Screen-only recording | Camera section says there's no camera and offers Record with camera, which opens the recorder in Screen + camera |

### 6.8 Export and files (MT-VID-EXP)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-EXP-01 | P1 | Export MP4 1080p 60 fps of an edited Screen + camera recording | File downloads; plays in QuickTime and VLC; the look, cuts, zooms and speed all match the preview |
| MT-VID-EXP-02 | P1 | Play the export on Windows (Films & TV) | Plays with sound |
| MT-VID-EXP-03 | P1 | Upload the MP4 to Slack, X and LinkedIn | Each accepts it and plays it |
| MT-VID-EXP-04 | P2 | Export WebM, open in Chrome and VLC | Plays with sound |
| MT-VID-EXP-05 | P1 | Check lip-sync at the start, middle and end of a 2-minute export | Voice matches lips everywhere (within one frame) |
| MT-VID-EXP-06 | P2 | Export with volume 200% and 25% | Louder and quieter than the original respectively; no distortion at 200% on normal speech |
| MT-VID-EXP-07 | P2 | Switch tabs during an export | Export keeps going (note: may slow down; record the result) |
| MT-VID-EXP-08 | P2 | Cancel an export halfway | No file saved; can export again |
| MT-VID-EXP-09 | P2 | Show in folder after export | Opens the Downloads folder with the file selected |
| MT-VID-EXP-10 | P2 | Chrome set to "Ask where to save each file" | Save dialog appears with the recording's name; cancelling the dialog leaves the Studio usable |
| MT-VID-EXP-11 | P3 | Export at Original from a 4K recording | File is 4K; note export time |
| MT-VID-EXP-12 | P2 | Download original | Untouched WebM of the recording, before any edit |
| MT-VID-EXP-13 | P1 | Check the network panel during record, edit and export | No requests to any server; everything stays on the device |

### 6.9 Library and storage (MT-VID-LIB)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-LIB-01 | P1 | Record three times, open Recordings | All three, newest first, with thumbnails and lengths |
| MT-VID-LIB-02 | P1 | Delete one, confirm | Gone; the others untouched; it never comes back after a restart |
| MT-VID-LIB-03 | P1 | Restart Chrome and open Recordings | All recordings and their edits are still there |
| MT-VID-LIB-04 | P1 | Update the extension to a newer build | Recordings and edits survive |
| MT-VID-LIB-05 | P2 | Remove and reinstall the extension | Recordings are gone (expected, stored on the device); empty state shown |
| MT-VID-LIB-06 | P2 | Incognito window with the extension allowed | Recording works; recordings don't persist after incognito closes (record actual behaviour) |
| MT-VID-LIB-07 | P2 | Search for part of a recording's date | Matching recordings shown |
| MT-VID-LIB-08 | P3 | Clear "Cookies and site data" for all sites | Record whether recordings survive, and note it in the help page |

### 6.10 Accessibility (MT-VID-A11Y)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-A11Y-01 | P1 | VoiceOver (macOS): set up and record a video using only the keyboard and VoiceOver | Every control is announced with a name and state; recording can be started and stopped |
| MT-VID-A11Y-02 | P1 | NVDA (Windows): edit in the Studio (split, zoom, speed, export) | Buttons, switches, sliders and menus announced; the zoom target pad announces its position |
| MT-VID-A11Y-03 | P2 | Keyboard only in the Studio for a full edit | Possible without a mouse; focus is always visible; no focus traps |
| MT-VID-A11Y-04 | P2 | OS "Reduce motion" on | Dock tools appear without sliding; nothing essential is lost |
| MT-VID-A11Y-05 | P2 | Windows High Contrast | Controls, selection and playhead stay visible |
| MT-VID-A11Y-06 | P2 | Browser zoom 200% in the Studio | Inspector scrolls; nothing overlaps or is cut off |
| MT-VID-A11Y-07 | P3 | Check text contrast of dock and inspector labels | 4.5:1 for text, 3:1 for icons and focus rings |

### 6.11 Cross-browser and OS (MT-VID-X)

| ID | P | Steps | Expected |
|---|---|---|---|
| MT-VID-X-01 | P1 | Run MT-VID-SES-15, MT-VID-STU-02 and MT-VID-EXP-01 on Windows 11 | Same results as macOS |
| MT-VID-X-02 | P2 | Same three on Ubuntu | Same results; note any tab-audio differences |
| MT-VID-X-03 | P2 | Same three on ChromeOS | Same results |
| MT-VID-X-04 | P2 | Same three in Edge | Same results |
| MT-VID-X-05 | P3 | Same three in Brave with shields up | Same results, or a documented difference |
| MT-VID-X-06 | P2 | Chrome beta | No regressions |

### 6.12 Exploratory charters (MT-VID-EXPL)

Time-boxed sessions, 45 minutes each. Log every surprise.

| ID | P | Charter |
|---|---|---|
| MT-VID-EXPL-01 | P1 | Break the recorder: click Start, Pause, Stop and Discard as fast as you can in every order, during the countdown and right after starting |
| MT-VID-EXPL-02 | P1 | Break the timeline: trim, drag zooms past the ends, split at the exact edges, undo across a reset |
| MT-VID-EXPL-03 | P2 | Odd recordings: 1 s long, portrait, a shared window that resizes during recording, a recording with no sound |
| MT-VID-EXPL-04 | P2 | Interruptions: sleep, network off, Chrome update prompt, low battery, during recording and during export |
| MT-VID-EXPL-05 | P2 | First-time user: with no instructions, record and export a 1-minute demo. Note every hesitation |
| MT-VID-EXPL-06 | P3 | Hostile input: rename files with emoji and very long names; record a page whose title contains HTML |

---

## 7. Traceability

| Area | Automated | Manual | Total |
|---|---:|---:|---:|
| Edit model (unit) | 60 | – | 60 |
| Popup Video tab | 28 | 8 | 36 |
| Recorder (setup, devices, share, session, failures) | 40 | 40 | 80 |
| Studio timeline and playback | 60 | 15 | 75 |
| Studio inspector and look | 69 | 13 | 82 |
| Zoom and clip pages | 38 | (in Studio) | 38 |
| Export and files | 27 | 13 | 40 |
| Library and storage | 27 | 8 | 35 |
| Accessibility and robustness | 24 | 7 | 31 |
| Performance, cross-browser, exploratory | – | 21 | 21 |
| **Total** | **373** | **125** | **498** |

Automated counts are tests as they run (loops over values counted separately). Regenerate the per-case list with `node scripts/qa/video-test-catalogue.mjs`.

## 8. Bugs found while writing this suite (all fixed)

| Bug | Severity | Found by |
|---|---|---|
| Time labels showed 00:60.0 instead of 01:00.0 when tenths rounded up | Medium | UT-VID-09.08 |
| While scrubbing, the time and playhead froze until the video caught up | Medium | TC-VID-TL-013 |
| Ruler stopped adding detail beyond half-second steps when zoomed in | Low | TC-VID-TL-055 |
| With the inspector hidden, the floating Export panel overlapped the preview by 2px | Low | TC-VID-INS-067 |
| Pressing Z inside an existing zoom stacked a second, unreachable zoom on top | High | TC-VID-ITEM-019, -021 |
| Home/End on a focused slider also moved the playhead | Medium | TC-VID-ITEM-019, TC-VID-INS-016 |
| Space on a focused button played the video instead of pressing the button | High (accessibility) | TC-VID-A11Y-023 |
| The countdown's last number could land in the first recorded frame | Medium | TC-VID-REC-034b, reported from real use |
| Screen-only recordings hid the Camera section, with no hint how to add a camera | Medium | TC-VID-INS-020b, reported from real use |

## 9. Known limitations (not bugs for this release)

- New video text is English only.
- Export runs in real time and needs the tab to stay open.
- A crash or closed tab during recording loses the take (no recovery yet).
- macOS can't record system audio from Entire screen (Chrome limitation); tab audio works.
- Two Studio tabs on one recording don't sync; the last save wins.
- The Cutout camera layout (background removal) is not built yet; it needs an on-device segmentation model and was deferred.
