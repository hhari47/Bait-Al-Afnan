import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { parseRequest } from "../src/lib/intake";
const url = "/api/requests";
function sample() {
  return {
    submissionId: randomUUID(),
    kind: "service",
    lang: "ar",
    task: "leaks",
    answers: {
      trade: ["2"],
      emirate: ["0"],
      area: ["Demo home"],
      name: ["Test"],
      email: ["request@example.com"],
      tel: ["٠٠٠٠٠٠٠٠"],
      notes: ["تجربة"],
    },
  };
}

test("request mapping and strict server validation", async ({ request }) => {
  const data = sample();
  expect(parseRequest(data)).toMatchObject({
    p_services: ["plumbing"],
    p_emirate: "AE-DU",
    p_phone: "00000000",
    p_task_slug: "leaks",
    p_language: "ar",
  });
  for (const invalid of [
    null,
    {},
    { ...data, submissionId: "abc" },
    { ...data, lang: "other" },
    { ...data, task: "lighting" },
    { ...data, answers: { ...data.answers, trade: ["4"] } },
    { ...data, answers: { ...data.answers, emirate: ["7"] } },
    { ...data, answers: { ...data.answers, email: ["bad"] } },
    { ...data, answers: { ...data.answers, notes: [" "] } },
    { ...data, answers: { ...data.answers, company: ["unexpected"] } },
    { ...data, status: "completed" },
  ]) {
    const result = await request.post(url, {
      data: JSON.stringify(invalid),
      headers: { "Content-Type": "application/json" },
    });
    expect(result.status()).toBe(422);
  }
  expect(
    (
      await request.post(url, {
        data,
        headers: { origin: "https://example.com" },
      })
    ).status(),
  ).toBe(403);
  expect((await request.post(url, { data: "abc" })).status()).toBe(415);
  expect(
    (
      await request.post(url, {
        data: Buffer.from("{"),
        headers: { "Content-Type": "application/json" },
      })
    ).status(),
  ).toBe(400);
  expect(
    (await request.post(url, { data: { text: "x".repeat(25000) } })).status(),
  ).toBe(413);
  expect((await request.get(url)).status()).toBe(405);
});

test("one receipt for repeated submissions and no personal data in responses", async ({
  request,
}) => {
  const data = sample();
  const results = await Promise.all([
    request.post(url, { data }),
    request.post(url, { data }),
  ]);
  const result = await results[0].json();
  expect(result).toEqual({
    mode: "local",
    receipt: expect.stringMatching(/^[a-f0-9-]{36}$/),
  });
  expect(result.receipt).not.toBe(data.submissionId);
  expect(await results[1].json()).toEqual(result);
  expect(results[0].headers()["cache-control"]).toContain("no-store");
  const changed = await request.post(url, {
    data: { ...data, answers: { ...data.answers, area: ["Changed"] } },
  });
  expect(changed.status()).toBe(422);
  expect(await changed.json()).toEqual({ error: "invalid" });
});
test("repeated submissions are limited", async ({ request }) => {
  const data = sample();
  data.answers.email = ["limited@example.com"];
  for (let i = 0; i < 20; i++)
    expect((await request.post(url, { data })).status()).toBe(201);
  const limited = await request.post(url, { data });
  expect(limited.status()).toBe(429);
  expect(Number(limited.headers()["retry-after"])).toBeGreaterThan(0);
});
