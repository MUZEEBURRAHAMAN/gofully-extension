import { ICONS, type IconName } from "@/ui/ds/icons";

/* Every site icon once, as <symbol>s in one cached file (/icons.svg). A page then carries a ~100-byte
   <use> per icon instead of the full drawing, twice over (HTML and React's page data). */

export function spriteSvg(): string {
  const symbols = (Object.keys(ICONS) as IconName[]).map((name) => {
    const src = ICONS[name];
    const open = src.match(/^<svg([^>]*)>/)?.[1] ?? "";
    // Keep the root's painting attributes (fill, stroke…) on a group, so the glyph draws exactly as inline.
    const paint = open.replace(/\s(xmlns|width|height|viewBox)="[^"]*"/g, "");
    const inner = src.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    const viewBox = open.match(/viewBox="([^"]*)"/)?.[1] ?? "0 0 24 24";
    return `<symbol id="${name}" viewBox="${viewBox}"><g${paint}>${inner}</g></symbol>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`;
}
