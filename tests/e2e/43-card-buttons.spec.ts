import { test, expect } from "../fixtures/extension";

/** Every button on the capture card must work, including while a page tool (which intercepts clicks) is open. */

const URL = "http://localhost:8085/test-page-plain-tall.html";

/** The card lives in a closed shadow root, so it is read through DevTools. Returns elements matching `match`. */
async function cardNodes(page: any, match: (attrs: Record<string, string>, text: string) => boolean) {
  const cdp = await page.context().newCDPSession(page);
  const { root } = await cdp.send("DOM.getDocument", { depth: -1, pierce: true });
  const found: { id: number; attrs: Record<string, string>; text: string }[] = [];
  const textOf = (n: any): string => (n.nodeType === 3 ? n.nodeValue : (n.children ?? []).map(textOf).join(""));
  const walk = (n: any, inCard: boolean) => {
    const a: Record<string, string> = {};
    for (let i = 0; i < (n.attributes?.length ?? 0); i += 2) a[n.attributes[i]] = n.attributes[i + 1];
    const inside = inCard || a.id === "gofully-result-card-host";
    if (inside && n.nodeType === 1 && match(a, textOf(n).trim())) found.push({ id: n.backendNodeId, attrs: a, text: textOf(n).trim() });
    for (const c of [...(n.children ?? []), ...(n.shadowRoots ?? [])]) walk(c, inside);
  };
  walk(root, false);
  return { cdp, found };
}

async function press(page: any, match: (attrs: Record<string, string>, text: string) => boolean) {
  await expect.poll(async () => (await cardNodes(page, match)).found.length, { timeout: 10000 }).toBeGreaterThan(0);
  const { cdp, found } = await cardNodes(page, match);
  const { model } = await cdp.send("DOM.getBoxModel", { backendNodeId: found[0].id });
  const q = model.content;
  await page.mouse.click((q[0] + q[4]) / 2, (q[1] + q[5]) / 2);
}

const act = (name: string) => (a: Record<string, string>) => a["data-act"] === name;
const button = (label: string) => (a: Record<string, string>, t: string) => (a.class ?? "").includes("res-btn") && t === label;
const labelOf = async (page: any, name: string) => (await cardNodes(page, act(name))).found[0];

async function openTool(context: any, extensionId: string, mode: string) {
  const ext = await context.newPage();
  await ext.goto(`chrome-extension://${extensionId}/popup.html`);
  await ext.evaluate(async ({ url, mode }: any) => {
    const [tab] = await chrome.tabs.query({ url });
    await chrome.runtime.sendMessage({ type: "INIT_INTERACTIVE_MODE", payload: { mode, tabId: tab.id } });
  }, { url: URL, mode });
  await ext.close();
}

async function redactAndCapture(context: any, extensionId: string) {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const page = await context.newPage();
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto(URL);
  await openTool(context, extensionId, "redact-page");
  await page.bringToFront();
  await page.locator('#gofully-live-redact button[data-act="cap-visible"]').click();
  await expect.poll(async () => (await cardNodes(page, act("copy"))).found.length, { timeout: 15000 }).toBe(1);
  return page;
}

/** The worker ignores a capture started within 600 ms of the last one (double-click guard). */
const pause = (page: any) => page.waitForTimeout(800);

const downloads = (serviceWorker: any) => serviceWorker.evaluate(async () => (await chrome.downloads.search({})).length);

test("TC-CARD-001: Copy shows an outlined Copied state, during Redact page", async ({ context, extensionId }) => {
  const page = await redactAndCapture(context, extensionId);
  await press(page, act("copy"));
  await expect.poll(async () => (await labelOf(page, "copy")).text).toBe("Copied");
  expect((await labelOf(page, "copy")).attrs.class).toContain("done");
  expect(await page.evaluate(async () => (await navigator.clipboard.read())[0].types)).toContain("image/png");
  // the click reached the card; Redact page did not treat the card as page content to cover
  expect(await page.evaluate(() => document.getElementById("gofully-result-card-host")!.getAttributeNames().filter((n) => n.includes("redact")))).toEqual([]);
  await expect.poll(async () => (await labelOf(page, "copy")).text, { timeout: 6000 }).toBe("Copy");
});

test("TC-CARD-002: PNG, JPG, WebP and PDF each download during Redact page", async ({ context, extensionId, serviceWorker }) => {
  const page = await redactAndCapture(context, extensionId);
  let count = await downloads(serviceWorker);
  for (const format of ["png", "jpg", "webp", "pdf"]) {
    await press(page, act(format));
    await expect.poll(async () => (await labelOf(page, format)).text, { timeout: 15000 }).toBe("Saved!");
    await expect.poll(() => downloads(serviceWorker)).toBe(++count);
  }
});

test("TC-CARD-003: Pin, Guide and Edit work during Redact page", async ({ context, extensionId }) => {
  const page = await redactAndCapture(context, extensionId);
  await press(page, act("pin"));
  await expect(page.locator("[data-gofully-pin]")).toBeAttached({ timeout: 8000 });
  await press(page, act("guide"));
  await expect.poll(async () => (await labelOf(page, "guide")).text).toBe("Step 1");
  const editor = context.waitForEvent("page");
  await press(page, act("edit"));
  expect((await editor).url()).toContain("editor.html");
});

test("TC-CARD-004: Hide, show, older-card actions, Clear all and close work during Redact page", async ({ context, extensionId }) => {
  const page = await redactAndCapture(context, extensionId);
  await pause(page);
  await page.locator('#gofully-live-redact button[data-act="cap-visible"]').click();
  const rows = async () => (await cardNodes(page, (a) => a.class === "row")).found.length;
  await expect.poll(rows, { timeout: 15000 }).toBe(1);

  await press(page, (a) => a["aria-label"] === "Copy this capture");
  await press(page, button("Hide"));
  await expect.poll(async () => (await cardNodes(page, (a) => a.class === "peek")).found.length).toBe(1);
  await press(page, (a) => a.class === "peek");
  await expect.poll(rows).toBe(1);
  await press(page, (a) => a.class === "row-text"); // reopen the older capture
  await expect.poll(rows).toBe(1);
  await press(page, (a) => a["aria-label"] === "Dismiss this capture");
  await expect.poll(rows).toBe(0);
  await pause(page);
  await page.locator('#gofully-live-redact button[data-act="cap-visible"]').click();
  await expect.poll(rows, { timeout: 15000 }).toBe(1);
  await press(page, button("Clear all"));
  await expect.poll(async () => (await cardNodes(page, act("copy"))).found.length).toBe(0);
});

test("TC-CARD-005: the Redact page toolbar buttons all work", async ({ context, extensionId }) => {
  const page = await redactAndCapture(context, extensionId);
  const bar = (name: string) => page.locator(`#gofully-live-redact button[data-act="${name}"]`);
  await bar("style-blur").click();
  await expect(bar("style-blur")).toHaveAttribute("aria-pressed", "true");
  await bar("style-box").click();
  await expect(bar("style-box")).toHaveAttribute("aria-pressed", "true");
  const covered = () => page.evaluate(() => [...document.querySelectorAll("*")].filter((e) => e.getAttributeNames().some((n) => n.includes("gf-redact") || n.includes("gofully-redact"))).length);
  await page.mouse.click(100, 100);
  await bar("undo").click(); // Show all
  expect(await covered()).toBe(0);
  await pause(page);
  const tab = context.waitForEvent("page");
  await bar("cap-full").click();
  expect((await tab).url()).toContain("review.html");
  await page.bringToFront();
  await bar("done").click();
  await expect(page.locator("#gofully-live-redact")).not.toBeAttached();
});

for (const mode of ["measure-page", "capture-element"]) {
  test(`TC-CARD-006: the card stays clickable while ${mode} is open`, async ({ context, extensionId }) => {
    const page = await redactAndCapture(context, extensionId);
    await page.locator('#gofully-live-redact button[data-act="done"]').click();
    await openTool(context, extensionId, mode);
    await page.bringToFront();
    await press(page, act("copy"));
    await expect.poll(async () => (await labelOf(page, "copy")).text).toBe("Copied");
  });
}
