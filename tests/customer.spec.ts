import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

const origin = "http://127.0.0.1:3211";
const requestData = () => ({
  lang: "en",
  kind: "service",
  task: "leaks",
  submissionId: randomUUID(),
  answers: {
    trade: ["2"],
    emirate: ["0"],
    area: ["Sample unit"],
    name: ["Test"],
    email: ["same@example.com"],
    tel: ["0000000000"],
    notes: ["Isolated test"],
  },
});

test("guest, two private accounts, sign out and single-use codes", async ({
  request,
}) => {
  const account = "/api/account";
  const send = (data: object) =>
    request.post(account, { data, headers: { origin } });
  const submit = (data: object) => request.post("/api/requests", { data });
  const history = async () => (await request.get(account)).json();
  const guest = requestData();
  expect((await submit(guest)).status()).toBe(201);
  expect((await submit({ ...guest, customer_id: randomUUID() })).status()).toBe(
    422,
  );
  expect(
    (
      await request.post(account, {
        data: { action: "signup", email: "test@example.com" },
        headers: { origin: "https://example.com" },
      })
    ).status(),
  ).toBe(403);
  for (const name of ["one", "two"]) {
    const email = name + "@example.com";
    const password = randomUUID();
    const code = (
      await (await send({ action: "signup", email, password })).json()
    ).demoCode;
    expect(code).toMatch(/^[a-f0-9-]{36}$/);
    const follow = (value: string) =>
      request.get(account + "/callback?code=" + value, { maxRedirects: 0 });
    expect((await follow(randomUUID())).headers().location).toContain(
      "login=expired",
    );
    const login = await follow(code);
    expect(login.status()).toBe(303);
    expect(login.headers().location).toBe("/en/customer");
    expect(login.headers()["set-cookie"]).toMatch(/HttpOnly/i);
    expect((await history()).requests).toEqual([]);
    expect((await submit(guest)).status()).toBe(422);
    const owned = requestData();
    const saved = await submit(owned);
    expect(saved.status()).toBe(201);
    const { receipt } = await saved.json();
    expect((await (await submit(owned)).json()).receipt).toBe(receipt);
    const list = await history();
    expect(list.requests).toHaveLength(1);
    expect(list.requests[0]).toMatchObject({
      id: receipt,
      services: ["plumbing"],
    });
    expect(JSON.stringify(list)).not.toContain("same@example.com");
    expect((await send({ action: "logout" })).status()).toBe(200);
    expect((await follow(code)).headers().location).toContain("login=expired");
    expect((await history()).requests).toBeUndefined();
    expect(
      (await send({ action: "login", email, password: randomUUID() })).status(),
    ).toBe(401);
    expect((await send({ action: "login", email, password })).status()).toBe(
      200,
    );
    expect((await history()).requests[0].id).toBe(receipt);
    await send({ action: "logout" });
  }
});

for (const lang of ["en", "ar"]) {
  test("mobile sign-in and saved request " + lang, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const fit = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    await page.goto("/" + lang + "/customer");
    const form = page.locator(".signInCard");
    const email = "mobile-" + lang + "@example.com";
    const password = randomUUID();
    await expect(
      form.locator("[autocomplete=current-password]"),
    ).toHaveAttribute("type", "password");
    await form.locator(".passField button").click();
    await expect(
      form.locator("[autocomplete=current-password]"),
    ).toHaveAttribute("type", "text");
    await form.locator(".authSwitch button").click();
    await form.locator("input[type=email]").fill(email);
    await form.locator("#password").fill(password);
    await form.locator("#confirm").fill(randomUUID());
    await form.locator("button[type=submit]").click();
    await expect(form.getByRole("alert")).toBeVisible();
    await form.locator("#confirm").fill(password);
    await fit();
    await form.locator("button[type=submit]").click();
    await expect(form.getByTestId("demo-link")).toBeVisible();
    await fit();
    await form.getByTestId("demo-link").click();
    await expect(page).toHaveURL(origin + "/" + lang + "/customer");
    await expect(page.locator(".identity")).toContainText("mobile-" + lang);
    const saved = await page.request.post("/api/requests", {
      data: requestData(),
    });
    expect(saved.status()).toBe(201);
    await page.reload();
    await expect(page.locator(".visit .requestReference")).toHaveText(
      (await saved.json()).receipt,
    );
    await fit();
    await page.locator(".identity button").click();
    await expect(form.locator("input[type=email]")).toBeVisible();
    await expect(page.locator(".visit")).toHaveCount(0);
    await form.locator(".forgot").click();
    await form.locator("input[type=email]").fill(email);
    await form.locator("button[type=submit]").click();
    await form.getByTestId("demo-link").click();
    const next = randomUUID();
    await form.locator("#password").fill(next);
    await form.locator("#confirm").fill(next);
    await fit();
    await form.locator("button[type=submit]").click();
    await form.locator("input[type=email]").fill(email);
    await form.locator("#password").fill(password);
    await form.locator("button[type=submit]").click();
    await expect(form.getByRole("alert")).toBeVisible();
    await form.locator("#password").fill(next);
    await form.locator("button[type=submit]").click();
    await expect(page.locator(".visit .requestReference")).toHaveText(
      (await saved.json()).receipt,
    );
  });
}
test("an invalid session cannot submit as a guest", async ({ request }) => {
  const res = await request.post("/api/requests", {
    data: requestData(),
    headers: { cookie: "baf-session=invalid" },
  });
  expect(res.status()).toBe(401);
});
test("password reset requires proof and email-only sign-in is disabled", async ({
  request,
}) => {
  const send = (data: object) =>
    request.post("/api/account", { data, headers: { origin } });
  const email = "example@example.com";
  expect((await send({ action: "login", email })).status()).toBe(422);
  expect((await send({ action: "send", email })).status()).toBe(422);
  expect(
    (await send({ action: "signup", email, password: "short" })).status(),
  ).toBe(422);
  expect(
    (await send({ action: "reset", password: randomUUID() })).status(),
  ).toBe(401);
  expect((await send({ action: "google" })).status()).toBe(404);
  expect((await send({ action: "recover", email })).status()).toBe(200);
});
