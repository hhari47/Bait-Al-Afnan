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
    if (
      r.method() === "POST" &&
      r.url() === "http://127.0.0.1:3211/api/requests"
    )
      return;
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
    const titles = new Set<string>();
    for (const path of pages) {
      const response = await page.goto("/" + lang + (path ? "/" + path : ""));
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator("html")).toHaveAttribute(
        "dir",
        lang === "ar" ? "rtl" : "ltr",
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        /.{15,}/,
      );
      titles.add(await page.title());
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [650, 780],
        [651, 840],
        [768, 1024],
        [1440, 900],
      ]) {
        await page.setViewportSize({ width, height });
        await checkLayout(page);
      }
    }
    expect(titles.size).toBe(pages.length);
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
    await page.keyboard.press("Escape");
    await expect(page.locator("#drop0")).toBeHidden();
    await page.mouse.move(10, 300);
    await page.locator("[aria-controls=drop0]").focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(page.locator("#drop0 .groupTitle").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.locator("[aria-controls=drop0]")).toBeFocused();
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
        await expect(page.locator(".requestReference")).toHaveText(
          /^[a-f0-9-]{36}$/,
        );
        await checkLayout(page);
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
    await page.getByRole("button", { name: "Preview sample visits" }).tap();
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
test.describe("mobile catalogue and enquiries", () => {
  test.use({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 360, height: 740 },
    actionTimeout: 6000,
  });
  for (const lang of ["en", "ar"]) {
    test(
      "service search, task selection and editing " + lang,
      async ({ page }, testInfo) => {
        await page.goto("/" + lang + "/services");
        await expect(page.locator(".directory .taskLink")).toHaveCount(12);
        const input = page.locator("input[type=search]");
        const results = page.locator(".matchList a");
        for (const [term, slug] of [
          ["leaking tap", "plumbing/leaks"],
          ["تسريب", "plumbing/leaks"],
          ["weak cooling", "ac-hvac/cooling-faults"],
          ["مُكَيِّف حار", "ac-hvac/cooling-faults"],
          ["AMC", "annual-maintenance"],
          ["صيانة سنوية", "annual-maintenance"],
          ["lighting", "electrical/lighting"],
        ]) {
          await input.fill(term);
          await expect(results.first()).toHaveAttribute(
            "href",
            "/" + lang + "/services/" + slug,
          );
        }
        await input.fill("xyz-unknown");
        await page.locator(".noMatches button").tap();
        await expect(input).toBeFocused();
        await expect(page.locator(".directory")).toBeVisible();
        await input.fill("leak");
        await input.press("Enter");
        await expect(results.first()).toBeFocused();
        await results.first().tap();
        await page.locator(".serviceLead .btn").tap();
        const next = page.locator("dialog [type=submit]");
        await expect(page.locator("dialog [name=trade]:checked")).toHaveValue(
          "2",
        );
        await next.tap();
        await next.tap();
        await expect(page.locator(".errorSummary button")).toHaveCount(5);
        await page.locator(".errorSummary button").last().tap();
        await expect(page.locator("[name=tel]")).toBeFocused();
        await page.selectOption("select[name=emirate]", { index: 2 });
        for (const [key, value] of Object.entries({
          area: "Unit 10",
          name: "Sample",
          email: "demo@example.com",
          tel: "12",
        }))
          await page.fill("[name=" + key + "]", value);
        await next.tap();
        await expect(page.locator("[name=tel]")).toHaveAttribute(
          "aria-invalid",
          "true",
        );
        await page.fill(
          "[name=tel]",
          lang === "en" ? "0000000000" : "٠٠٠٠٠٠٠٠٠٠",
        );
        await next.tap();
        await page.fill("[name=notes]", "Sample leak");
        await next.tap();
        const edits = page.locator(".review section button");
        await edits.nth(1).tap();
        await page.fill("[name=area]", "Unit 11");
        await next.tap();
        await expect(page.locator(".review")).toContainText("Unit 11");
        await expect(page.locator(".review")).toContainText("Sample leak");
        await edits.first().tap();
        await page.locator('[name=trade][value="1"]').tap();
        await page.locator(".formfoot .link").tap();
        await expect(page.locator(".review section").first()).toContainText(
          lang === "en" ? "Water leak repairs" : "معالجة تسربات المياه",
        );
        await checkLayout(page);
        await page.screenshot({ path: testInfo.outputPath("summary.png") });
        // Simulate a saved request whose first receipt never reaches the UI.
        let firstReceipt = "";
        let firstId = "";
        await page.route(
          "**/api/requests",
          async (route) => {
            const sent = route.request().postDataJSON();
            expect(sent.task).toBe("leaks");
            firstId = sent.submissionId;
            const response = await route.fetch();
            expect(response.status()).toBe(201);
            const saved = await response.json();
            firstReceipt = saved.receipt;
            expect(saved.mode).toBe("local");
            await route.fulfill({ status: 200, json: {} });
          },
          { times: 1 },
        );
        await next.tap();
        await expect(page.locator(".requestFailure")).toBeVisible();
        await expect(page.locator("dialog .success")).toHaveCount(0);
        await expect(page.locator(".review")).toContainText("Unit 11");
        const retried = page.waitForRequest("**/api/requests");
        await next.tap();
        expect((await retried).postDataJSON().submissionId).toBe(firstId);
        await expect(page.locator("dialog .success")).toBeVisible();
        await expect(page.locator(".requestReference")).toHaveText(
          firstReceipt,
        );
        await checkLayout(page);
        await page.screenshot({ path: testInfo.outputPath("receipt.png") });
      },
    );
    for (const kind of ["business", "amc"]) {
      test(kind + " form " + lang, async ({ page }) => {
        await page.goto(
          "/" +
            lang +
            (kind === "business"
              ? "/industries/hotels"
              : "/services/annual-maintenance"),
        );
        await page.locator(".serviceLead .btn").tap();
        const next = page.locator("dialog [type=submit]");
        if (kind === "business")
          await expect(page.locator("[name=property]:checked")).toHaveValue(
            "1",
          );
        else await page.locator("[name=property]").first().tap();
        await next.tap();
        for (let i = 0; i < (kind === "business" ? 3 : 2); i++) {
          await checkLayout(page);
          for (const select of await page.locator("dialog select").all())
            await select.selectOption({ index: 1 });
          for (const box of (
            await page.locator("dialog [type=checkbox]").all()
          ).slice(0, 2))
            await box.tap();
          for (const input of await page
            .locator("dialog input:not([type=checkbox]),dialog textarea")
            .all()) {
            const id = await input.getAttribute("name");
            await input.fill(
              id === "tel"
                ? "00000000"
                : id === "email"
                  ? "demo@example.com"
                  : "Sample",
            );
          }
          await next.tap();
        }
        await expect(page.locator(".review")).toContainText(
          lang === "en" ? "Electrical" : "الكهرباء",
        );
        await expect(page.locator(".review")).toContainText(
          lang === "en" ? "AC & HVAC" : "التكييف والتبريد",
        );
        await next.tap();
        await expect(page.locator(".success")).toBeVisible();
      });
    }
  }
});
