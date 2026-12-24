import { test, expect, type Page } from "@playwright/test";
import { pages } from "../src/lib/routes";
const problems = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  problems.set(page, errors);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("request", (r) => {
    if (r.method() !== "GET" || !r.url().startsWith("http://127.0.0.1:3211/"))
      errors.push(r.method() + " " + r.url());
  });
});
test.afterEach(async ({ page }) => {
  expect(problems.get(page)).toEqual([]);
});
async function checkLayout(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const bad = await page.evaluate(() => {
    const nav = Array.from(
      document.querySelectorAll(".nav>.logo,.nav>.menu,.nav>.wrap"),
    )
      .map((n) => n.getBoundingClientRect())
      .filter((r) => r.width)
      .sort((a, b) => a.left - b.left);
    const issues = [];
    if (
      nav.some(
        (r, i) =>
          r.left < 0 ||
          r.right > innerWidth ||
          (i && r.left < nav[i - 1].right),
      )
    )
      issues.push("navigation");
    for (const el of document.querySelectorAll(
      "html,body,.careCard,.herofoot,.hero h1,.nav,.tradeBlock,.wrap,.step,.btn,.serviceLead,.scopeGrid,.historyTitle,.visit,.footbase,.footerBody,.feedbackLayout,.companySplit,.formfoot,dialog[open]",
    )) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 3)
        issues.push(el.className || el.tagName);
    }
    return issues;
  });
  expect(bad, page.url() + " " + page.viewportSize()?.width).toEqual([]);
}
for (const lang of ["en", "ar"]) {
  test("routes and responsive layout " + lang, async ({ page }) => {
    for (const path of pages) {
      const response = await page.goto("/" + lang + (path ? "/" + path : ""));
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [768, 1024],
        [1440, 900],
      ]) {
        await page.setViewportSize({ width, height });
        await checkLayout(page);
      }
    }
  });
  test("desktop menu and hero " + lang, async ({ page }, testInfo) => {
    await page.goto("/" + lang);
    for (const [width, height] of [
      [1121, 800],
      [1280, 720],
      [1341, 850],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      await checkLayout(page);
      if (width === 1440)
        await page.screenshot({ path: testInfo.outputPath("desktop.png") });
    }
    await page.locator("[aria-controls=drop0]").hover();
    await expect(page.locator("#drop0")).toBeVisible();
    await page.locator("[aria-controls=drop1]").hover();
    await expect(page.locator("#drop1")).toBeVisible();
    await page.locator("#drop1 a.sectorChoice").first().click();
    await expect(page).toHaveURL(/industries\/apartments$/);
    await page.locator('.menu a[href$="#top"]').click();
    await expect(page.locator(".hero")).toBeVisible();
  });
}
test.describe("phone", { tag: "@touch" }, () => {
  test.use({ isMobile: true, hasTouch: true });
  for (const lang of ["en", "ar"])
    test("booking " + lang, async ({ page }, testInfo) => {
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [430, 932],
        [844, 390],
      ]) {
        await page.setViewportSize({ width, height });
        await page.goto("/" + lang);
        await checkLayout(page);
        const request = page.locator(".hero [data-action=service]");
        await expect(request).toBeInViewport({ ratio: 0.99 });
        if (width === 390) {
          await page.screenshot({ path: testInfo.outputPath("mobile.png") });
          await page
            .locator("#help")
            .evaluate((n) => n.scrollIntoView({ behavior: "instant" }));
          await page.waitForTimeout(200);
          await page.screenshot({ path: testInfo.outputPath("cards.png") });
          await page.evaluate(() =>
            window.scrollTo({ top: 0, behavior: "instant" }),
          );
        }
        await request.tap();
        const next = page.locator("dialog [type=submit]");
        await next.tap();
        await expect(page.locator("#error-trade")).not.toBeEmpty();
        await page.locator('[name=trade][value="2"]').tap();
        await next.tap();
        await checkLayout(page);
        await page.selectOption("select[name=emirate]", { index: 1 });
        for (const [field, value] of Object.entries({
          area: "Sample property",
          name: "Demo",
          email: "demo@example.com",
          tel: "0000000000",
        }))
          await page.fill("[name=" + field + "]", value);
        await next.tap();
        await page.locator(".formfoot .link").tap();
        await expect(page.locator("[name=area]")).toHaveValue(
          "Sample property",
        );
        await next.tap();
        await page.fill("textarea[name=notes]", "Test leak only");
        await next.tap();
        await expect(page.locator(".review")).toContainText("Test leak only");
        await next.tap();
        await expect(page.locator(".success")).toBeVisible();
        await page.locator("dialog[open] .pop .circle").first().tap();
        await page.locator(".hamb").tap();
        await page.locator(".drawer summary").first().tap();
        await page.locator('.drawer a[href$="/plumbing"]').tap();
        await page.locator(".serviceLead .btn").tap();
        await expect(page.locator("dialog [name=trade]:checked")).toHaveValue(
          "2",
        );
      }
    });
  test("customer access and review", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    await page.locator("header .accountLink").tap();
    await expect(page.locator(".visit")).toHaveCount(2);
    await page.locator(".visit .btn").tap();
    await page.locator(".starRow label").nth(3).tap();
    await page.fill("#feedbackForm textarea", "Sample review");
    await page.locator("#feedbackForm button").tap();
    await page.locator(".reviewResult .btn").tap();
    await expect(page.locator(".reviewResult")).toContainText("Thank you");
    await page.locator(".hamb").tap();
    await page.locator('.drawer a[href$="#top"]').tap();
    await expect(page.locator(".hero")).toBeVisible();
  });
});
