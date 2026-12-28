import type { View } from "./stage";

// Real screens of the extension (scripts/landing-shots/hero.mjs, tools.mjs).
const T = "/landing/tools/";
const H = "/landing/hero/";

export const CAPTURE: View[] = [
  { icon: "element", name: "Element", title: "Pick one element.", body: "Point at a card, a table or a photo and click. GoFully crops to its exact edges.", src: `${T}element.webp`, page: true, focus: [86, 14, 1.45], alt: "One card on a report picked as an element, with its size shown" },
  { icon: "region", name: "Area", title: "Drag a box.", body: "Take only the part you need, with its size in pixels as you drag.", src: `${T}area.webp`, page: true, focus: [20, 60, 1.18], alt: "A box dragged around a chart, with the rest of the page dimmed" },
  { icon: "text-ocr", name: "Text", title: "Copy words you can’t select.", body: "Drag over a picture, a video or text that won’t select. It’s read on your computer.", src: `${T}text.webp`, page: true, focus: [88, 12, 1.5], alt: "A panel with the text GoFully read from the page" },
];
export const EDIT: View[] = [
  { icon: "edit", name: "Mark up", title: "Point at the part that matters.", body: "Boxes, arrows, numbered steps, callouts and text.", before: `${H}editor-0.webp`, src: `${T}markup.webp`, focus: [22, 62, 1.5], alt: "A numbered box and arrow added to a report in the GoFully editor" },
  { icon: "beautify", name: "Backdrop", title: "Make it look finished.", body: "Add a background, a window frame and a shadow in a click.", src: `${T}beautify.webp`, focus: [100, 20, 1.3], alt: "A capture on a purple background with a window frame" },
  { icon: "draw", name: "Draw", title: "Draw on the live page.", body: "Mark it up first, then capture it with your marks in place.", src: `${T}draw.webp`, page: true, focus: [90, 100, 1.35], alt: "A red box and arrow drawn on a live page" },
  { icon: "ruler", name: "Measure", title: "Measure the gap you mean.", body: "Sizes, spacing, fonts and colors, without developer tools.", src: `${T}measure.webp`, page: true, focus: [52, 34, 1.5], alt: "The gap between a heading and a card measured at 116 pixels" },
];
export const RECORD: View[] = [
  { icon: "zoom-in", name: "Zoom", title: "Zoom in on every click.", body: "Auto zoom moves to where you clicked in the tab. Change or delete any of them.", src: `${T}studio-zoom.webp`, focus: [34, 26, 1.4], alt: "A recording zoomed in on a chart in the Video Studio" },
  { icon: "text", name: "Titles", title: "Add a title.", body: "Text, a logo or a blur box, each on its own line in the timeline.", src: `${T}studio-title.webp`, focus: [34, 34, 1.4], alt: "A title over the recording in the Video Studio" },
  { icon: "palette", name: "Backdrop", title: "Change the backdrop.", body: "Pick a gradient or use your own picture.", src: `${T}studio-backdrop.webp`, focus: [90, 16, 1.4], alt: "The recording on a blue and purple backdrop" },
  { icon: "screen", name: "Vertical", title: "Make it vertical.", body: "Switch the canvas to 9:16 and keep editing.", src: `${T}studio-vertical.webp`, focus: [30, 20, 1.15], alt: "The same recording as a vertical video" },
];
