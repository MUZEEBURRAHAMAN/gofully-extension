// Recorder: picks what to record, then records the screen and the camera as separate tracks
// (so the studio can lay them out later). Chrome's own share picker and device prompts do
// the asking, so the extension needs no extra permissions.

import { saveRecording, recordingTitle, formatTime, type RecordingMode, type RecEvents } from "./recordings-db";
import { translatePage, tr } from "./i18n";
import { LiveRecording, orphanedSessions, recoverSession, discardSession, type LiveSession } from "./live-store";

declare global {
  interface Window { documentPictureInPicture?: { requestWindow(o: { width: number; height: number }): Promise<Window> } }
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const params = new URLSearchParams(location.search);
/** Opened from the popup as the start bar: a small floating window that becomes the controls. */
const barMode = params.get("bar") === "1";
if (barMode) document.body.classList.add("bar");

/** Fit the start bar window to what it shows (setup, or the slim recording controls). */
async function fitBar(): Promise<void> {
  if (!barMode || !chrome.windows) return;
  try {
    // The window that holds this page (getCurrent can answer with the focused window instead).
    const tab = await chrome.tabs.getCurrent();
    if (!tab) return;
    const chromeH = window.outerHeight - window.innerHeight; // title bar and frame
    // The card's own height plus the page padding; the page itself always fills the window.
    const main = getComputedStyle(document.querySelector("main")!);
    const content = (document.querySelector(".panel") as HTMLElement).getBoundingClientRect().height
      + parseFloat(main.paddingTop) + parseFloat(main.paddingBottom);
    const height = Math.round(content + chromeH), width = 380;
    const win = await chrome.windows.get(tab.windowId);
    const recording = document.body.classList.contains("recording");
    const scr = screen as Screen & { availLeft?: number; availTop?: number }; // Chrome has these; the DOM types don't
    // Setting up: stay centred where the popup put it, growing or shrinking about the middle.
    // Recording: move to the bottom centre of the screen, out of the way of what's being recorded.
    const place = recording
      ? { left: Math.round((scr.availLeft ?? 0) + (scr.availWidth - width) / 2), top: Math.round((scr.availTop ?? 0) + scr.availHeight - height - 24) }
      : { left: Math.round((win.left ?? 0) + ((win.width ?? width) - width) / 2), top: Math.max(0, Math.round((win.top ?? 0) + ((win.height ?? height) - height) / 2)) };
    await chrome.windows.update(tab.windowId, { height, width, ...place }).catch(() => chrome.windows.update(tab.windowId, { height, width }));
  } catch { /* a normal tab: nothing to fit */ }
}

let mode: RecordingMode = (["screen", "screen-camera", "camera"].includes(params.get("mode") || "") ? params.get("mode") : "screen") as RecordingMode;
const camSelect = $<HTMLSelectElement>("camSelect");
const micSelect = $<HTMLSelectElement>("micSelect");
const sysAudio = $<HTMLInputElement>("sysAudio");
const countdownSel = $<HTMLSelectElement>("countdown");
const camVideo = $<HTMLVideoElement>("camVideo");
const meterFill = $("meterFill");
const micNs = $<HTMLInputElement>("micNs");
const micEc = $<HTMLInputElement>("micEc");

// Mic cleanup: Chrome's built-in noise suppression and echo cancellation, remembered per device.
const pref = (k: string, d: boolean) => { try { const v = localStorage.getItem(k); return v === null ? d : v === "1"; } catch { return d; } };
micNs.checked = pref("gfMicNs", true);
micEc.checked = pref("gfMicEc", true);

if (params.get("mic") === "0") micSelect.dataset.want = "off";
if (params.get("sys") === "0") sysAudio.checked = false;
if (params.get("cd")) countdownSel.value = params.get("cd")!;

let camStream: MediaStream | null = null;
let micStream: MediaStream | null = null;
let meterRaf = 0;
let meterCtx: AudioContext | null = null;

// ── Setup: devices and previews ──────────────────────────────────────────────

const hasCamera = () => mode !== "screen";
const hasScreen = () => mode !== "camera";

function showError(msg: string | null): void {
  $("err").classList.toggle("on", !!msg);
  $("errMsg").textContent = msg || "";
}

async function listDevices(): Promise<void> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  const fill = (sel: HTMLSelectElement, kind: MediaDeviceKind, none?: string) => {
    const keep = sel.value;
    sel.innerHTML = "";
    if (none) sel.add(new Option(none, ""));
    devices.filter((d) => d.kind === kind && d.deviceId).forEach((d, i) =>
      sel.add(new Option(d.label || `${kind === "videoinput" ? "Camera" : "Microphone"} ${i + 1}`, d.deviceId)));
    if ([...sel.options].some((o) => o.value === keep)) sel.value = keep;
  };
  fill(camSelect, "videoinput");
  fill(micSelect, "audioinput", "No microphone");
  if (micSelect.dataset.want !== "off" && !micSelect.value && micSelect.options.length > 1) micSelect.selectedIndex = 1;
}

function stopStream(s: MediaStream | null): void { s?.getTracks().forEach((t) => t.stop()); }

async function startCameraPreview(): Promise<void> {
  stopStream(camStream);
  camStream = null;
  $("camPreview").classList.toggle("on", hasCamera());
  if (!hasCamera()) return;
  try {
    camStream = await navigator.mediaDevices.getUserMedia({
      video: { deviceId: camSelect.value ? { exact: camSelect.value } : undefined, width: { ideal: 1280 }, height: { ideal: 720 } },
    });
    camVideo.srcObject = camStream;
    await camVideo.play().catch(() => {});
    await listDevices();
    showError(null);
  } catch {
    showError("GoFully couldn't use your camera. Allow camera access for this page, or pick Screen.");
  }
}

async function startMicPreview(): Promise<void> {
  cancelAnimationFrame(meterRaf);
  stopStream(micStream);
  micStream = null;
  void meterCtx?.close();
  meterCtx = null;
  meterFill.style.transform = "scaleX(0)";
  $("cleanRow").style.display = micSelect.value || micSelect.dataset.want !== "off" ? "" : "none";
  if (!micSelect.value && micSelect.dataset.want === "off") return;
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { deviceId: micSelect.value ? { exact: micSelect.value } : undefined, echoCancellation: micEc.checked, noiseSuppression: micNs.checked },
    });
    await listDevices();
    if (!micSelect.value) { stopStream(micStream); micStream = null; return; }
    meterCtx = new AudioContext();
    const an = meterCtx.createAnalyser();
    an.fftSize = 512;
    meterCtx.createMediaStreamSource(micStream).connect(an);
    const buf = new Uint8Array(an.fftSize);
    const tick = () => {
      an.getByteTimeDomainData(buf);
      let peak = 0;
      for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
      meterFill.style.transform = `scaleX(${Math.min(1, (peak / 128) * 1.6)})`;
      meterRaf = requestAnimationFrame(tick);
    };
    tick();
  } catch {
    micSelect.value = "";
    showError("GoFully couldn't use your microphone. Allow microphone access, or choose No microphone.");
  }
}

function applyMode(): void {
  document.querySelectorAll<HTMLButtonElement>(".mode").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
  $("camRow").style.display = hasCamera() ? "" : "none";
  $("sysRow").style.display = hasScreen() ? "" : "none";
  $("startNote").style.display = hasScreen() ? "" : "none";
  void startCameraPreview();
}

document.querySelectorAll<HTMLButtonElement>(".mode").forEach((b) =>
  b.addEventListener("click", () => { mode = b.dataset.mode as RecordingMode; applyMode(); }));
camSelect.addEventListener("change", () => void startCameraPreview());
micSelect.addEventListener("change", () => { micSelect.dataset.want = micSelect.value ? "" : "off"; void startMicPreview(); });
for (const [box, key] of [[micNs, "gfMicNs"], [micEc, "gfMicEc"]] as const) {
  box.addEventListener("change", () => {
    try { localStorage.setItem(key, box.checked ? "1" : "0"); } catch { /* private window: the switch still applies now */ }
    void startMicPreview(); // the recording uses this stream, so restart it with the new setting
  });
}
navigator.mediaDevices.addEventListener("devicechange", () => void listDevices());

// ── Recording ────────────────────────────────────────────────────────────────

let displayStream: MediaStream | null = null;
let mixCtx: AudioContext | null = null;
let screenRec: MediaRecorder | null = null;
let camRec: MediaRecorder | null = null;
let screenChunks: Blob[] = [];
let camChunks: Blob[] = [];
let activeMs = 0;
let resumedAt = 0;
let clockTimer = 0;
let pip: Window | null = null;
let stopping = false;
let discarding = false;
let live: LiveRecording | null = null;

// ── Tab tracking: clicks, cursor and shortcut keys from the recorded tab ─────
// Chrome doesn't say which tab you picked, so every open tab briefly gets a capture handle with
// its own id; the captured track then reports the handle of the tab it shows. Only that tab gets
// the tracker. Nothing is tracked for screen or window recordings.

let events: RecEvents = { clicks: [], moves: [], keys: [] };
let trackerPort: chrome.runtime.Port | null = null;

chrome.runtime.onConnect?.addListener((port) => {
  if (port.name !== "gf-rec-tracker") return;
  trackerPort?.disconnect();
  trackerPort = port;
  port.onMessage.addListener((m: { k: string; t: number; x?: number; y?: number; label?: string }) => {
    // Only while recording (not counting down, not paused); time is recording time.
    if (!resumedAt || (!screenRec && !camRec)) return;
    const t = +(elapsed() - Math.max(0, Date.now() - m.t) / 1000).toFixed(3);
    if (t < 0) return;
    if (m.k === "m") events.moves.push([t, m.x!, m.y!]);
    else if (m.k === "c") events.clicks.push({ t, x: m.x!, y: m.y! });
    else if (m.k === "k" && m.label) events.keys.push({ t, label: m.label.slice(0, 24) });
  });
  port.onDisconnect.addListener(() => { if (trackerPort === port) trackerPort = null; });
});

type HandleTrack = MediaStreamTrack & { getCaptureHandle?: () => { handle?: string } | null };

/** Which tab the share shows, or null for a screen or window, or when it can't be told. */
async function capturedTab(track: HandleTrack): Promise<number | null> {
  // Why tracking is or isn't on, for support and tests: <body data-track="…">.
  document.body.dataset.track = `surface:${track.getSettings().displaySurface ?? "?"}`;
  if (track.getSettings().displaySurface !== "browser" || !track.getCaptureHandle || !chrome.scripting) return null;
  document.body.dataset.track = "no-handle";
  const tabs = (await chrome.tabs.query({ windowType: "normal" })).filter((t) => t.id && !t.discarded && /^(https?|file):/.test(t.url || ""));
  await Promise.all(tabs.map((t) => chrome.scripting.executeScript({
    target: { tabId: t.id! },
    func: (h: string) => { try { (navigator.mediaDevices as MediaDevices & { setCaptureHandleConfig?: (c: object) => void }).setCaptureHandleConfig?.({ handle: h, permittedOrigins: ["*"] }); } catch { /* unsupported */ } },
    args: [`gofully-tab-${t.id}`],
  }).catch(() => {})));
  for (let i = 0; i < 20; i++) {
    const m = /^gofully-tab-(\d+)$/.exec(track.getCaptureHandle()?.handle || "");
    if (m) { document.body.dataset.track = "tab"; return Number(m[1]); }
    await new Promise((r) => setTimeout(r, 75));
  }
  return null;
}

async function startTracking(): Promise<void> {
  const track = displayStream?.getVideoTracks()[0] as HandleTrack | undefined;
  if (!track) return;
  try {
    const tabId = await capturedTab(track);
    if (tabId === null) return;
    recordedTab = tabId;
    await chrome.scripting.executeScript({ target: { tabId }, files: ["rec-tracker.js"] });
    document.body.classList.add("tracking");
    addPipTools();
  } catch (e) { document.body.dataset.track = `error:${(e as Error)?.message ?? e}`; /* a page scripts can't run on (Web Store, chrome://): record without tracking */ }
}

/** The floating control window gets Draw and Blur too, so you don't have to come back here. */
function addPipTools(): void {
  const d = pip?.document;
  if (!d || d.getElementById("pipDraw")) return;
  const bar = d.querySelector(".bar");
  const stopB = d.getElementById("pipStop");
  if (!bar || !stopB) return;
  for (const [id, label, kind] of [["pipDraw", tr("Draw"), "draw"], ["pipBlur", tr("Blur"), "blur"]] as const) {
    const b = d.createElement("button");
    b.id = id;
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", () => void pageTool(kind));
    bar.insertBefore(b, stopB);
  }
  // Widen the window a little for the two extra buttons.
  try { pip!.resizeBy(110, 0); } catch { /* not allowed without a gesture */ }
}

/** The tab being recorded, when it is a tab (for tracking and the on-page tools). */
let recordedTab: number | null = null;

/** Draw on, or blur parts of, the recorded tab with GoFully's own page tools. */
async function pageTool(kind: "draw" | "blur"): Promise<void> {
  if (recordedTab === null) return;
  const tabId = recordedTab;
  try {
    await chrome.tabs.update(tabId, { active: true });
    if (kind === "draw") {
      await chrome.scripting.executeScript({ target: { tabId }, files: ["live-annotate.js"] });
      const r = await chrome.tabs.sendMessage(tabId, { type: "START_ANNOTATE_MODE" }) as { started?: boolean } | undefined;
      setToolState("draw", !!r?.started);
    } else {
      await chrome.scripting.executeScript({ target: { tabId }, files: ["live-redact.js"] });
      await chrome.tabs.sendMessage(tabId, { type: "START_LIVE_REDACT" });
      setToolState("blur", true);
    }
  } catch {
    showError("That page doesn't allow drawing or blurring.");
  }
}

function setToolState(kind: "draw" | "blur", on: boolean): void {
  for (const doc of [document, pip?.document]) {
    const b = doc?.getElementById(kind === "draw" ? (doc === document ? "drawBtn" : "pipDraw") : (doc === document ? "blurBtn" : "pipBlur"));
    b?.setAttribute("aria-pressed", String(on));
  }
}

function stopTracking(): void {
  if (recordedTab !== null) {
    // Put the page back the way it was: drawing tools away (the marks stay saved for that page).
    void chrome.tabs.sendMessage(recordedTab, { type: "STOP_ANNOTATE_MODE" }).catch(() => {});
  }
  setToolState("draw", false);
  setToolState("blur", false);
  trackerPort?.disconnect();
  trackerPort = null;
  document.body.classList.remove("tracking");
}

const pickType = (audio: boolean) => {
  const opts = audio
    ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
    : ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  return opts.find((t) => MediaRecorder.isTypeSupported(t)) || "";
};

function elapsed(): number { return (activeMs + (resumedAt ? performance.now() - resumedAt : 0)) / 1000; }

function renderClock(): void {
  const txt = formatTime(elapsed());
  $("clock").textContent = txt;
  const pc = pip?.document.getElementById("pipClock");
  if (pc) pc.textContent = txt;
}

/** Mix tab or system audio with the microphone into one track. */
function mixedAudio(): MediaStreamTrack | null {
  const sources = [
    ...(displayStream?.getAudioTracks() ?? []),
    ...(micStream?.getAudioTracks() ?? []),
  ];
  if (!sources.length) return null;
  mixCtx = new AudioContext();
  const dest = mixCtx.createMediaStreamDestination();
  for (const t of sources) mixCtx.createMediaStreamSource(new MediaStream([t])).connect(dest);
  return dest.stream.getAudioTracks()[0];
}

async function openControls(): Promise<void> {
  if (!window.documentPictureInPicture) return;
  try {
    pip = await window.documentPictureInPicture.requestWindow({ width: hasCamera() ? 260 : 300, height: hasCamera() ? 300 : 92 });
  } catch {
    pip = null;
    return;
  }
  const d = pip.document;
  d.title = "GoFully recording";
  const style = d.createElement("style");
  style.textContent = `
    html,body{margin:0;height:100%;background:#0a0a0a;color:#fff;font:500 13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden}
    body{display:flex;flex-direction:column}
    video{flex:1;min-height:0;width:100%;object-fit:cover;transform:scaleX(-1);background:#111}
    .bar{display:flex;align-items:center;gap:8px;padding:10px 12px}
    .dot{width:10px;height:10px;border-radius:50%;background:#ff4d4f;animation:b 1.2s steps(2) infinite}
    .paused .dot{animation:none;background:#888}
    @keyframes b{50%{opacity:.25}}
    #pipClock{font-variant-numeric:tabular-nums;font-weight:600;flex:1}
    button{all:unset;cursor:pointer;padding:7px 12px;border-radius:999px;background:#232323;color:#fff;font-weight:600}
    button:hover{background:#2f2f2f}
    #pipStop{background:#ff4d4f}
    button[aria-pressed="true"]{background:#1667f2}
    .count{position:fixed;inset:0;display:none;place-items:center;background:rgba(0,0,0,.6);font:700 72px/1 system-ui}
    .count.on{display:grid}`;
  d.head.append(style);
  d.body.innerHTML = `${hasCamera() ? '<video id="pipCam" muted playsinline autoplay></video>' : ""}
    <div class="bar"><span class="dot"></span><span id="pipClock">00:00</span>
    <button id="pipPause" type="button">Pause</button><button id="pipStop" type="button">Stop</button></div>
    <div class="count" id="pipCount"></div>`;
  const v = d.getElementById("pipCam") as HTMLVideoElement | null;
  if (v && camStream) { v.srcObject = camStream; void v.play().catch(() => {}); }
  d.getElementById("pipPause")!.textContent = tr("Pause");
  d.getElementById("pipStop")!.textContent = tr("Stop");
  d.getElementById("pipPause")!.addEventListener("click", togglePause);
  d.getElementById("pipStop")!.addEventListener("click", () => void stop());
  pip.addEventListener("pagehide", () => { pip = null; });
}

async function countdown(): Promise<void> {
  const n = Number(countdownSel.value) || 0;
  const pc = pip?.document.getElementById("pipCount");
  for (let i = n; i > 0; i--) {
    for (const el of [$("count"), pc]) if (el) { el.textContent = String(i); el.classList.add("on"); }
    await new Promise((r) => setTimeout(r, 1000));
  }
  for (const el of [$("count"), pc]) el?.classList.remove("on");
  // Let the hidden countdown leave the screen (two painted frames plus capture latency)
  // before recording starts, so the last number never lands in the first frame.
  if (n > 0) await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 200))));
}

async function start(): Promise<void> {
  showError(null);
  const startBtn = $<HTMLButtonElement>("startBtn");
  startBtn.disabled = true;
  try {
    // The control window needs this click's user activation, so it opens first.
    await openControls();
    if (hasScreen()) {
      displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 60 } },
        audio: sysAudio.checked,
        // Chrome-only hints: keep this tab out of the list, offer tab audio.
        ...({ selfBrowserSurface: "exclude", surfaceSwitching: "include", systemAudio: sysAudio.checked ? "include" : "exclude" } as object),
      } as DisplayMediaStreamOptions);
      displayStream.getVideoTracks()[0].addEventListener("ended", () => void stop());
    }
    events = { clicks: [], moves: [], keys: [] };
    recordedTab = null;
    if (displayStream) await startTracking();
    if (hasCamera() && !camStream) await startCameraPreview();
    if (hasCamera() && !camStream) throw new Error("camera");
    if (micSelect.value && !micStream) await startMicPreview();

    await countdown();

    const audio = mixedAudio();
    if (hasScreen() && displayStream) {
      const tracks = [displayStream.getVideoTracks()[0], ...(audio ? [audio] : [])];
      screenRec = new MediaRecorder(new MediaStream(tracks), { mimeType: pickType(!!audio), videoBitsPerSecond: 8_000_000 });
      screenChunks = [];
      screenRec.ondataavailable = (e) => { if (e.data.size) { screenChunks.push(e.data); live?.add("screen", e.data, elapsed() * 1000); } };
    }
    if (hasCamera() && camStream) {
      // Camera only: the camera track carries the sound. Otherwise the screen track does.
      const tracks = [camStream.getVideoTracks()[0], ...(!hasScreen() && audio ? [audio] : [])];
      camRec = new MediaRecorder(new MediaStream(tracks), { mimeType: pickType(!hasScreen() && !!audio), videoBitsPerSecond: 4_000_000 });
      camChunks = [];
      camRec.ondataavailable = (e) => { if (e.data.size) { camChunks.push(e.data); live?.add("camera", e.data, elapsed() * 1000); } };
    }
    // Back every chunk up to disk as it arrives, so a crash or a closed tab loses at most a second.
    const scr = displayStream?.getVideoTracks()[0]?.getSettings();
    const cam = camStream?.getVideoTracks()[0]?.getSettings();
    live = new LiveRecording({
      id: `rec-${Date.now()}`, mode, startedAt: Date.now(), activeMs: 0, beat: Date.now(),
      width: scr?.width || cam?.width || 1280, height: scr?.height || cam?.height || 720,
      screenType: screenRec?.mimeType || "", cameraType: camRec?.mimeType || "", hasAudio: !!audio,
    });
    screenRec?.start(1000);
    camRec?.start(1000);
    activeMs = 0;
    resumedAt = performance.now();
    document.body.classList.add("recording");
    void fitBar(); // the start bar shrinks to the slim controls
    clockTimer = window.setInterval(renderClock, 250);
    renderClock();
  } catch (e) {
    const name = (e as DOMException)?.name;
    cleanup();
    if (name === "NotAllowedError" && hasScreen() && !displayStream) showError("Recording didn't start: nothing was chosen to share.");
    else if ((e as Error)?.message !== "camera") showError("Recording couldn't start. Check that Chrome can share your screen, then try again.");
  } finally {
    startBtn.disabled = false;
  }
}

function togglePause(): void {
  if (!screenRec && !camRec) return;
  const recs = [screenRec, camRec].filter(Boolean) as MediaRecorder[];
  const paused = recs[0].state === "paused";
  if (paused) {
    recs.forEach((r) => r.resume());
    resumedAt = performance.now();
  } else {
    recs.forEach((r) => r.pause());
    activeMs += performance.now() - resumedAt;
    resumedAt = 0;
  }
  document.body.classList.toggle("paused", !paused);
  pip?.document.body.classList.toggle("paused", !paused);
  const label = tr(paused ? "Pause" : "Resume");
  $("pauseBtn").textContent = label;
  const pb = pip?.document.getElementById("pipPause");
  if (pb) pb.textContent = label;
  $("stateText").textContent = paused ? "Recording" : "Paused";
}

const finish = (rec: MediaRecorder | null) =>
  new Promise<void>((resolve) => {
    if (!rec || rec.state === "inactive") return resolve();
    rec.addEventListener("stop", () => resolve(), { once: true });
    rec.stop();
  });

function cleanup(): void {
  clearInterval(clockTimer);
  stopTracking();
  stopStream(displayStream);
  displayStream = null;
  void mixCtx?.close();
  mixCtx = null;
  pip?.close();
  pip = null;
  document.body.classList.remove("recording", "paused");
  void fitBar();
}

async function stop(): Promise<void> {
  if (stopping || (!screenRec && !camRec)) return;
  stopping = true;
  const duration = elapsed();
  await Promise.all([finish(screenRec), finish(camRec)]);
  const settings = displayStream?.getVideoTracks()[0]?.getSettings();
  const camSettings = camStream?.getVideoTracks()[0]?.getSettings();
  const screenType = screenRec?.mimeType || "video/webm";
  const camType = camRec?.mimeType || "video/webm";
  const hadAudio = !!(screenRec?.stream.getAudioTracks().length || camRec?.stream.getAudioTracks().length);
  screenRec = camRec = null;
  cleanup();
  stopping = false;
  const backup = live;
  live = null;
  if (discarding) { discarding = false; screenChunks = camChunks = []; await backup?.end(); return; }

  const id = backup?.session.id ?? `rec-${Date.now()}`;
  const createdAt = backup?.session.startedAt ?? Date.now();
  await saveRecording({
    id,
    createdAt,
    duration,
    width: settings?.width || camSettings?.width || 1280,
    height: settings?.height || camSettings?.height || 720,
    mode,
    title: recordingTitle(createdAt),
    screen: screenChunks.length ? new Blob(screenChunks, { type: screenType }) : null,
    camera: camChunks.length ? new Blob(camChunks, { type: camType }) : null,
    hasAudio: hadAudio,
    ...(events.clicks.length || events.moves.length || events.keys.length ? { events } : {}),
  });
  events = { clicks: [], moves: [], keys: [] };
  screenChunks = camChunks = [];
  await backup?.end(); // saved for real, so the crash backup can go
  stopStream(camStream);
  stopStream(micStream);
  if (barMode) {
    // The start bar's job is done: edit in a full tab, and close the little window.
    await chrome.tabs.create({ url: chrome.runtime.getURL(`studio.html?id=${encodeURIComponent(id)}`) });
    window.close();
    return;
  }
  location.href = `studio.html?id=${encodeURIComponent(id)}`;
}

$("startBtn").addEventListener("click", () => void start());
$("drawBtn").addEventListener("click", () => void pageTool("draw"));
$("blurBtn").addEventListener("click", () => void pageTool("blur"));
$("pauseBtn").addEventListener("click", togglePause);
$("stopBtn").addEventListener("click", () => void stop());
$("discardBtn").addEventListener("click", () => {
  if (!confirm(tr("Discard this recording? It can't be recovered."))) return;
  discarding = true;
  void stop();
});
$("restartBtn").addEventListener("click", async () => {
  if (!confirm(tr("Start over? The current take is thrown away."))) return;
  discarding = true;
  await stop();
  void start();
});
window.addEventListener("beforeunload", (e) => {
  if (screenRec || camRec) e.preventDefault();
});

// ── Recovery: a recording that never reached Stop ────────────────────────────

async function offerRecovery(): Promise<void> {
  const [s] = await orphanedSessions();
  const bar = $("recoverBar");
  if (!s) { bar.classList.remove("on"); return; }
  const when = new Date(s.startedAt).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  $("recoverText").textContent = tr("A {time} recording from {when} didn't finish saving.", { time: formatTime(s.activeMs / 1000), when });
  bar.classList.add("on");
  const act = async (fn: (s: LiveSession) => Promise<unknown>) => {
    bar.querySelectorAll("button").forEach((b) => (b.disabled = true));
    const id = await fn(s);
    if (typeof id === "string") { location.href = `studio.html?id=${encodeURIComponent(id)}`; return; }
    bar.querySelectorAll("button").forEach((b) => (b.disabled = false));
    void offerRecovery(); // there may be another one
  };
  $("recoverBtn").onclick = () => void act(recoverSession);
  $("recoverDiscardBtn").onclick = () => {
    if (!confirm(tr("Throw away the unsaved recording? It can't be recovered."))) return;
    void act((x) => discardSession(x.id));
  };
}

void translatePage();
applyMode();
void listDevices().then(() => startMicPreview());
void offerRecovery();
if (barMode) {
  // Re-fit when the setup changes height (mode, camera preview, banners).
  new ResizeObserver(() => { if (!document.body.classList.contains("recording")) void fitBar(); }).observe(document.querySelector(".panel")!);
}
