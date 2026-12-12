import { NEW_FEATURES } from "@/components/features/new";

/** A small "New" pill, shown only when the link points at a feature from the latest release.
 *  `above` puts it on its own line over a title; without it the pill sits beside a menu label. */
export function NewBadge({ href, above }: { href: string; above?: boolean }) {
  if (!NEW_FEATURES.has(href)) return null;
  return <span className={above ? "gf-new gf-new--above" : "gf-new"}>New</span>;
}
