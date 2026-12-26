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
        data: { action: "send", email: "test@example.com" },
        headers: { origin: "https://example.com" },
      })
    ).status(),
  ).toBe(403);
  for (const name of ["one", "two"]) {
    const email = name + "@example.com";
    const code = (await (await send({ action: "send", email })).json())
      .demoCode;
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
    await form.locator("input").fill("mobile-" + lang + "@example.com");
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
  });
}
test("an invalid session cannot submit as a guest", async ({ request }) => {
  const res = await request.post("/api/requests", {
    data: requestData(),
    headers: { cookie: "baf-session=invalid" },
  });
  expect(res.status()).toBe(401);
});
