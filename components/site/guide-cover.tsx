import Image from "next/image";
import { coverOf, SCREENS } from "./guide-covers";
import s from "./guide-cover.module.css";

// Window height over width, from the insets in guide-cover.module.css (the card is 16:10).
const SHAPE = { wide: 0.5625 / 0.86, narrow: 0.5625 / 0.54 };
const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));

/** Decorative: the card's title says what the guide is about. */
export function GuideCover({ slug }: { slug: string }) {
  const [name, x, y, zoom, tone] = coverOf(slug);
  const screen = SCREENS[name];
  const shape = screen.narrow ? SHAPE.narrow : SHAPE.wide;
  const tall = screen.h / screen.w / shape; // image height in window heights, at zoom 1
  const z = Math.max(zoom, 1 / tall); // never leave the window part empty
  return (
    <div className={s.cover} aria-hidden="true">
      <Image src={`/landing/scenes/${tone}.webp`} alt="" fill sizes="(max-width: 900px) 100vw, 360px" className={s.scene} />
      <div className={screen.narrow ? `${s.win} ${s.narrow}` : s.win}>
        <Image
          src={screen.src}
          alt=""
          width={screen.w}
          height={screen.h}
          sizes={`(max-width: 900px) ${Math.round(z * 90)}vw, ${Math.round(z * 320)}px`}
          style={{ width: `${z * 100}%`, left: `${clamp(50 - x * z * 100, 100 - z * 100)}%`, top: `${clamp(50 - y * z * tall * 100, 100 - z * tall * 100)}%` }}
        />
      </div>
    </div>
  );
}
