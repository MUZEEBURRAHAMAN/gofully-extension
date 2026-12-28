import Image from "next/image";
import { SCREENS, coverOf, type Cover } from "./guide-covers";
import s from "./screen-figure.module.css";

/** A real extension screen on the drawn scenery: the big pictures in guides and on the roadmap. */
export function ScreenFigure({ screen, tone = "blue", alt }: { screen: Cover[0]; tone?: Cover[4]; alt?: string }) {
  const shot = SCREENS[screen];
  return (
    <div className={s.scene}>
      <Image src={`/landing/scenes/${tone}.webp`} alt="" fill sizes="(max-width: 800px) 100vw, 760px" className={s.sky} />
      <Image
        src={shot.src}
        alt={alt ?? shot.alt}
        width={shot.w}
        height={shot.h}
        sizes="(max-width: 800px) 90vw, 700px"
        className={shot.narrow ? `${s.shot} ${s.narrow}` : s.shot}
      />
    </div>
  );
}

/** The article picture of a guide: the same screen as its card. */
export function GuideShot({ slug }: { slug: string }) {
  const [screen, , , , tone] = coverOf(slug);
  return <ScreenFigure screen={screen} tone={tone} />;
}
