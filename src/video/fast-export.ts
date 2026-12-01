// Fast export: decode the recording frame by frame with WebCodecs, paint each frame with the same
// compose() the preview uses, and encode it straight into an MP4 or WebM file. Nothing has to play
// in real time, so a recording usually exports several times faster than its length.
//
// It throws FastExportUnsupported when this browser or this edit can't take the fast path; the
// Studio then falls back to the real-time exporter, which works everywhere.

import {
  Input, BlobSource, ALL_FORMATS, VideoSampleSink,
  Output, BufferTarget, Mp4OutputFormat, WebMOutputFormat, CanvasSource, AudioBufferSource,
  canEncodeVideo, canEncodeAudio, type VideoSample,
} from "mediabunny";
import { compose, clipLength, totalLength, loadImages, type Project, type DecodedFrame, type Events } from "./compose";
import type { Recording } from "./recordings-db";

export class FastExportUnsupported extends Error {}

export interface FastExportOptions {
  rec: Recording;
  project: Project;
  width: number;
  height: number;
  onProgress: (fraction: number) => void;
  cancelled: () => boolean;
}

export interface FastExportResult { blob: Blob; ext: "mp4" | "webm" }

const asFrame = (s: VideoSample | null): DecodedFrame | null =>
  s ? { videoWidth: s.displayWidth, videoHeight: s.displayHeight, image: s.toCanvasImageSource() } : null;

/** Decode the sound once, so each clip can be cut from it. */
async function decodeSound(blob: Blob): Promise<AudioBuffer | null> {
  try {
    return await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await blob.arrayBuffer());
  } catch {
    return null;
  }
}

/** Copy [from, to) seconds of `src` into a new buffer, scaled by `gain`. */
function slice(src: AudioBuffer, from: number, to: number, gain: number): AudioBuffer | null {
  const rate = src.sampleRate;
  const a = Math.max(0, Math.floor(from * rate));
  const b = Math.min(src.length, Math.floor(to * rate));
  if (b <= a) return null;
  const out = new AudioBuffer({ length: b - a, numberOfChannels: src.numberOfChannels, sampleRate: rate });
  for (let ch = 0; ch < src.numberOfChannels; ch++) {
    const data = src.getChannelData(ch).subarray(a, b);
    if (gain === 1) out.copyToChannel(data, ch);
    else { const scaled = new Float32Array(data.length); for (let i = 0; i < data.length; i++) scaled[i] = data[i] * gain; out.copyToChannel(scaled, ch); }
  }
  return out;
}

/** Silence of `seconds`, to keep sound and picture lined up where a clip has no sound. */
const silence = (seconds: number, channels: number, rate: number) =>
  new AudioBuffer({ length: Math.max(1, Math.round(seconds * rate)), numberOfChannels: channels, sampleRate: rate });

export async function fastExport(o: FastExportOptions): Promise<FastExportResult | null> {
  const { rec, project: p, width: w, height: h } = o;
  if (typeof VideoEncoder === "undefined" || typeof VideoDecoder === "undefined") throw new FastExportUnsupported("WebCodecs is not available");

  const mp4 = p.export.format === "mp4";
  const vcodec = mp4 ? "avc" : "vp9";
  const acodec = mp4 ? "aac" : "opus";
  if (!(await canEncodeVideo(vcodec, { width: w, height: h }))) throw new FastExportUnsupported(`can't encode ${vcodec} at ${w}×${h}`);

  const wantSound = rec.hasAudio && p.audio!.enabled;
  // Sped-up clips keep their pitch in the preview (the video element does that). Doing the same
  // offline needs a time-stretcher, so those edits use the real-time exporter for now.
  if (wantSound && p.clips.some((c) => (c.speed || 1) !== 1)) throw new FastExportUnsupported("speed changes with sound");
  if (wantSound && !(await canEncodeAudio(acodec))) throw new FastExportUnsupported(`can't encode ${acodec}`);

  await loadImages(p);
  // Open the recorded tracks
  const open = async (blob: Blob | null) => {
    if (!blob) return null;
    const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(blob) });
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) throw new FastExportUnsupported("can't decode the recording");
    return { input, sink: new VideoSampleSink(track) };
  };
  const screen = await open(rec.screen);
  const camera = await open(rec.camera);
  if (!screen && !camera) throw new FastExportUnsupported("nothing to export");

  const soundSrc = rec.screen && rec.mode !== "camera" ? rec.screen : rec.camera;
  const sound = wantSound && soundSrc ? await decodeSound(soundSrc) : null;

  // The output
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const fps = p.export.fps;
  const output = new Output({
    format: mp4 ? new Mp4OutputFormat({ fastStart: "in-memory" }) : new WebMOutputFormat(),
    target: new BufferTarget(),
  });
  const video = new CanvasSource(canvas, { codec: vcodec, bitrate: Math.round(w * h * fps * 0.12), keyFrameInterval: 2 });
  output.addVideoTrack(video, { frameRate: fps });
  const audio = sound ? new AudioBufferSource({ codec: acodec, bitrate: 160_000 }) : null;
  if (audio) output.addAudioTrack(audio);
  await output.start();

  const total = totalLength(p);
  const totalFrames = Math.max(1, Math.round(total * fps));
  let frame = 0;     // output frames written so far
  let outTime = 0;   // output seconds covered by finished clips

  try {
    for (const c of p.clips) {
      const sp = c.speed || 1;
      const len = clipLength(c);
      // Frames for this clip: count from the running total so rounding never drifts.
      const endFrame = Math.round((outTime + len) * fps);
      const n = endFrame - frame;
      const times = Array.from({ length: n }, (_, i) => c.start + ((frame + i) / fps - outTime) * sp);

      if (audio && sound) {
        const part = slice(sound, c.start, c.end, p.audio!.volume / 100);
        await audio.add(part ?? silence(len, sound.numberOfChannels, sound.sampleRate));
      }

      const screenIt = screen?.sink.samplesAtTimestamps(times);
      const cameraIt = camera?.sink.samplesAtTimestamps(times);
      let last: { s: VideoSample | null; c: VideoSample | null } = { s: null, c: null };
      for (let i = 0; i < n; i++) {
        if (o.cancelled()) { await output.cancel(); return null; }
        const s = screenIt ? (await screenIt.next()).value ?? null : null;
        const cm = cameraIt ? (await cameraIt.next()).value ?? null : null;
        // A missing frame (past the end of a track) repeats the last one rather than going blank.
        if (s) { last.s?.close(); last.s = s; }
        if (cm) { last.c?.close(); last.c = cm; }
        compose(ctx, w, h, p, asFrame(last.s), asFrame(last.c), times[i], { out: frame / fps, events: (rec.events as Events | undefined) ?? null });
        await video.add(frame / fps, 1 / fps);
        frame++;
        if (frame % 5 === 0) o.onProgress(frame / totalFrames);
      }
      last.s?.close();
      last.c?.close();
      last = { s: null, c: null };
      await screenIt?.return(undefined);
      await cameraIt?.return(undefined);
      outTime += len;
    }
    await output.finalize();
  } catch (e) {
    if (output.state !== "finalized" && output.state !== "canceled") await output.cancel().catch(() => {});
    throw e;
  } finally {
    screen?.input.dispose?.();
    camera?.input.dispose?.();
  }
  o.onProgress(1);
  const buf = (output.target as BufferTarget).buffer!;
  return { blob: new Blob([buf], { type: mp4 ? "video/mp4" : "video/webm" }), ext: mp4 ? "mp4" : "webm" };
}
