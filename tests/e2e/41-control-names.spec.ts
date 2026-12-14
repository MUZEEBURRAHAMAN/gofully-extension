import { test, expect } from "../fixtures/video";

// TS-A11Y-NAMES (QA finding GF-002): every form control a screen reader can reach has a name.
// A placeholder alone doesn't count; inputs with the `hidden` attribute aren't in the accessibility tree.
test("TC-A11Y-NAMES-001 settings, editor and Video Studio controls are all named", async ({ vpage, base }) => {
  const unnamed: string[] = [];
  for (const pg of ["settings", "editor", "studio"]) {
    await vpage.goto(`${base}/${pg}.html`);
    await vpage.waitForTimeout(800);
    unnamed.push(...(await vpage.evaluate((pg) => [...document.querySelectorAll<HTMLInputElement>("input, select, textarea")]
      .filter((e) => e.type !== "hidden" && !e.hidden)
      .filter((e) => !(e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || e.labels?.length || e.title))
      .map((e) => `${pg}: ${e.id || e.outerHTML.slice(0, 80)}`), pg)));
  }
  expect(unnamed).toEqual([]);
});
