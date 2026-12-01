# Video features: automated test catalogue

Generated from the spec files by `scripts/qa/video-test-catalogue.mjs`. Do not edit by hand; change the tests and run the script again.

Run everything with `npm run test:video` (needs a fresh `node build.mjs`). Loops over values (several canvas sizes, speeds, modes) run as one row here but as separate tests.

| Area | File | Cases |
|---|---|---|
| Edit model, time mapping, canvas sizes, zoom easing, time labels (unit) | `video-compose.spec.ts` | 60 |
| Popup: Image / Video tab | `29-video-popup.spec.ts` | 25 |
| Recorder: setup, recording, failures | `30-video-recorder.spec.ts` | 39 |
| Studio: playback, timeline editing, timeline zoom, menus | `31-video-studio-timeline.spec.ts` | 60 |
| Studio: inspector (styles, canvas, frame, camera, zoom, audio, folding) | `32-video-studio-inspector.spec.ts` | 63 |
| Studio: zoom page and clip page | `33-video-studio-item-pages.spec.ts` | 35 |
| Studio: export | `34-video-studio-export.spec.ts` | 27 |
| Library and saving | `35-video-library-persistence.spec.ts` | 27 |
| Accessibility, keyboard, layout, robustness | `36-video-a11y-robustness.spec.ts` | 24 |
| **Total** | | **360** |

## Edit model, time mapping, canvas sizes, zoom easing, time labels (unit)

`tests/unit/video-compose.spec.ts` · 60 cases

| ID | Case |
|---|---|
| UT-VID-01.01 | screen only: no camera, original canvas, one clip covering the recording |
| UT-VID-01.02 | screen + camera: camera on as a bottom-right bubble |
| UT-VID-01.03 | camera only: camera layout |
| UT-VID-01.04 | frame defaults are 6% padding, 2% corners, 45% shadow on Blue skies |
| UT-VID-01.05 | export defaults are MP4, 1080p, 60 fps |
| UT-VID-01.06 | feature switches default on: zooms on, sound on at 100% |
| UT-VID-01.07 | the default background exists in the background list |
| UT-VID-02.01 | fills zoomEnabled and audio when missing |
| UT-VID-02.02 | keeps values the user already chose |
| UT-VID-02.03 | returns the same object (in-place upgrade) |
| UT-VID-02.04 | survives a JSON round trip (how undo stores projects) |
| UT-VID-03.01 | a clip lasts end minus start at 1× |
| UT-VID-03.02 | 2× halves a clip's length |
| UT-VID-03.03 | 0.5× doubles a clip's length |
| UT-VID-03.04 | 4× quarters a clip's length |
| UT-VID-03.05 | speed 0 or missing counts as 1× |
| UT-VID-03.06 | total sums the kept clips |
| UT-VID-03.07 | total respects each clip's speed |
| UT-VID-03.08 | total of a single untouched clip equals the recording |
| UT-VID-04.01 | time 0 maps to the first clip's start |
| UT-VID-04.02 | inside the first clip |
| UT-VID-04.03 | the boundary belongs to the next clip |
| UT-VID-04.04 | a sped-up clip advances source time faster |
| UT-VID-04.05 | past the end clamps to the last clip's end |
| UT-VID-04.06 | negative time clamps to the first clip's start |
| UT-VID-04.07 | 0.5× advances source time at half speed |
| UT-VID-05.01 | inside the first clip |
| UT-VID-05.02 | inside a sped-up clip |
| UT-VID-05.03 | a cut-out moment has no output time |
| UT-VID-05.04 | before every clip has no output time |
| UT-VID-05.05 | the last frame maps to the total length |
| UT-VID-05.06 | round trip: output → source → output is the identity inside clips |
| UT-VID-05.07 | clips in reverse source order still map in playback order |
| UT-VID-06.01 | original keeps the recording's aspect at the requested short side |
| UT-VID-06.02 | 16:9 at 1080 is 1920×1080 |
| UT-VID-06.03 | 9:16 at 1080 is 1080×1920 |
| UT-VID-06.04 | 1:1 is square |
| UT-VID-06.05 | 4:5 at 1080 is 1080×1350 |
| UT-VID-06.06 | sizes are always even (H.264 needs even dimensions) |
| UT-VID-06.07 | unknown recording size falls back to 16:9 |
| UT-VID-06.08 | a portrait recording at original is portrait |
| UT-VID-07.01 | no zoom outside a block |
| UT-VID-07.02 | full scale in the middle of a block, at its target |
| UT-VID-07.03 | eases in: just after the start is between 1 and full |
| UT-VID-07.04 | eases out symmetrically |
| UT-VID-07.05 | scale never goes past the block's amount |
| UT-VID-07.06 | the ramp fits a very short block (never jumps to full) |
| UT-VID-07.07 | zooms switched off: never zooms |
| UT-VID-07.08 | the first matching block wins when blocks overlap |
| UT-VID-08.01 | twelve backgrounds with unique ids |
| UT-VID-08.02 | every background has a name, a swatch and a painter |
| UT-VID-08.03 | plain white and black are offered |
| UT-VID-09.01 | whole seconds |
| UT-VID-09.02 | tenths |
| UT-VID-09.03 | whole seconds round down, never up |
| UT-VID-09.04 | over an hour keeps counting minutes |
| UT-VID-09.05 | NaN, Infinity and negatives show zero |
| UT-VID-09.06 | tenths pad single-digit seconds |
| UT-VID-09.08 | tenths that round up to a whole minute carry into the minutes (never 00:60.0) |
| UT-VID-09.07 | recording titles start with 'Recording ·' and name the date |

## Popup: Image / Video tab

`tests/e2e/29-video-popup.spec.ts` · 25 cases

| ID | Case |
|---|---|
| TC-VID-POP-001 | shows an Image and a Video tab inside a labelled tablist |
| TC-VID-POP-002 | Image is selected by default and the Video section is hidden |
| TC-VID-POP-003 | choosing Video shows the three ways to record and hides the capture modes |
| TC-VID-POP-004 | the image status line and unsupported-page panel stay hidden on the Video tab |
| TC-VID-POP-005 | switching back to Image restores the capture modes |
| TC-VID-POP-006 | the Video tab is remembered the next time the popup opens |
| TC-VID-POP-007 | going back to Image is remembered too |
| TC-VID-POP-008 | each record button names what it records |
| TC-VID-POP-009 | options default to microphone on, tab audio on, 3 s countdown |
| TC-VID-POP-010 | the countdown offers Off, 3 s and 5 s |
| TC-VID-POP-011 | … opens the recorder in … mode with the chosen options |
| TC-VID-POP-012 | unticking Microphone passes mic=0 |
| TC-VID-POP-013 | unticking tab audio passes sys=0 |
| TC-VID-POP-014 | countdown ${cd ===  |
| TC-VID-POP-015 | starting a recording saves the options |
| TC-VID-POP-016 | saved options are shown the next time the popup opens |
| TC-VID-POP-017 | changing an option without recording does not save it |
| TC-VID-POP-018 | Recordings opens the Video Studio library |
| TC-VID-POP-019 | opening History hides the Image/Video switch and the Video section |
| TC-VID-POP-020 | leaving History on the Video tab brings the Video section back, not the capture modes |
| TC-VID-POP-025 | on a page where image capture isn't available, the Video tab still offers recording |
| TC-VID-POP-021 | the tabs work from the keyboard |
| TC-VID-POP-022 | the Video section has an accessible name and every control a label |
| TC-VID-POP-023 | switching tabs logs no errors |
| TC-VID-POP-024 | the Video tab fits the popup without horizontal scrolling |

## Recorder: setup, recording, failures

`tests/e2e/30-video-recorder.spec.ts` · 39 cases

| ID | Case |
|---|---|
| TC-VID-REC-001 | the mode in the link is preselected |
| TC-VID-REC-002 | an unknown mode falls back to Screen |
| TC-VID-REC-003 | with no options: Screen, tab audio on, 3 s countdown |
| TC-VID-REC-004 | Screen mode hides the camera picker and preview, shows sound and the share note |
| TC-VID-REC-005 | Camera mode hides tab audio and the share note |
| TC-VID-REC-006 | camera modes show a live, mirrored camera preview |
| TC-VID-REC-007 | switching modes updates the pressed button, rows and preview |
| TC-VID-REC-008 | the camera list is filled with the available cameras |
| TC-VID-REC-009 | the microphone list offers No microphone and picks a real mic by default |
| TC-VID-REC-010 | mic=0 in the link starts with No microphone and a still meter |
| TC-VID-REC-011 | sys=0 in the link unticks tab audio |
| TC-VID-REC-012 | cd in the link sets the countdown |
| TC-VID-REC-013 | the level meter moves with the microphone |
| TC-VID-REC-014 | choosing No microphone stops the meter |
| TC-VID-REC-015 | the Recordings link opens the Studio library |
| TC-VID-REC-016 | setup states that recording stays on the device |
| TC-VID-REC-020 | Start switches to the live view with a running clock |
| TC-VID-REC-021 | Pause freezes the clock and offers Resume |
| TC-VID-REC-022 | Resume continues the clock from where it paused |
| TC-VID-REC-023 | Stop and edit saves a screen recording and opens it in the Studio |
| TC-VID-REC-024 | the saved duration counts recorded time only, not paused time |
| TC-VID-REC-025 | Screen + camera saves the screen and camera as separate tracks |
| TC-VID-REC-026 | Camera only saves the camera with the sound and no screen |
| TC-VID-REC-027 | a recording with a microphone is marked as having sound |
| TC-VID-REC-028 | no microphone and no tab audio records a silent video |
| TC-VID-REC-029 | the saved size matches the shared screen |
| TC-VID-REC-030 | Discard, confirmed, throws the take away and returns to setup |
| TC-VID-REC-031 | Discard, cancelled, keeps recording |
| TC-VID-REC-032 | Restart, confirmed, starts a fresh take with the clock back at zero |
| TC-VID-REC-033 | Restart, cancelled, keeps the current take |
| TC-VID-REC-034 | a 3 s countdown shows 3 before recording starts |
| TC-VID-REC-035 | Chrome's Stop sharing ends the recording and saves it |
| TC-VID-REC-036 | a full record, pause and stop logs no page errors |
| TC-VID-REC-040 | cancelling Chrome's share picker explains that nothing was shared |
| TC-VID-REC-041 | a share failure for another reason gives a general retry message |
| TC-VID-REC-042 | a blocked camera explains how to fix it and doesn't record |
| TC-VID-REC-043 | a blocked microphone explains how to fix it and falls back to No microphone |
| TC-VID-REC-044 | after a failed start, a second Start works |
| TC-VID-REC-045 | the error banner is announced to screen readers |

## Studio: playback, timeline editing, timeline zoom, menus

`tests/e2e/31-video-studio-timeline.spec.ts` · 60 cases

| ID | Case |
|---|---|
| TC-VID-TL-001 | opens with one clip covering the whole recording |
| TC-VID-TL-002 | the time readout starts at 00:00.0 |
| TC-VID-TL-003 | Play advances the time and the button turns into Pause |
| TC-VID-TL-004 | Pause stops the time |
| TC-VID-TL-005 | playback stops by itself at the end |
| TC-VID-TL-006 | Play at the end starts again from the beginning |
| TC-VID-TL-007 | Back to start and Skip to end jump the playhead |
| TC-VID-TL-008 | arrow keys step 0.1 s, Shift+arrow 1 s |
| TC-VID-TL-009 | the playhead never goes before 0 or past the end |
| TC-VID-TL-010 | Home and End keys jump to the start and end |
| TC-VID-TL-011 | Space plays and pauses |
| TC-VID-TL-012 | clicking the ruler moves the playhead there |
| TC-VID-TL-013 | dragging along the ruler scrubs and shows the time on the playhead |
| TC-VID-TL-014 | the thumbnail strip fills the clip |
| TC-VID-TL-015 | the first clip is labelled with the recording's name |
| TC-VID-TL-016 | the playback controls have names and shortcuts in their tooltips |
| TC-VID-TL-020 | Split at the playhead makes two clips without changing the length |
| TC-VID-TL-021 | S splits too |
| TC-VID-TL-022 | splitting within 0.2 s of a clip edge does nothing |
| TC-VID-TL-023 | after a split the right-hand clip is selected and its page opens |
| TC-VID-TL-024 | Delete only appears when something can be deleted |
| TC-VID-TL-025 | deleting a clip removes it and shortens the video |
| TC-VID-TL-026 | the Delete key removes the selected clip |
| TC-VID-TL-027 | the last remaining clip can't be deleted |
| TC-VID-TL-028 | Undo and Redo step through edits and grey out at the ends |
| TC-VID-TL-029 | ⌘Z and ⇧⌘Z undo and redo |
| TC-VID-TL-030 | a new edit after Undo clears Redo |
| TC-VID-TL-031 | Reset appears after a cut and puts the whole recording back (and can be undone) |
| TC-VID-TL-032 | dragging a clip's left handle trims its start |
| TC-VID-TL-033 | dragging a clip's right handle trims its end |
| TC-VID-TL-034 | a trim never makes a clip shorter than 0.3 s |
| TC-VID-TL-035 | a trim is one undo step |
| TC-VID-TL-036 | clicking a clip without dragging selects it and is not an edit |
| TC-VID-TL-037 | clicking an empty part of the zoom lane clears the selection |
| TC-VID-TL-038 | cuts are saved and come back after a reload |
| TC-VID-TL-039 | playback skips a deleted middle section |
| TC-VID-TL-050 | zooming the timeline in widens the lanes and shows Fit |
| TC-VID-TL-051 | Fit brings the whole edit back into view |
| TC-VID-TL-052 | zooming out never shrinks the edit below the view |
| TC-VID-TL-053 | ⌘= zooms in, ⌘− zooms out, ⌘0 fits |
| TC-VID-TL-054 | Ctrl + scroll over the lanes zooms the timeline |
| TC-VID-TL-055 | the ruler gets finer labels as the timeline zooms in |
| TC-VID-TL-056 | ruler labels never repeat |
| TC-VID-TL-057 | right-clicking the lanes opens Add zoom, Split and Delete |
| TC-VID-TL-058 | right-clicking moves the playhead to the click, so Split cuts there |
| TC-VID-TL-059 | Escape and an outside click close the right-click menu |
| TC-VID-TL-060 | the Add menu adds a zoom at the playhead |
| TC-VID-TL-061 | Z adds a 2.5 s zoom at the playhead and selects it |
| TC-VID-TL-062 | a zoom isn't added when less than 0.6 s is left |
| TC-VID-TL-063 | the zoom lane hint shows only while there are no zooms |
| TC-VID-TL-064 | dragging a zoom block moves it along the timeline |
| TC-VID-TL-065 | dragging a zoom block's right edge changes its length |
| TC-VID-TL-066 | a zoom block can't be made shorter than 0.4 s |
| TC-VID-TL-067 | a zoom stays on the footage it was placed on when an earlier part is cut |
| TC-VID-TL-068 | a sped-up clip shows its speed on the timeline |
| TC-VID-TL-070 | the timeline opens with 72 px clip lanes |
| TC-VID-TL-071 | dragging the top edge of the timeline makes the lanes taller |
| TC-VID-TL-072 | the timeline height is remembered and double-click resets it |
| TC-VID-TL-073 | the timeline height stays between 56 and 160 px and works from the keyboard |
| TC-VID-TL-074 | the zoom lane grows with the clip lane |

## Studio: inspector (styles, canvas, frame, camera, zoom, audio, folding)

`tests/e2e/32-video-studio-inspector.spec.ts` · 63 cases

| ID | Case |
|---|---|
| TC-VID-INS-001 | canvas … resizes the preview to …×… |
| TC-VID-INS-002 | Original follows the recording's shape |
| TC-VID-INS-003 | a portrait recording previews in portrait |
| TC-VID-INS-004 | the canvas choice is saved |
| TC-VID-INS-005 | twelve backgrounds, each with a name, the default one selected |
| TC-VID-INS-006 | choosing White paints the background white |
| TC-VID-INS-007 | choosing Black paints the background black |
| TC-VID-INS-008 | hovering a background previews it without choosing it |
| TC-VID-INS-009 | padding 0 lets the screen fill the canvas edge to edge |
| TC-VID-INS-010 | more padding shows background around the screen |
| TC-VID-INS-011 | each slider shows its value next to it |
| TC-VID-INS-012 | Frame's Reset appears once the frame changes and restores the defaults |
| TC-VID-INS-013 | a slider drag is one undo step |
| TC-VID-INS-014 | arrow keys on a focused slider change the slider, not the playhead |
| TC-VID-INS-016 | Home and End on a focused slider set the slider, not the playhead |
| TC-VID-INS-015 | the folded Frame header summarises background and padding |
| TC-VID-INS-020 | the Camera section shows for screen recordings and is left out for camera-only ones |
| TC-VID-INS-021 | screen + camera opens as a bottom-right bubble |
| TC-VID-INS-022 | moving the bubble to the top left moves the camera there |
| TC-VID-INS-023 | Camera only fills the frame with the camera |
| TC-VID-INS-024 | Screen only hides the camera |
| TC-VID-INS-025 | Split puts the camera beside the screen |
| TC-VID-INS-026 | the camera switch hides and shows the camera and folds its controls |
| TC-VID-INS-027 | turning the camera back on restores the layout it had |
| TC-VID-INS-028 | position, shape, size and rounding only show for Bubble and Circle |
| TC-VID-INS-029 | a bigger bubble covers more of the screen |
| TC-VID-INS-030 | Portrait makes the bubble taller than it is wide |
| TC-VID-INS-031 | the folded Camera header names the layout and corner |
| TC-VID-INS-032 | camera settings are saved |
| TC-VID-INS-033 | five layout tiles with pictures: Screen, Camera, Bubble, Circle, Split |
| TC-VID-INS-034 | Circle hides Shape and Rounding but keeps Corner, Size and Shrink |
| TC-VID-INS-035 | Split shows Camera side, Screen fit, Width, Spacing and Rounding; Bubble options hide |
| TC-VID-INS-036 | Split with the camera on the left puts the camera on the left |
| TC-VID-INS-037 | Split Width changes how much of the frame the camera takes |
| TC-VID-INS-038 | Split Fit keeps the whole screen, showing background above and below it |
| TC-VID-INS-039 | Split settings are saved |
| TC-VID-INS-070 | each value field fills to show where its value sits |
| TC-VID-INS-071 | dragging across a value field changes the value |
| TC-VID-INS-072 | every value field has an accessible name |
| TC-VID-INS-040 | Add zoom at playhead in the Zoom section adds a zoom |
| TC-VID-INS-041 | turning zooms off keeps the blocks but dims them and stops zooming |
| TC-VID-INS-042 | adding a zoom turns zooms back on |
| TC-VID-INS-043 | the folded Zoom header counts the zooms |
| TC-VID-INS-044 | the Audio section only appears for recordings with sound |
| TC-VID-INS-045 | volume goes from 0% to 200% and is saved |
| TC-VID-INS-046 | the sound switch turns sound off and folds the volume away |
| TC-VID-INS-050 | four starter styles plus a Save style tile |
| TC-VID-INS-051 | the style matching the current look is highlighted |
| TC-VID-INS-052 | applying Night sets its background and shadow |
| TC-VID-INS-053 | applying Social switches to a 9:16 canvas |
| TC-VID-INS-054 | applying a style is one undo step |
| TC-VID-INS-055 | Save style adds the current look as a new style |
| TC-VID-INS-056 | saved styles are kept for other recordings |
| TC-VID-INS-057 | a saved style can be deleted; starter styles can't |
| TC-VID-INS-058 | style thumbnails show this recording |
| TC-VID-INS-060 | every feature section starts open |
| TC-VID-INS-061 | the chevron and the title both fold a section |
| TC-VID-INS-062 | the chevron's label says what it will do |
| TC-VID-INS-063 | folded sections stay folded in the next recording |
| TC-VID-INS-064 | folding is not an edit (no undo step, nothing saved) |
| TC-VID-INS-065 | the inspector button hides the inspector and floats Export over the stage |
| TC-VID-INS-066 | ⌘I toggles the inspector |
| TC-VID-INS-067 | with the inspector hidden, the preview stays above the timeline and clear of Export |

## Studio: zoom page and clip page

`tests/e2e/33-video-studio-item-pages.spec.ts` · 35 cases

| ID | Case |
|---|---|
| TC-VID-ITEM-001 | selecting a zoom opens its page in place of the look |
| TC-VID-ITEM-002 | the page shows where the zoom starts and how long it lasts |
| TC-VID-ITEM-003 | the Look link goes back and clears the selection |
| TC-VID-ITEM-004 | Escape goes back too |
| TC-VID-ITEM-005 | clicking a zoom block reopens its page |
| TC-VID-ITEM-006 | the target pad shows a frame of the recording |
| TC-VID-ITEM-007 | the pad has the recording's shape |
| TC-VID-ITEM-008 | a new zoom targets the middle |
| TC-VID-ITEM-009 | clicking the pad moves the target there and saves it |
| TC-VID-ITEM-010 | dragging on the pad moves the target continuously, as one undo step |
| TC-VID-ITEM-011 | the target can't leave the pad |
| TC-VID-ITEM-012 | arrow keys on the focused pad nudge the target by 2% |
| TC-VID-ITEM-013 | arrow keys on the pad don't move the playhead |
| TC-VID-ITEM-014 | the box on the pad shrinks as the zoom gets stronger |
| TC-VID-ITEM-015 | Amount runs from 1.1× to 3× and updates the block label |
| TC-VID-ITEM-016 | the preview is magnified inside the zoom and normal outside it |
| TC-VID-ITEM-017 | Remove zoom deletes it and returns to the look |
| TC-VID-ITEM-018 | the Delete key removes the selected zoom, and Undo brings it back |
| TC-VID-ITEM-019 | selecting another zoom switches the page to it |
| TC-VID-ITEM-021 | pressing Z inside an existing zoom opens it instead of stacking a second |
| TC-VID-ITEM-022 | a new zoom stops where the next one starts |
| TC-VID-ITEM-023 | no zoom is added in a gap shorter than 0.6 s before the next one |
| TC-VID-ITEM-020 | the zoom page has a labelled target slider |
| TC-VID-ITEM-030 | selecting a clip opens its page |
| TC-VID-ITEM-031 | speed offers 0.5×, 1×, 1.5×, 2× and 4× with 1× selected |
| TC-VID-ITEM-032 | …× changes the clip's length by …× |
| TC-VID-ITEM-033 | back to 1× removes the speed from the saved clip |
| TC-VID-ITEM-034 | speed applies only to the selected clip |
| TC-VID-ITEM-035 | the page shows the clip's length and its speed |
| TC-VID-ITEM-036 | the speed note says sound keeps its pitch |
| TC-VID-ITEM-037 | Split at playhead on the clip page splits |
| TC-VID-ITEM-038 | Delete clip removes it; disabled when it's the only clip |
| TC-VID-ITEM-039 | a speed change is one undo step |
| TC-VID-ITEM-040 | a 2× clip plays through in about half the time |
| TC-VID-ITEM-041 | the Look link from a clip goes back to the look |

## Studio: export

`tests/e2e/34-video-studio-export.spec.ts` · 27 cases

| ID | Case |
|---|---|
| TC-VID-EXP-001 | the status line names format, size, frame rate and length |
| TC-VID-EXP-002 | the settings menu opens and closes from its button, Escape and an outside click |
| TC-VID-EXP-003 | the menu offers MP4/WebM, 720p/1080p/Original, 30/60 fps and the original file |
| TC-VID-EXP-004 | clicks inside the menu don't close it |
| TC-VID-EXP-005 | changing settings updates the status line |
| TC-VID-EXP-006 | Original resolution uses the recording's own size |
| TC-VID-EXP-007 | the canvas shape changes the export size |
| TC-VID-EXP-008 | export settings are saved with the project |
| TC-VID-EXP-009 | the status line follows the edited length |
| TC-VID-EXP-020 | MP4 export downloads an H.264 MP4 with sound at the chosen size and rate |
| TC-VID-EXP-021 | WebM export downloads a WebM file |
| TC-VID-EXP-022 | the exported length matches the edit |
| TC-VID-EXP-023 | a deleted section is left out of the export |
| TC-VID-EXP-024 | a 2× clip exports at half its length |
| TC-VID-EXP-025 | sound switched off exports a silent video |
| TC-VID-EXP-026 | a recording without sound exports without an audio track |
| TC-VID-EXP-027 | a 9:16 canvas exports a portrait video |
| TC-VID-EXP-028 | camera-only recordings export |
| TC-VID-EXP-029 | screen + camera recordings export |
| TC-VID-EXP-030 | while exporting the capsule fills, counts up and offers Cancel |
| TC-VID-EXP-031 | when done the capsule flashes Exported, Show in folder appears and the status names the file |
| TC-VID-EXP-032 | clicking the capsule while exporting cancels without downloading |
| TC-VID-EXP-033 | a second export after a cancel works |
| TC-VID-EXP-034 | exporting pauses playback first |
| TC-VID-EXP-035 | exporting doesn't change the edit |
| TC-VID-EXP-036 | Download original saves the untouched WebM recording |
| TC-VID-EXP-037 | exporting logs no page errors |

## Library and saving

`tests/e2e/35-video-library-persistence.spec.ts` · 27 cases

| ID | Case |
|---|---|
| TC-VID-LIB-001 | with no recordings it says so and offers New recording |
| TC-VID-LIB-002 | lists every recording, newest first |
| TC-VID-LIB-003 | the header counts the recordings (one and many) |
| TC-VID-LIB-004 | each card shows the length and what was recorded |
| TC-VID-LIB-005 | cards get a thumbnail from the recording |
| TC-VID-LIB-006 | clicking a card opens it in the Studio |
| TC-VID-LIB-007 | Enter on a focused card opens it |
| TC-VID-LIB-008 | delete asks first, inside the page |
| TC-VID-LIB-009 | cancelling the delete keeps the recording |
| TC-VID-LIB-010 | Escape cancels the delete too |
| TC-VID-LIB-011 | confirming deletes the recording and updates the count, without opening it |
| TC-VID-LIB-012 | the delete confirmation focuses the Delete button |
| TC-VID-LIB-013 | search filters by title, ignoring case |
| TC-VID-LIB-014 | clearing the search shows everything again |
| TC-VID-LIB-015 | typing S or Z in the search box doesn't trigger Studio shortcuts |
| TC-VID-LIB-016 | the header links go to the library and the recorder |
| TC-VID-LIB-017 | a link to a recording that no longer exists falls back to the library |
| TC-VID-LIB-018 | the library's search box has a label |
| TC-VID-LIB-030 | the Studio header shows the recording's name, length and size |
| TC-VID-LIB-031 | a new recording opens with no saved project |
| TC-VID-LIB-032 | an edit shows Saved and is written to the device |
| TC-VID-LIB-033 | a full edit comes back after a reload |
| TC-VID-LIB-034 | undo history starts empty after a reload |
| TC-VID-LIB-035 | a project saved before the zoom and sound switches existed still opens |
| TC-VID-LIB-036 | each recording keeps its own edit |
| TC-VID-LIB-037 | deleting a recording also deletes its edit |
| TC-VID-LIB-038 | the original recording is never changed by editing |

## Accessibility, keyboard, layout, robustness

`tests/e2e/36-video-a11y-robustness.spec.ts` · 24 cases

| ID | Case |
|---|---|
| TC-VID-A11Y-001 | every icon-only button in the Studio has an accessible name |
| TC-VID-A11Y-002 | every switch and slider has a label |
| TC-VID-A11Y-003 | menus use menu roles and items use menuitem |
| TC-VID-A11Y-004 | opening a menu moves focus into it |
| TC-VID-A11Y-005 | keyboard focus is visible on dock buttons |
| TC-VID-A11Y-006 | the inspector is a labelled region and the saved note is announced |
| TC-VID-A11Y-007 | the play button's name follows its state |
| TC-VID-A11Y-008 | pressed states are exposed on every choice group |
| TC-VID-A11Y-009 | the recorder's mode buttons expose which one is chosen |
| TC-VID-A11Y-020 | a full edit is possible from the keyboard alone |
| TC-VID-A11Y-021 | shortcuts with ⌘ or Ctrl don't also fire their plain-key action |
| TC-VID-A11Y-022 | Escape closes menus first, then clears the selection |
| TC-VID-A11Y-023 | Space on a focused button presses the button instead of playing |
| TC-VID-A11Y-040 | at 1024×700 the Studio has no page scroll and nothing overlaps |
| TC-VID-A11Y-041 | resizing the window keeps the timeline fitted |
| TC-VID-A11Y-042 | a very long title is cut off with an ellipsis, not overflowing |
| TC-VID-A11Y-043 | a title with HTML in it is shown as text |
| TC-VID-A11Y-044 | a one-second recording can still be edited |
| TC-VID-A11Y-045 | a 20-second recording opens with a full thumbnail strip |
| TC-VID-A11Y-046 | many cuts and zooms stay consistent |
| TC-VID-A11Y-047 | undo keeps at most 100 steps without errors |
| TC-VID-A11Y-048 | rapid Play/Pause clicking leaves the player paused and consistent |
| TC-VID-A11Y-049 | two Studio tabs on the same recording both open |
| TC-VID-A11Y-050 | a whole editing session logs no page errors or console errors |
