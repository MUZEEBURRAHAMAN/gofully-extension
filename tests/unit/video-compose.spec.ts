import { test, expect } from "@playwright/test";
import {
  BACKGROUNDS, canvasSize, clipLength, defaultProject, normalizeProject, outputToSource, sourceToOutput,
  totalLength, zoomAt, type Project,
} from "../../src/video/compose";
import { formatTime, recordingTitle } from "../../src/video/recordings-db";

// Pure logic behind the Video Studio: the edit model, time mapping between the edited video
// (output) and the recording (source), canvas sizes, zoom easing and time labels.

const proj = (clips: Project["clips"], extra: Partial<Project> = {}): Project => ({ ...defaultProject(10, false, false), clips, ...extra });
const close = (a: number, b: number, eps = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(eps);

test.describe("UT-VID-01 default project", () => {
  test("UT-VID-01.01 screen only: no camera, original canvas, one clip covering the recording", () => {
    const p = defaultProject(12.5, false, false);
    expect(p.version).toBe(1);
    expect(p.canvas).toBe("original");
    expect(p.clips).toEqual([{ start: 0, end: 12.5 }]);
    expect(p.zooms).toEqual([]);
    expect(p.camera.enabled).toBe(false);
    expect(p.camera.layout).toBe("screen");
  });
  test("UT-VID-01.02 screen + camera: camera on as a bottom-right bubble", () => {
    const p = defaultProject(5, true, false);
    expect(p.camera).toMatchObject({ enabled: true, layout: "bubble", corner: "br", shape: "square" });
  });
  test("UT-VID-01.03 camera only: camera layout", () => {
    expect(defaultProject(5, false, true).camera.layout).toBe("camera");
  });
  test("UT-VID-01.04 frame defaults are 6% padding, 2% corners, 45% shadow on Blue skies", () => {
    const p = defaultProject(5, false, false);
    expect([p.background, p.padding, p.corners, p.shadow]).toEqual(["blue-skies", 6, 2, 45]);
  });
  test("UT-VID-01.05 export defaults are MP4, 1080p, 60 fps", () => {
    expect(defaultProject(5, false, false).export).toEqual({ format: "mp4", quality: 1080, fps: 60 });
  });
  test("UT-VID-01.06 feature switches default on: zooms on, sound on at 100%", () => {
    const p = defaultProject(5, false, false);
    expect(p.zoomEnabled).toBe(true);
    expect(p.audio).toEqual({ enabled: true, volume: 100 });
  });
  test("UT-VID-01.07 the default background exists in the background list", () => {
    expect(BACKGROUNDS.some((b) => b.id === defaultProject(1, false, false).background)).toBe(true);
  });
});

test.describe("UT-VID-02 normalizeProject (projects saved before newer fields existed)", () => {
  test("UT-VID-02.01 fills zoomEnabled and audio when missing", () => {
    const old: any = { ...defaultProject(5, false, false) };
    delete old.zoomEnabled; delete old.audio;
    const p = normalizeProject(old);
    expect(p.zoomEnabled).toBe(true);
    expect(p.audio).toEqual({ enabled: true, volume: 100 });
  });
  test("UT-VID-02.02 keeps values the user already chose", () => {
    const p = normalizeProject({ ...defaultProject(5, false, false), zoomEnabled: false, audio: { enabled: false, volume: 40 } });
    expect(p.zoomEnabled).toBe(false);
    expect(p.audio).toEqual({ enabled: false, volume: 40 });
  });
  test("UT-VID-02.03 returns the same object (in-place upgrade)", () => {
    const p = defaultProject(5, false, false);
    expect(normalizeProject(p)).toBe(p);
  });
  test("UT-VID-02.04 survives a JSON round trip (how undo stores projects)", () => {
    const p = normalizeProject(JSON.parse(JSON.stringify(defaultProject(3, true, false))));
    expect(p.clips[0].end).toBe(3);
  });
});

test.describe("UT-VID-03 clip length and total length", () => {
  test("UT-VID-03.01 a clip lasts end minus start at 1×", () => { expect(clipLength({ start: 2, end: 5 })).toBe(3); });
  test("UT-VID-03.02 2× halves a clip's length", () => { expect(clipLength({ start: 0, end: 4, speed: 2 })).toBe(2); });
  test("UT-VID-03.03 0.5× doubles a clip's length", () => { expect(clipLength({ start: 0, end: 4, speed: 0.5 })).toBe(8); });
  test("UT-VID-03.04 4× quarters a clip's length", () => { expect(clipLength({ start: 1, end: 9, speed: 4 })).toBe(2); });
  test("UT-VID-03.05 speed 0 or missing counts as 1×", () => {
    expect(clipLength({ start: 0, end: 3, speed: 0 })).toBe(3);
    expect(clipLength({ start: 0, end: 3 })).toBe(3);
  });
  test("UT-VID-03.06 total sums the kept clips", () => { expect(totalLength(proj([{ start: 0, end: 2 }, { start: 5, end: 8 }]))).toBe(5); });
  test("UT-VID-03.07 total respects each clip's speed", () => { expect(totalLength(proj([{ start: 0, end: 2 }, { start: 2, end: 6, speed: 2 }]))).toBe(4); });
  test("UT-VID-03.08 total of a single untouched clip equals the recording", () => { expect(totalLength(defaultProject(7.3, false, false))).toBeCloseTo(7.3); });
});

test.describe("UT-VID-04 output to source time", () => {
  const p = proj([{ start: 1, end: 3 }, { start: 6, end: 10, speed: 2 }]);
  test("UT-VID-04.01 time 0 maps to the first clip's start", () => { expect(outputToSource(p, 0)).toEqual({ t: 1, clip: 0 }); });
  test("UT-VID-04.02 inside the first clip", () => { expect(outputToSource(p, 1.5)).toEqual({ t: 2.5, clip: 0 }); });
  test("UT-VID-04.03 the boundary belongs to the next clip", () => { expect(outputToSource(p, 2)).toEqual({ t: 6, clip: 1 }); });
  test("UT-VID-04.04 a sped-up clip advances source time faster", () => { expect(outputToSource(p, 3)).toEqual({ t: 8, clip: 1 }); });
  test("UT-VID-04.05 past the end clamps to the last clip's end", () => { expect(outputToSource(p, 99)).toEqual({ t: 10, clip: 1 }); });
  test("UT-VID-04.06 negative time clamps to the first clip's start", () => { expect(outputToSource(p, -5)).toEqual({ t: 1, clip: 0 }); });
  test("UT-VID-04.07 0.5× advances source time at half speed", () => {
    const slow = proj([{ start: 0, end: 2, speed: 0.5 }]);
    expect(outputToSource(slow, 2)).toEqual({ t: 1, clip: 0 });
  });
});

test.describe("UT-VID-05 source to output time", () => {
  const p = proj([{ start: 1, end: 3 }, { start: 6, end: 10, speed: 2 }]);
  test("UT-VID-05.01 inside the first clip", () => { expect(sourceToOutput(p, 2)).toBe(1); });
  test("UT-VID-05.02 inside a sped-up clip", () => { expect(sourceToOutput(p, 8)).toBe(3); });
  test("UT-VID-05.03 a cut-out moment has no output time", () => { expect(sourceToOutput(p, 4.5)).toBeNull(); });
  test("UT-VID-05.04 before every clip has no output time", () => { expect(sourceToOutput(p, 0.5)).toBeNull(); });
  test("UT-VID-05.05 the last frame maps to the total length", () => { expect(sourceToOutput(p, 10)).toBe(totalLength(p)); });
  test("UT-VID-05.06 round trip: output → source → output is the identity inside clips", () => {
    for (let out = 0; out < totalLength(p) - 0.01; out += 0.25) {
      const { t } = outputToSource(p, out);
      close(sourceToOutput(p, t)!, out);
    }
  });
  test("UT-VID-05.07 clips in reverse source order still map in playback order", () => {
    const r = proj([{ start: 5, end: 7 }, { start: 0, end: 2 }]);
    expect(outputToSource(r, 2.5)).toEqual({ t: 0.5, clip: 1 });
    expect(sourceToOutput(r, 6)).toBe(1);
  });
});

test.describe("UT-VID-06 canvas size", () => {
  const p = (canvas: Project["canvas"]) => ({ ...defaultProject(1, false, false), canvas });
  test("UT-VID-06.01 original keeps the recording's aspect at the requested short side", () => { expect(canvasSize(p("original"), 1920, 1080, 720)).toEqual({ w: 1280, h: 720 }); });
  test("UT-VID-06.02 16:9 at 1080 is 1920×1080", () => { expect(canvasSize(p("16:9"), 800, 800, 1080)).toEqual({ w: 1920, h: 1080 }); });
  test("UT-VID-06.03 9:16 at 1080 is 1080×1920", () => { expect(canvasSize(p("9:16"), 1920, 1080, 1080)).toEqual({ w: 1080, h: 1920 }); });
  test("UT-VID-06.04 1:1 is square", () => { expect(canvasSize(p("1:1"), 1920, 1080, 720)).toEqual({ w: 720, h: 720 }); });
  test("UT-VID-06.05 4:5 at 1080 is 1080×1350", () => { expect(canvasSize(p("4:5"), 1920, 1080, 1080)).toEqual({ w: 1080, h: 1350 }); });
  test("UT-VID-06.06 sizes are always even (H.264 needs even dimensions)", () => {
    for (const c of ["original", "16:9", "9:16", "1:1", "4:5"] as const) {
      for (const s of [719, 721, 1001]) {
        const { w, h } = canvasSize(p(c), 1366, 767, s);
        expect(w % 2).toBe(0);
        expect(h % 2).toBe(0);
      }
    }
  });
  test("UT-VID-06.07 unknown recording size falls back to 16:9", () => { expect(canvasSize(p("original"), 0, 0, 720)).toEqual({ w: 1280, h: 720 }); });
  test("UT-VID-06.08 a portrait recording at original is portrait", () => {
    const { w, h } = canvasSize(p("original"), 1080, 1920, 720);
    expect(h).toBeGreaterThan(w);
    expect(w).toBe(720);
  });
});

test.describe("UT-VID-07 zoom easing", () => {
  const z = { id: "a", start: 2, end: 5, scale: 2, x: 0.25, y: 0.75 };
  const p = proj([{ start: 0, end: 10 }], { zooms: [z] });
  test("UT-VID-07.01 no zoom outside a block", () => { expect(zoomAt(p, 1)).toEqual({ s: 1, x: 0.5, y: 0.5 }); });
  test("UT-VID-07.02 full scale in the middle of a block, at its target", () => { expect(zoomAt(p, 3.5)).toEqual({ s: 2, x: 0.25, y: 0.75 }); });
  test("UT-VID-07.03 eases in: just after the start is between 1 and full", () => {
    const s = zoomAt(p, 2.1).s;
    expect(s).toBeGreaterThan(1);
    expect(s).toBeLessThan(2);
  });
  test("UT-VID-07.04 eases out symmetrically", () => { close(zoomAt(p, 2.1).s, zoomAt(p, 4.9).s); });
  test("UT-VID-07.05 scale never goes past the block's amount", () => {
    for (let t = 1.5; t < 5.5; t += 0.05) expect(zoomAt(p, t).s).toBeLessThanOrEqual(2 + 1e-9);
  });
  test("UT-VID-07.06 the ramp fits a very short block (never jumps to full)", () => {
    const short = proj([{ start: 0, end: 10 }], { zooms: [{ ...z, start: 2, end: 2.4 }] });
    expect(zoomAt(short, 2.2).s).toBeLessThanOrEqual(2);
    expect(zoomAt(short, 2.2).s).toBeGreaterThan(1);
  });
  test("UT-VID-07.07 zooms switched off: never zooms", () => { expect(zoomAt({ ...p, zoomEnabled: false }, 3.5).s).toBe(1); });
  test("UT-VID-07.08 the first matching block wins when blocks overlap", () => {
    const two = proj([{ start: 0, end: 10 }], { zooms: [z, { ...z, id: "b", scale: 3, start: 3, end: 6 }] });
    expect(zoomAt(two, 4).s).toBe(2);
  });
});

test.describe("UT-VID-08 backgrounds", () => {
  test("UT-VID-08.01 twelve backgrounds with unique ids", () => {
    expect(BACKGROUNDS).toHaveLength(12);
    expect(new Set(BACKGROUNDS.map((b) => b.id)).size).toBe(12);
  });
  test("UT-VID-08.02 every background has a name, a swatch and a painter", () => {
    for (const b of BACKGROUNDS) {
      expect(b.name.length).toBeGreaterThan(0);
      expect(b.css.length).toBeGreaterThan(0);
      expect(typeof b.paint).toBe("function");
    }
  });
  test("UT-VID-08.03 plain white and black are offered", () => {
    expect(BACKGROUNDS.map((b) => b.id)).toEqual(expect.arrayContaining(["white", "black"]));
  });
});

test.describe("UT-VID-09 time labels", () => {
  test("UT-VID-09.01 whole seconds", () => { expect(formatTime(0)).toBe("00:00"); expect(formatTime(65)).toBe("01:05"); });
  test("UT-VID-09.02 tenths", () => { expect(formatTime(4.56, true)).toBe("00:04.6"); expect(formatTime(0, true)).toBe("00:00.0"); });
  test("UT-VID-09.03 whole seconds round down, never up", () => { expect(formatTime(59.99)).toBe("00:59"); });
  test("UT-VID-09.04 over an hour keeps counting minutes", () => { expect(formatTime(3725)).toBe("62:05"); });
  test("UT-VID-09.05 NaN, Infinity and negatives show zero", () => {
    expect(formatTime(NaN)).toBe("00:00");
    expect(formatTime(Infinity)).toBe("00:00");
    expect(formatTime(-3)).toBe("00:00");
  });
  test("UT-VID-09.06 tenths pad single-digit seconds", () => { expect(formatTime(7.2, true)).toBe("00:07.2"); });
  test("UT-VID-09.08 tenths that round up to a whole minute carry into the minutes (never 00:60.0)", () => {
    expect(formatTime(59.99, true)).toBe("01:00.0");
    expect(formatTime(119.96, true)).toBe("02:00.0");
    expect(formatTime(9.97, true)).toBe("00:10.0");
  });
  test("UT-VID-09.07 recording titles start with 'Recording ·' and name the date", () => {
    const t = recordingTitle(new Date(2026, 10, 14, 16, 18).getTime());
    expect(t.startsWith("Recording · ")).toBe(true);
    expect(t).toContain("2026");
    expect(t).toContain(" at ");
  });
});
