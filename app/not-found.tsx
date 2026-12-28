"use client";

import Link from "next/link";
import type { IconName } from "@/ui/ds/icons";
import { DuoGlyph } from "@/components/site/icon";
import { PageHeader } from "@/components/site/content";
import { AddToChrome } from "@/components/site/chrome-button";
import { SiteNav } from "@/components/site-nav";
import { SiteFooterIndustry } from "@/components/site-footer-industry";

const SUGGESTED_LINKS = [
  {
    title: "Features",
    desc: "Screenshots, screen recording, editing, redaction and more.",
    href: "/features",
    tag: "Tools",
    icon: "sparkles" as IconName,
  },
  {
    title: "Use cases",
    desc: "How developers, designers, support and product teams use GoFully.",
    href: "/use-cases",
    tag: "Teams",
    icon: "step" as IconName,
  },
  {
    title: "Live demo",
    desc: "See how it works, step by step, before you install it.",
    href: "/demo",
    tag: "Demo",
    icon: "shield" as IconName,
  },
  {
    title: "Support",
    desc: "Questions, bug reports and feature requests.",
    href: "/support",
    tag: "Help",
    icon: "help" as IconName,
  },
];

export default function NotFoundPage() {
  return (
    <div className="gf-industry min-h-screen flex flex-col">
      <SiteNav />

      <main id="main" className="gf-404">
        <PageHeader title="This page couldn't be captured." lede="The page you're looking for doesn't exist, was moved, or the link may be broken." meta={["Error 404"]}>
          <div className="gf-btn-row gf-btn-row--center">
            <Link href="/" className="gf-btn-p">
              <span className="gf-arrow" aria-hidden="true">←</span> Back to home
            </Link>
            <AddToChrome from="404" />
          </div>
        </PageHeader>

        <section className="gf-404-links" aria-labelledby="popular-title">
          <h2 id="popular-title" className="gf-404-label">Popular pages</h2>
          <div className="gf-404-grid">
            {SUGGESTED_LINKS.map((link) => (
              <Link key={link.title} href={link.href} className="gf-card-link">
                <span className="gf-duo gf-perm-ico"><DuoGlyph name={link.icon} size={18} /></span>
                <h3>{link.title}</h3>
                <p>{link.desc}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooterIndustry />
    </div>
  );
}
