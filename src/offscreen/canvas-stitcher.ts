import type { CaptureFrame } from "../types";
import { loadImage, canvasToBlob, needsTiling, computeTiles } from "../utils/image";
import { createWorker } from "tesseract.js";
import { scanCodes } from "../utils/codes";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "OFFSCREEN_PING") {
    sendResponse({ ok: true });
    return true;
  }
  // Named apart from the service worker's SCAN_CODES: pages send that one to the worker, and the
  // offscreen document hears every runtime message, so a shared name would answer first with nothing.
  if (message.type === "OFFSCREEN_SCAN_CODES") {
    const dataUrl = message.payload?.dataUrl;
    if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
      sendResponse({ codes: [] });
      return false;
    }
    (async () => {
      try {
        const bitmap = await createImageBitmap(await (await fetch(dataUrl)).blob());
        const codes = await scanCodes(bitmap);
        bitmap.close();
        sendResponse({ codes });
      } catch {
        sendResponse({ codes: [] });
      }
    })();
    return true;
  }
  if (message.type === "PERFORM_OCR") {
    const { dataUrl, lang, words: wantWords } = message.payload as { dataUrl: string; lang?: string; words?: boolean };
    const ocrLang = lang || "eng";
    (async () => {
      let worker: any = null;
      try {
        const workerPath = chrome.runtime.getURL("assets/tesseract-worker.min.js");
        // Plain loader + separate .wasm (the worker finds it next to itself), not the build that inlines
        // the WebAssembly as a 4.6 MB base64 string, which reads as concealed code to store review.
        const corePath = chrome.runtime.getURL("assets/tesseract-core.js");
        const langPath = chrome.runtime.getURL("assets");

        // Tesseract's own worker/WASM instantiation is a black box once
        // started — if it stalls (a bad build of the WASM asset, a
        // sandboxing quirk, anything), there's no other signal that it's
        // stuck. Without a bound here, the UI's "Extracting text…" spinner
        // would run forever instead of failing with an actionable message.
        const withTimeout = <T,>(p: Promise<T>, label: string, ms = 20000): Promise<T> =>
          Promise.race([
            p,
            new Promise<T>((_, reject) =>
              setTimeout(() => reject(new Error(`OCR engine timed out (${label})`)), ms)
            ),
          ]);

        // tesseract.js 5+: the language is loaded and the engine initialised when the worker is created.
        worker = await withTimeout(
          createWorker(ocrLang, 1 /* OEM.LSTM_ONLY */, {
            workerPath,
            corePath,
            langPath,
            // Load the worker straight from the extension file. The default builds a
            // blob: worker that then importScripts() the extension URL, which some
            // Chrome builds refuse ("failed to load") — leaving OCR silently dead.
            workerBlobURL: false,
            logger: () => {},
            errorHandler: (err) => console.warn("Tesseract worker warning:", err),
          }),
          "starting engine"
        );

        // Word boxes need the block tree, which tesseract.js 6+ only returns when asked for.
        const ret: any = await withTimeout(
          worker.recognize(dataUrl, {}, { text: true, blocks: !!wantWords }),
          "recognizing text",
          30000
        );
        const text = (ret?.data?.text || "").trim();
        if (wantWords) {
          // Word boxes in the image's own pixels, tagged with the line they sit on,
          // for features that need to know WHERE text is (smart redact, search).
          const words: { text: string; x0: number; y0: number; x1: number; y1: number; line: number }[] = [];
          const lines: any[] = (ret?.data?.blocks || []).flatMap((bl: any) =>
            (bl.paragraphs || []).flatMap((pa: any) => pa.lines || [])
          );
          lines.forEach((ln: any, li: number) => {
            for (const w of ln.words || []) {
              const b = w.bbox || {};
              if (typeof w.text === "string" && w.text.trim() && typeof b.x0 === "number") {
                words.push({ text: w.text, x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1, line: li });
              }
            }
          });
          sendResponse({ text, words });
        } else {
          sendResponse({ text });
        }
      } catch (err: any) {
        console.error("Offscreen OCR error:", err);
        // tesseract.js rejects with strings, plain objects or Errors depending on where it fails
        const detail =
          typeof err === "string" ? err :
          err?.message || (err && typeof err === "object" ? JSON.stringify(err) : "");
        sendResponse({ error: detail ? `OCR recognition failed: ${detail}` : "OCR recognition failed" });
      } finally {
        if (worker) {
          try { await worker.terminate(); } catch {}
        }
      }
    })();
    return true;
  }

  if (message.type === "STITCH_FRAMES") {
    const { frames, totalWidth, totalHeight, dpr } = message.payload as {
      frames: CaptureFrame[];
      totalWidth: number;
      totalHeight: number;
      dpr: number;
    };

    stitchFrames(frames, totalWidth, totalHeight, dpr)
      .then((blob) => {
        sendResponse({ blob });
      })
      .catch((err) => {
        sendResponse({ error: err.message });
      });

    return true;
  }
  return false;
});

async function stitchFrames(
  frames: CaptureFrame[],
  totalWidth: number,
  totalHeight: number,
  dpr: number
): Promise<Blob> {
  const pixelWidth = Math.round(totalWidth * dpr);
  const pixelHeight = Math.round(totalHeight * dpr);

  if (needsTiling(pixelWidth, pixelHeight)) {
    return stitchTiled(frames, pixelWidth, pixelHeight, dpr);
  }

  const canvas = new OffscreenCanvas(pixelWidth, pixelHeight);
  const ctx = canvas.getContext("2d")!;

  for (const frame of frames) {
    const img = await loadImage(frame.dataUrl);
    const dstX = Math.round(frame.x * dpr);
    const dstY = Math.round(frame.scrollY * dpr);
    ctx.drawImage(img, dstX, dstY);
  }

  return canvasToBlob(canvas);
}

async function stitchTiled(
  frames: CaptureFrame[],
  totalWidth: number,
  totalHeight: number,
  dpr: number
): Promise<Blob> {
  const tiles = computeTiles(totalWidth, totalHeight);

  // For tiled output, we'll create each tile canvas and combine into a single image
  // For now, create the first tile that fits within limits
  const tile = tiles[0];
  const canvas = new OffscreenCanvas(tile.width, tile.height);
  const ctx = canvas.getContext("2d")!;

  for (const frame of frames) {
    const img = await loadImage(frame.dataUrl);
    const dstX = Math.round(frame.x * dpr) - tile.x;
    const dstY = Math.round(frame.scrollY * dpr) - tile.y;

    // Check if this frame overlaps with the current tile
    if (
      dstX + img.width > 0 &&
      dstX < tile.width &&
      dstY + img.height > 0 &&
      dstY < tile.height
    ) {
      ctx.drawImage(img, dstX, dstY);
    }
  }

  return canvasToBlob(canvas);
}
