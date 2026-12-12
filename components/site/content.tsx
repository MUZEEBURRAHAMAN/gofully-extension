import Link from "next/link";
import { AddToChrome } from "./chrome-button";

/** Content-page kit. Styles live in app/site.css (gf-head, gf-band, gf-badge…). */

export function Badge({
  children,
  tone = "blue",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "blue" | "neutral" | "green" | "new";
  className?: string;
}) {
  return <span className={`gf-badge gf-badge--${tone} ${className}`}>{children}</span>;
}

/** Page title block: eyebrow badge, serif H1, lede, meta row. */
export function PageHeader({
  eyebrow,
  title,
  lede,
  meta,
  children,
  align = "center",
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
  meta?: React.ReactNode[];
  children?: React.ReactNode;
  align?: "center" | "left";
}) {
  return (
    <header className={`gf-head gf-head--${align}`}>
      <div className="gf-head-in">
        {eyebrow && <Badge tone={/new/i.test(String(eyebrow)) ? "new" : "blue"}>{eyebrow}</Badge>}
        <h1>{title}</h1>
        {lede && <p className="gf-lede">{lede}</p>}
        {meta && meta.length > 0 && (
          <div className="gf-meta">
            {meta.map((m, i) => (
              <span key={i}>{m}</span>
            ))}
          </div>
        )}
        {children}
      </div>
    </header>
  );
}

/** Closing call to action, same on every content page. */
export function CtaBand({
  title,
  sub,
  label,
  action,
  secondary = { href: "/demo", label: "Try the live demo" },
  from = "page-cta",
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  label?: string;
  /** Replaces the install button, e.g. a link to Support. */
  action?: { href: string; label: string };
  /** The quieter button beside it. Pass null for none. */
  secondary?: { href: string; label: string } | null;
  /** Which page the install button sits on, for install attribution. */
  from?: string;
}) {
  // The last section before the footer: a soft glow, one big line, a quiet button and the main one.
  return (
    <section className="gf-band-wrap" aria-labelledby="closing-title">
      <div className="gf-band">
        <h2 id="closing-title">{title}</h2>
        {sub && <p>{sub}</p>}
        <div className="gf-band-actions">
          {secondary && (
            <Link href={secondary.href} className="gf-band-ghost">{secondary.label}</Link>
          )}
          {action ? (
            <Link href={action.href} className="gf-cta gf-cta--lg gf-cta--dark gf-cta--plain">
              {action.label} <span className="gf-arrow" aria-hidden="true">→</span>
            </Link>
          ) : (
            <AddToChrome size="lg" label={label} from={from} />
          )}
        </div>
      </div>
    </section>
  );
}
