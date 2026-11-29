# GoFully 1.1.3 launch posts

Tagline everywhere: **The screenshot studio that stays on your device.**

Links to use:
- Chrome Web Store: https://chromewebstore.google.com/detail/akfbmhmdlbmljklgajkgoekobofhhofc
- Website: https://gofully-extension.vercel.app
- Source (MIT): https://github.com/MUZEEBURRAHAMAN/gofully-extension

Media to attach (all in `store-listing/`):
- Launch video, 1:34: `video/gofully-launch.mp4`
- Logo animation, 6 s: `video/gofully-logo-vertical.mp4` (Reels, Shorts, TikTok), `-square.mp4` (feed), `-wide.mp4` (YouTube, X)
- Screenshots: `screenshots/01-all-modes.png` to `05-edit.png`, promo tile `screenshots/promo-small.png`

Facts every post can rely on: free, no account, no uploads, no network requests, open source (MIT), Manifest V3, 9 capture modes, on-device OCR in 6 languages, 1.1.3 adds no new permissions. Do not claim user numbers or ratings beyond what the store shows on the day.

---

## X (Twitter)

### Launch thread (attach the launch video to post 1)

**1/7**
GoFully 1.1.3 is out.

A free Chrome extension for screenshots that never leave your computer: capture any part of a page, hide what is private, measure it, mark it up and share.

No account. No uploads. Open source.

**2/7**
9 ways to capture:

Full page, visible area, a box you drag, a scrolling panel, one element, just the text, draw on the live page, Redact page and Measure.

Long pages come out as one clean image. Sticky headers do not repeat.

**3/7**
The one I use most: Redact page.

It covers emails, card numbers, phone numbers and API keys on the live page before you capture. Click anything else to hide it too. Done puts the page back.

Private data never makes it into the image.

**4/7**
Measure works on any site: size, padding, margin, the gap between two elements, a free ruler, and a color picker that copies hex.

Handy when you are writing design feedback or checking a build against Figma.

**5/7**
Menus and tooltips vanish when you click a screenshot tool. Set a 3, 5 or 10 second delay, open the menu, and GoFully takes the shot when the countdown ends.

**6/7**
Then the editor: arrows, numbered steps, blur, text reading (6 languages, on your device), QR codes, backgrounds and 3D mockups. Save as PNG, JPG, WebP or PDF, or turn captures into a step-by-step guide.

**7/7**
Free on the Chrome Web Store:
https://chromewebstore.google.com/detail/akfbmhmdlbmljklgajkgoekobofhhofc

Code is MIT on GitHub if you want to check what it does:
https://github.com/MUZEEBURRAHAMAN/gofully-extension

Feedback welcome, I read every reply.

### Single posts (one a day after launch)

**Redact page** (attach `02-redact.png`)
Before you send a screenshot, check the corner for a customer email.

Or let GoFully cover emails, card numbers and API keys on the live page before you capture. Free, on your device.
https://gofully-extension.vercel.app

**Measure** (attach `03-measure.png`)
Hover any element for its size and padding. Click two for the gap between them. Pick any color as hex.

Measure is built into GoFully, free, works on any site.
https://gofully-extension.vercel.app

**Delay** (attach `04-menus.png`)
How do you screenshot a dropdown that closes when you click away?

GoFully: set a 5 second delay, open the menu, done.
https://gofully-extension.vercel.app

**Privacy angle**
Most screenshot extensions upload your captures to their servers.

GoFully makes no network requests at all. Capture, OCR, redaction and export all run in your browser. The code is open if you want to check.
https://github.com/MUZEEBURRAHAMAN/gofully-extension

**Logo animation** (attach `gofully-logo-wide.mp4`)
GoFully. The screenshot studio that stays on your device.

---

## Reddit

Rules first: say you built it, read each subreddit's self-promotion rules, post once per subreddit, and stay in the comments for the first few hours. Lead with what is useful, not with a link.

### r/chrome_extensions

**Title:** I built a free screenshot extension that never uploads anything: full page, Redact page, Measure, OCR (open source)

**Body:**
Hi all, I'm the developer of GoFully. 1.1.3 just went out and it is the biggest update so far, so I wanted to share it here.

What it does:
- 9 capture modes: full page, visible area, region, scrolling panel, single element, text (OCR), draw on the live page, Redact page and Measure
- Redact page covers emails, card numbers, phone numbers and API keys on the live page before you capture
- Measure shows size, padding, gaps and colors on any site
- Delayed capture (3, 5 or 10 s) for menus and tooltips
- Editor with arrows, steps, blur, backgrounds and 3D mockups; export PNG, JPG, WebP, PDF or a step-by-step guide

What it does not do: no account, no uploads, no network requests, no tracking. Text reading runs on your device in 6 languages. It is Manifest V3 and MIT licensed, and 1.1.3 adds no new permissions.

Store: https://chromewebstore.google.com/detail/akfbmhmdlbmljklgajkgoekobofhhofc
Code: https://github.com/MUZEEBURRAHAMAN/gofully-extension

I would love feedback on what is missing or confusing. Next on the roadmap: a text tool for the editor, editor shortcuts and Markdown export.

### r/SideProject

**Title:** My side project hit its biggest release: a private screenshot studio for Chrome (free, open source)

**Body:**
I started GoFully because every screenshot tool I tried either wanted an account, uploaded my captures, or put the useful parts behind a paywall.

1.1.3 is out today. It captures a full page, an element, a scrolling panel or just the text, covers private details on the live page before you capture, measures spacing and colors, and has an editor for arrows, blur and clean backgrounds. Everything runs in the browser, and the code is MIT on GitHub.

A few things I learned building it:
- Stitching long pages is mostly about sticky headers and lazy images, not the stitching itself
- Hiding sensitive text before capture is far more reliable than blurring it after
- Chrome only allows four default shortcuts per extension, so the rest have to be handled on the page

Happy to answer questions about the build. Links in the comments if that is the sub's preference.

### r/webdev (post on Showoff Saturday only)

**Title:** [Showoff Saturday] A screenshot extension with a built-in Measure tool and redaction before capture

**Body:**
Built this for my own bug reports and design reviews. Measure gives size, padding, margin and the gap between any two elements in CSS pixels, plus a color picker that copies hex. Redact page hides emails, card numbers and API keys on the live page before the capture, so test data never ends up in a ticket.

Free, no account, no uploads, MIT licensed. Feedback on the Measure overlay especially welcome.

https://github.com/MUZEEBURRAHAMAN/gofully-extension

### r/UXDesign or r/userexperience (check the rules; use the weekly thread if required)

**Title:** Free tool for design QA in the browser: measure spacing, pick colors, capture menus

**Body:**
I made GoFully partly for design QA. Hover any element for size and padding, click two for the gap, pick colors as hex, and capture hover states with a short delay. Measurements stay in the screenshot, so they work as feedback in Jira or Figma comments. Free and runs on your device. Curious what you would want added.

### r/opensource

**Title:** GoFully: an MIT-licensed Chrome screenshot extension with on-device OCR and redaction

**Body:**
GoFully is a Manifest V3 extension: full page and partial capture, on-device OCR (Tesseract, 6 languages), redaction before capture, a measure tool and an annotation editor. It makes no network requests and asks only for activeTab, tabs, scripting, offscreen, downloads and storage. A policy check in CI fails the build if the permission list changes.

Repo: https://github.com/MUZEEBURRAHAMAN/gofully-extension
Issues and PRs welcome.

---

## LinkedIn

### Main post (attach the launch video or the 5 screenshots as a carousel)

I just shipped GoFully 1.1.3, the biggest update to my screenshot extension so far.

The problem it solves is small but constant. You take a screenshot for a bug report or a client, and then you crop it, blur the email in the corner, find the file, and hope nothing private slipped through.

GoFully does that in one place, and nothing ever leaves your computer:

→ 9 ways to capture: full page, an element, a scrolling panel, just the text, and more
→ Redact page hides emails, card numbers and API keys on the live page before you capture
→ Measure shows sizes, spacing and colors on any website
→ A short delay lets you capture menus and tooltips
→ Mark it up, add a clean background, and export to PNG, JPG, WebP or PDF

It is free, needs no account, and the code is open source.

If your team sends screenshots for support, QA, design or docs, I would love to hear what would make it more useful.

Chrome Web Store: https://chromewebstore.google.com/detail/akfbmhmdlbmljklgajkgoekobofhhofc

#ChromeExtension #Productivity #Privacy #OpenSource #BuildInPublic

### Short version (for a reshare or a company page)

GoFully 1.1.3 is live: the screenshot studio that stays on your device. Capture any part of a page, hide private details before you capture, measure spacing and colors, and share. Free, no account, open source.
https://gofully-extension.vercel.app

---

## Product Hunt

**Name:** GoFully
**Tagline** (47/60): The screenshot studio that stays on your device
**Description** (≤260):
Capture a full page, one element, a scrolling panel or just the text. Hide private details before you capture, measure spacing and colors, mark it up and export. Free, no account, no uploads, open source.

**Topics:** Chrome Extensions, Productivity, Privacy, Design Tools, Developer Tools
**Pricing:** Free
**Links:** Chrome Web Store, website, GitHub

**Gallery order:**
1. Launch video (`gofully-launch.mp4`) or `01-all-modes.png` as the thumbnail
2. `02-redact.png`
3. `03-measure.png`
4. `04-menus.png`
5. `05-edit.png`
6. Logo animation (`gofully-logo-wide.mp4`)

**Thumbnail:** the GoFully symbol on navy (from the logo animation's last frame).

**Maker's first comment:**
Hi Product Hunt 👋

I'm Muzeeb, and I built GoFully because I was tired of screenshot tools that want an account, upload my captures, or charge for the basics.

GoFully is a Chrome extension that keeps everything on your computer. What you can do with it:

• Capture a full page, the visible area, a region, a scrolling panel, one element, or just the text
• Redact page: cover emails, card numbers and API keys on the live page before you capture
• Measure: sizes, padding, gaps and colors on any site
• Delay: open a menu or hover a tooltip, then capture it
• Edit: arrows, steps, blur, on-device OCR in 6 languages, QR codes, backgrounds and 3D mockups
• Export to PNG, JPG, WebP, PDF, or a step-by-step guide

It makes no network requests, and the code is MIT on GitHub, so you can check that claim yourself.

Next up: a text tool in the editor, editor shortcuts and Markdown export. What would you want after that? I will be here all day answering questions.

**Launch-day checklist:**
- Launch at 12:01 am Pacific; reply to every comment in the first 4 hours
- Post the X thread and the LinkedIn post at the same time, linking to the Product Hunt page
- Do not ask for upvotes directly; ask people to try it and share feedback

---

## Hacker News

**Title:** Show HN: GoFully – a screenshot extension that makes no network requests

**Text:**
GoFully is a Chrome extension for screenshots: full page, region, element, scrolling panel and text capture, plus an editor. I built it because most tools in this space upload captures or need an account.

A few technical notes:
- Full-page capture scrolls, captures each screen and checks the seams, and recaptures a piece when two do not line up. Sticky headers are hidden after the first screen.
- Redact page wraps matching text nodes (emails, card numbers, IBANs, API keys) on the live page and watches for text that loads later, so long captures stay covered. Done restores the DOM.
- OCR is Tesseract in an offscreen document, with language data bundled, so nothing is fetched.
- The extension page CSP only allows self, and a CI policy check fails the build if the permission list or web-accessible resources change.

It is MIT licensed: https://github.com/MUZEEBURRAHAMAN/gofully-extension

I would appreciate feedback, especially on the stitching and the redaction approach.

---

## Indie Hackers

**Title:** Shipped the biggest update to my free screenshot extension. Here is what I changed in positioning.

**Body:**
GoFully started as "a full page screenshot extension". With 1.1.3 it has nine capture modes, redaction before capture, a measure tool, on-device OCR and an editor, so "full page" undersold it.

I repositioned it as "the screenshot studio that stays on your device". The privacy part is the real difference: no account, no uploads, no network requests, open source.

What changed:
- New store screenshots in one consistent layout, each showing one feature working
- A 90-second launch video and a short logo animation for social
- The homepage hero, page titles and store copy now lead with the whole product

I kept "Full Page Screenshot" in the store name, because that is what people search for.

If you have repositioned a product after it outgrew its first feature, how did it go?

---

## Instagram Reels, TikTok, YouTube Shorts

**Logo animation** (`gofully-logo-vertical.mp4`)
Caption: The screenshot studio that stays on your device. Free on the Chrome Web Store. 🔒
Hashtags: #chromeextension #productivity #screenshot #privacy #designtools

**Launch video** (crop to 9:16 or post as is)
Caption: Screenshots, without the mess. Capture any part of a page, hide private details before you capture, measure, mark it up and share. Free, no account, nothing uploaded. Link in bio.

## YouTube (launch video)

**Title:** GoFully 1.1.3: the screenshot studio that stays on your device

**Description:**
GoFully is a free Chrome extension for screenshots that never leave your computer.

0:00 The problem
0:15 Meet GoFully
0:21 Full page capture
0:30 Redact page
0:39 Element and Draw on page
0:46 Measure
0:53 Menus and hover states
1:00 Copy text and QR codes
1:08 Edit and share
1:18 Nine capture modes
1:23 Free, no account, no uploads

Chrome Web Store: https://chromewebstore.google.com/detail/akfbmhmdlbmljklgajkgoekobofhhofc
Website: https://gofully-extension.vercel.app
Source: https://github.com/MUZEEBURRAHAMAN/gofully-extension
