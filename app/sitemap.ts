import type { MetadataRoute } from "next";
import { readdirSync, statSync } from "fs";
import { join } from "path";
import { execFileSync } from "child_process";
import { FEATURES } from "@/components/features/data";
import { USE_CASES } from "@/components/use-cases/data";
import { coverFor } from "@/components/site/guide-covers";
import { realShot } from "@/components/site/real-shot";

// Built from the pages that exist, so a new guide or comparison is listed the moment it ships.
// Each URL's date is the last commit that touched its page; when git history isn't available the
// date is left out rather than guessed (search engines ignore lastmod they can't trust).

const BASE = "https://gofully.app";
const APP = join(/* turbopackIgnore: true */ process.cwd(), "app");
const HIDDEN = new Set(["/uninstall-feedback"]);

function routes(dir = APP, prefix = ""): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (!statSync(full).isDirectory()) {
      if (name === "page.tsx") out.push(prefix || "/");
      continue;
    }
    if (name.startsWith("_") || name.startsWith("(") || name.startsWith("[") || name === "api") continue;
    out.push(...routes(full, `${prefix}/${name}`));
  }
  return out;
}

function lastCommit(route: string): Date | undefined {
  try {
    const file = join("app", route === "/" ? "" : route, "page.tsx");
    const iso = execFileSync("git", ["log", "-1", "--format=%cI", "--", file], { encoding: "utf8" }).trim();
    return iso ? new Date(iso) : undefined;
  } catch {
    return undefined;
  }
}

function weight(route: string): { priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] } {
  if (route === "/") return { priority: 1, changeFrequency: "weekly" };
  if (route === "/guides" || route === "/alternatives") return { priority: 0.9, changeFrequency: "weekly" };
  if (route.startsWith("/guides/") || route.startsWith("/alternatives/")) return { priority: 0.8, changeFrequency: "monthly" };
  if (route === "/faq" || route === "/roadmap") return { priority: 0.7, changeFrequency: "weekly" };
  return { priority: 0.4, changeFrequency: "yearly" };
}

// The real screenshot behind each page's drawn scenes (components/site/real-shot.ts), for image search.
const HOME_SHOTS = ["full-page-2", "record-1", "record-3", "redact-page-3", "measure-3"];
function images(route: string): string[] {
  const uniq = (srcs: string[]) => [...new Set(srcs.map(realShot))];
  if (route === "/") return uniq(HOME_SHOTS);
  const f = FEATURES.find((x) => route === `/features/${x.slug}`);
  if (f) return uniq([f.hero.img, ...f.rows.map((r) => r.img)]);
  const u = USE_CASES.find((x) => route === `/use-cases/${x.slug}`);
  if (u) return uniq([u.hero.img, ...u.jobs.map((j) => j.img)]);
  if (route.startsWith("/guides/")) return uniq([coverFor(route.slice("/guides/".length))]);
  return [];
}

export default function sitemap(): MetadataRoute.Sitemap {
  return routes()
    .filter((r) => !HIDDEN.has(r))
    .sort((a, b) => weight(b).priority - weight(a).priority || a.localeCompare(b))
    .map((r) => {
      const modified = lastCommit(r);
      const shots = images(r);
      return { url: r === "/" ? BASE : `${BASE}${r}`, ...(modified ? { lastModified: modified } : {}), ...weight(r), ...(shots.length ? { images: shots } : {}) };
    });
}
