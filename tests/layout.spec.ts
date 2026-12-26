import { expect, test } from "@playwright/test";
for (const lang of ["en", "ar"]) {
  test(
    "Customer form, mobile footer and guest booking " + lang,
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/" + lang + "/customer");
      await expect(page.locator(".signInCard [type=submit]")).toBeInViewport({
        ratio: 1,
      });
      const trigger = page.locator(".guestAction button");
      await trigger.click();
      await expect(
        page.locator("dialog[open] [name=trade]").first(),
      ).toBeAttached();
      await page.keyboard.press("Escape");
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      const toggles = page.locator("footer .footerToggle");
      await expect(toggles).toHaveCount(3);
      for (const button of await toggles.all()) {
        await expect(button).toHaveAttribute("aria-expanded", "false");
        await button.click();
        await expect(button).toHaveAttribute("aria-expanded", "true");
      }
      await expect(
        page.locator(".footerLinks [data-action=business]"),
      ).toBeVisible();
      await toggles.last().click();
      await expect(
        page.locator(".footerLinks [data-action=business]"),
      ).toBeHidden();
      await page.setViewportSize({ width: 1280, height: 720 });
      await expect(
        page.locator(".footerLinks [data-action=business]"),
      ).toBeVisible();
      await expect(toggles.first()).toBeHidden();
      await page.goto("/" + lang);
      await expect(page.locator("#help .careCard")).toHaveCount(4);
      await page.locator("#help .careCard").nth(2).click();
      await expect(page).toHaveURL(/services\/plumbing$/);
    },
  );
}
