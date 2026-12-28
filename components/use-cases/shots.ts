import { SHOTS, type Shot } from "@/components/features/shots";

// Real screens for each use case, in the order of its jobs in data.ts.
const V = "/landing/v2/";
const popup = SHOTS["full-page-screenshot"].rows[0];
const element = SHOTS["full-page-screenshot"].rows[1];
const draw = SHOTS.annotate.rows[0];
const zoom = SHOTS["video-editor"].rows[0];
const studio = SHOTS["screen-recorder"].hero;
const popupVideo = SHOTS["screen-recorder"].rows[0];
const longPage: Shot = { src: "/landing/hero/page.webp", alt: "A whole report captured as one tall image", w: 2000, h: 6443 };
const recorder: Shot = { src: `${V}recorder.webp`, alt: "The New recording window: screen, camera, microphone and countdown", w: 712, h: 904 };
const card: Shot = { src: `${V}pin.webp`, alt: "The capture card in the corner of a page, with buttons to copy, save, edit and pin", w: 1400, h: 788, at: "100% 0" };
const vertical: Shot = { src: "/landing/tools/studio-vertical.webp", alt: "A recording set to a vertical 9:16 canvas in the Video Studio", w: 2400, h: 1500 };

export const UC_SHOTS: Record<string, Shot[]> = {
  "developers-and-qa": [zoom, element, draw],
  designers: [SHOTS.measure.rows[0], longPage, draw],
  support: [SHOTS.redact.rows[0], recorder, card],
  "product-and-marketing": [zoom, studio, vertical],
  "teachers-and-students": [popupVideo, SHOTS["text-from-images"].hero, popup],
};
