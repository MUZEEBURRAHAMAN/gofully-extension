import { getImageProps } from "next/image";

/** The close-up (public/landing/close) of a window shot (public/landing/win): readable at card and phone sizes. */
export const closeShot = (src: string) => src.replace("/landing/win/", "/landing/close/");

/** The whole browser window on wide screens, the close-up on phones. Only the matching file is downloaded. */
export function HeroShot({ src, alt, className, priority, hidden }: { src: string; alt: string; className?: string; priority?: boolean; hidden?: boolean }) {
  const shared = { alt, quality: 90, sizes: "(max-width: 1200px) 92vw, 1040px" };
  const { props: { srcSet: narrow } } = getImageProps({ ...shared, src: closeShot(src), width: 1600, height: 1000 });
  const { props } = getImageProps({ ...shared, src, width: 2399, height: 1518, priority });
  return (
    <picture>
      <source media="(max-width: 700px)" srcSet={narrow} sizes={shared.sizes} width={1600} height={1000} />
      {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps gives the optimised attributes */}
      <img {...props} alt={alt} aria-hidden={hidden} className={className} />
    </picture>
  );
}
