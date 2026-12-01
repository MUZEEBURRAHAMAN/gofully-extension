# Website content for GoFully 1.3 (screen recording)

The copy the site uses after 1.3.0, page by page. Every claim below is checked against the extension
in `src/video/*`, `src/content/rec-tracker.ts` and the 1.3.0 package. Competitor facts are dated
(December 2026) and only those that several sources agree on are used; each page links readers to
the vendor's own pricing page.

**Positioning.** GoFully was "the screenshot studio that stays on your device". It is now **the
screenshot and screen recording studio that stays on your device**. The promise doesn't change:
free, no account, nothing uploaded. Recording is the second half of the same job: show what's on
your screen.

**Words we use.** Record, recording, Video Studio, export, on your device. Not "cloud", "AI",
"seamless", "powerful".

---

## Site-wide

| Field | New text |
|---|---|
| Title | GoFully: Free Full Page Screenshot & Screen Recorder for Chrome |
| Description | Free Chrome extension for full page screenshots and screen recording, with a video editor, redaction, OCR and markup. Everything stays on your device, with no account. |
| New keywords | screen recorder, chrome screen recorder, record screen chrome, screen recording extension, free screen recorder no watermark, record tab with audio, webcam recorder, video editor, auto zoom screen recording, loom alternative, screencastify alternative |
| SoftwareApplication | name "GoFully: Full Page Screenshot, Screen Recorder & OCR", softwareVersion 1.3.0, featureList adds the recording lines below |
| Nav | adds **Screen recorder** → `/#record` |
| Footer | Guides adds "Record your screen"; Alternatives adds "vs Loom" and "vs Screencastify" |

---

## Home

**Announcement bar.** Tag "New in 1.3". Text: "Record your screen, edit it in the Video Studio and export an MP4, free and on your device." Link "See what's new" → `/roadmap#v1-3-0`.

**Hero.**
- Eyebrow: Free · Screenshots and screen recording for Chrome
- H1: The screenshot and screen recording studio that stays on your device.
- Sub: Capture a whole page or record a walkthrough. Hide private details, add zooms and text, and share an image or an MP4. Everything runs on your computer, with no account and no watermark.
- CTAs: Add to Chrome · See it in action
- Trust: 4.9 on the Chrome Web Store · No sign-up · Nothing leaves your device

**Proof stats.** 9 ways to capture · 3 ways to record · 0 uploads · 0 watermarks.

**Problem.** "Screenshots and screen recordings shouldn't take five apps." Lead: You capture three times and stitch the pieces, open another app to blur an email, record in a tool that uploads everything, then edit it somewhere else. GoFully does the whole job in your browser.
Pairs: Five crops → One clean image · Upload the video to edit it → Record and edit on your device · Hope nobody spots the email → Covered before you share.

**Demo player.** Adds "Screen recording": 1 Open the Video tab and pick Screen · 2 Choose your mic and countdown · 3 Edit: zoom, text and clicks · 4 Name it and export an MP4.

**Feature bands** (new ones first, old ones kept):
1. **Record** (new): "Record your screen, your camera or both." Body: Pick a tab, a window or the whole screen, add your camera and microphone, and press Start. Noise suppression and echo cancellation clean up your voice, and every second is saved on your device as you go, so a crash doesn't lose the take. Points: Screen, Screen + camera or Camera only · Tab and system sound, countdown, pause and restart · Recovers a recording after a crash or a closed window. Link "How to record your screen" → guide.
2. **Video Studio** (new): "Edit it into a demo worth sharing." Body: Trim and split, speed up the slow parts, zoom in where it matters and add text, your logo or a blur box over anything private. Place your camera as a bubble, a circle or side by side, on a background of your own. Points: Zooms, text, images and blur on their own timeline lanes · Sound on its own lane, with on/off switches for sound and picture · Fades between clips, saved styles and a look for every new recording. Link "Make a product demo" → guide.
3. **Clicks and zoom** (new): "Zooms that follow your clicks." Body: Record a browser tab and GoFully notes where you clicked and which shortcuts you pressed. One click on Auto zoom adds zooms that follow your cursor, with click ripples and shortcut captions like ⌘K. Typed characters are never recorded. Points: Auto zoom, click ripples, cursor highlight, shortcut captions · Draw on or blur the page while you record · Nothing at all is noted in password fields. Link "How auto zoom works" → demo guide.
4. Export (new): "MP4 in seconds, not minutes." Body: Name the file, pick MP4 or WebM, 720p, 1080p or the original size and 30 or 60 fps. GoFully makes the file on your device, usually several times faster than the recording is long. Points: Preview and a size estimate before you export · No watermark, no length limit, no upload · The file is named the way you want it. Link → `/roadmap#v1-3-0`.
5–10: the existing Capture, Privacy, Inspect, Text, After the capture and Share bands.

**More tools grid.** Adds: Start bar (records from a small window), Crash-safe recording, Your own background, Keyboard shortcut captions. Keeps the existing nine.

**Compare.** "Five tools, or one." Adds Loom Business ($15/user/mo billed yearly, $180/yr) for "Screen recording and sharing". GoFully gets: "Screen recording with a video editor, never uploaded — replaces Loom".

**Use cases.** Adds a first tab, **Demos and walkthroughs**: "Record a product demo in one take." Record the tab, let Auto zoom follow your clicks, add a title and export an MP4 for the changelog, a sales email or a support reply. Points: Tab recording with your camera in a bubble · Auto zoom on every click · Text and blur where you need them · MP4 at 1080p, no watermark.

**Privacy.** Heading "Your screenshots and recordings never leave your computer". Body: GoFully has no server to send them to. Capture, recording, editing, OCR and redaction all run inside your browser. Facts: No account · No uploads (images and videos stay in your browser until you save them) · You stay in control (recordings stay in the Video Studio on this device; delete any of them in one click).

**How it works.** "Two clicks to your first capture or recording." 1 Add GoFully to Chrome · 2 Click the icon: Full page for a screenshot, Video for a recording · 3 Edit, then copy, save or export.

**FAQ (home).** Adds: "Can GoFully record my screen?" · "Is there a time limit or a watermark on recordings?" · "Where are my recordings stored?" (keeps the existing eight, trimmed to ten).

**Final band.** "Take a better screenshot, or record a better demo, in the next ten seconds."

---

## FAQ page — new section "Screen recording (new in 1.3)"
1. Can GoFully record my screen? Yes: a tab, a window or the whole screen, with your camera and microphone if you want.
2. Is it free, and is there a watermark or time limit? Free, no watermark, no recording limit set by GoFully. Long recordings are limited only by free space on your device.
3. Where are my recordings stored? In the extension's own storage on your device (IndexedDB). They're never uploaded. Delete one in My recordings to remove it.
4. What happens if the browser crashes while I record? Each second is saved as you go; the next time you open the recorder or the Video Studio you're offered the recording to recover.
5. Can I record my camera? Yes: Screen + camera puts you in a bubble, a circle or side by side; Camera only records just you.
6. How does Auto zoom work? When you record a tab, GoFully notes your clicks and the pointer path in that tab. Auto zoom turns the clicks into zooms that follow your cursor; you can edit or delete each one.
7. Does GoFully record what I type? No. Only shortcuts with ⌘, Ctrl or Alt and named keys like Enter are noted, never typed characters, and nothing in password fields.
8. Which formats can I export? MP4 or WebM, at 720p, 1080p or the original size, 30 or 60 fps.
9. Can I blur something in a recording? Yes, add a blur or pixelate box; it stays over what it hides when you zoom.
10. Does recording need new permissions? No. Your browser asks what to share and asks for camera and microphone access each time.

---

## Alternatives
- Index title: "Best Chrome Screenshot and Screen Recorder Alternatives (2026)". Adds Loom and Screencastify cards.
- Matrix adds rows: Screen recording · Built-in video editor · Auto zoom on clicks · Recordings stay on your device · Watermark on free recordings.
- New page **GoFully vs Loom**: Loom is built for sharing videos by link from its cloud; its free Starter plan holds 25 videos of up to 5 minutes, and Business is about $15/user/month billed yearly. GoFully records and edits on your device with no length limit, no account and no upload, and adds full screenshots. Loom is the better fit when you want instant share links, viewer analytics and comments.
- New page **GoFully vs Screencastify**: Screencastify's free plan allows 10 videos (30 minutes each) with a watermark; Starter is about $7/user/month billed yearly. GoFully: no watermark, no video count, no account. Screencastify is the better fit for classrooms that need Google Drive and assignments.
- Awesome Screenshot and Nimbus pages add a "Screen recording" row: both record; GoFully records without an account, keeps recordings on the device and edits them for free.

Fairness rule: every comparison page says what the other product does better.

---

## Guides (new)
1. **How to Record Your Screen in Chrome (With Your Camera and Sound)** — `/guides/how-to-record-your-screen-in-chrome`
2. **How to Make a Product Demo Video with Auto Zoom** — `/guides/how-to-make-a-product-demo-video`

## Roadmap
- New release **v1.3.0 · Latest · December 2026**: "Screen recording and the Video Studio", with highlights Record · Video Studio · Auto zoom and clicks · Fast export · Crash-safe · Measure upgrades, and grouped lists.
- v1.1.3 becomes Shipped. "Screen recording", "GoFully Studio" and "Video annotation" leave the Later list.

## llms.txt
Adds a Screen recording section, the two guides and the two comparisons.

## Release timing
Publish the website after 1.3.0 is approved in the Chrome Web Store, so the site never advertises a version people can't install yet. The privacy policy (already updated) can go live earlier.
