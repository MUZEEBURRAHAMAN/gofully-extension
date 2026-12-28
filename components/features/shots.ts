// Real screens of the extension for each feature page, in the order of that feature’s rows in data.ts.
export type Shot = { src: string; alt: string; w: number; h: number; /** Sits in a browser window. */ page?: boolean; /** Part to keep in view when cropped (object-position). */ at?: string };

const V = "/landing/v2/";
const page = (name: string, alt: string, at?: string): Shot => ({ src: `/landing/tools/${name}.webp`, alt, w: 2000, h: 1150, page: true, at });
const app = (name: string, alt: string, at?: string): Shot => ({ src: `/landing/tools/${name}.webp`, alt, w: 2400, h: 1500, at });
const wide = (name: string, alt: string, w = 1400, h = 788): Shot => ({ src: `${V}${name}.webp`, alt, w, h });

export const SHOTS: Record<string, { hero: Shot; rows: Shot[] }> = {
  "full-page-screenshot": {
    hero: page("area", "Part of a report selected for capture, with its size shown", "20% 0"),
    rows: [
      { src: "/landing/hero/popup.webp", alt: "The GoFully popup with its capture modes: full page, visible area, selected area, scrolling area and element", w: 760, h: 1690 },
      page("element", "One card on a report picked as an element, with its size shown", "100% 0"),
      { ...wide("delay", "An open menu on a page, captured after a delay"), at: "100% 0" },
    ],
  },
  "screen-recorder": {
    hero: wide("studio0", "A recording of a web page with a camera bubble, open in the GoFully Video Studio", 2000, 1125),
    rows: [{ src: `${V}popup-video.webp`, alt: "The GoFully popup on its Video tab: record screen, screen and camera, or camera only", w: 520, h: 747 }],
  },
  "video-editor": {
    hero: app("studio-zoom", "The GoFully Video Studio zoomed in on a chart"),
    rows: [
      app("studio-zoom", "A recording zoomed in on a chart in the Video Studio"),
      app("studio-title", "The Video Studio timeline, with a title over the recording", "0 100%"),
    ],
  },
  redact: {
    hero: { src: "/landing/hero/redact.webp", alt: "Customer names and emails covered on a live page with Redact page", w: 2400, h: 1380, page: true },
    rows: [{ src: "/landing/hero/redact.webp", alt: "Customer names and emails covered on a live page, with the Redact page bar", w: 2400, h: 1380, page: true }],
  },
  annotate: {
    hero: page("draw", "A red box and arrow drawn on a live page", "90% 100%"),
    rows: [page("draw", "A red box and arrow drawn on a live page", "90% 100%")],
  },
  measure: {
    hero: page("measure", "The gap between a heading and a card measured at 116 pixels", "52% 0"),
    rows: [page("measure", "The gap between a heading and a card measured at 116 pixels", "52% 0")],
  },
  "text-from-images": {
    hero: page("text", "A panel with the text GoFully read from the page, ready to copy", "100% 0"),
    rows: [wide("text-select", "Part of a web page selected with Capture text", 2000, 1125)],
  },
};
