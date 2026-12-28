"use client";

import Link from "next/link";
import { useState } from "react";
import { GuideCover } from "./guide-cover";

export type GuideCard = { slug: string; title: string; subtitle: string; tag: string; readTime: string; comingSoon?: boolean };

// Each card keeps its own tag; the filters group those tags into four.
const GROUPS: Record<string, string> = {
  "Capture Tutorial": "Capture", "Export Tutorial": "Capture", "Workflow & Speed": "Capture",
  "Screen Recording": "Record",
  "Privacy & Security": "Privacy",
};
const groupOf = (tag: string) => GROUPS[tag] ?? "Edit and share";

/** Guides index grid with topic filter chips. */
export function GuideBrowser({ guides }: { guides: GuideCard[] }) {
  const tags = ["Capture", "Record", "Privacy", "Edit and share"];
  const [active, setActive] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = guides.filter((g) => (!active || groupOf(g.tag) === active) && words.every((w) => `${g.title} ${g.subtitle} ${g.tag}`.toLowerCase().includes(w)));

  return (
    <div className="gf-guides">
      <input type="search" className="gf-search" placeholder="Search the guides" aria-label="Search the guides" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="gf-chips" role="toolbar" aria-label="Filter guides by topic">
        <button type="button" className="gf-chip" aria-pressed={active === null} onClick={() => setActive(null)}>
          All <span>{guides.length}</span>
        </button>
        {tags.map((t) => (
          <button key={t} type="button" className="gf-chip" aria-pressed={active === t} onClick={() => setActive(t)}>
            {t} <span>{guides.filter((g) => groupOf(g.tag) === t).length}</span>
          </button>
        ))}
      </div>
      <p className={shown.length ? "sr-only" : "gf-empty"} role="status">
        {shown.length ? `${shown.length} guides shown` : "No guide matches. Try a shorter word, or choose All."}
      </p>
      <div className="gf-grid-3" key={active ?? "all"}>
        {shown.map((g, i) => (
          <Link key={g.slug} href={`/guides/${g.slug}`} className="gf-card-link">
            <div className="gf-card-cover">
              <GuideCover slug={g.slug} />
            </div>
            <div className="gf-card-top">
              <span className="gf-badge gf-badge--neutral gf-badge--sm">{g.tag}</span>
              <span>{g.comingSoon ? "Coming soon" : g.readTime}</span>
            </div>
            <h2 className="gf-card-title">{g.title}</h2>
            <p>{g.subtitle}</p>
            <span className="gf-card-more">
              {g.comingSoon ? "Preview the guide" : "Read the guide"} <span className="gf-arrow" aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
