import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";

const { taskSlugs, tradeSlugs, sectorKeys } = createRequire(import.meta.url)(
  "../src/lib/content.ts",
);

// All sample data disappears when the in-memory test database closes.
const sample = {
  kind: "service",
  language: "en",
  emirate: "AE-DU",
  location: "Example unit",
  contact_name: "Example customer",
  email: "test@example.com",
  phone: "+971 00 000 0000",
  notes: "Sample water leak",
  services: ["plumbing"],
  task_slug: "leaks",
  access_notes: null,
  property_type: null,
  company: null,
  maintenance_plan: null,
};
const fields = Object.keys(sample);
const submitSql = `select public.submit_service_request(
  p_submission_id => $1, ${fields.map((key, i) => "p_" + key + " => $" + (i + 2)).join(", ")}
) as receipt`;

export async function checkIntake(db) {
  const rows = async (sql, args = []) => (await db.query(sql, args)).rows;
  async function submit(changes = {}, id = randomUUID()) {
    const request = { ...sample, ...changes };
    const [result] = await rows(submitSql, [
      id,
      ...fields.map((key) => request[key]),
    ]);
    assert.match(result.receipt, /^[a-f\d-]{36}$/);
    return result.receipt;
  }
  const count = async () =>
    rows(`select
    (select count(*)::int from intake.requests) as requests,
    (select count(*)::int from intake.request_services) as trades`);

  await db.exec("set role service_role");
  const key = randomUUID();
  const receipt = await submit({}, key);
  assert.notEqual(receipt, key);
  assert.equal(await submit({ phone: "+971000000000" }, key), receipt);
  for (const edit of [
    { notes: "Changed" },
    { task_slug: null },
    { services: ["electrical"], task_slug: "lighting" },
  ]) {
    await assert.rejects(submit(edit, key), { code: "22023" });
  }
  assert.deepEqual(await count(), [{ requests: 1, trades: 1 }]);
  assert.deepEqual(
    await rows(
      `select r.status, r.created_at is not null as dated, s.service_slug, s.task_slug
    from intake.requests r join intake.request_services s on s.request_id = r.id where r.id = $1`,
      [receipt],
    ),
    [
      {
        status: "received",
        dated: true,
        service_slug: "plumbing",
        task_slug: "leaks",
      },
    ],
  );
  await db.exec("reset role");

  // These checks run with existing rows, including a known receipt ID.
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    await assert.rejects(submit({}, key), { code: "42501" });
    await assert.rejects(submit(), { code: "42501" });
    for (const table of ["requests", "request_services"]) {
      for (const command of [
        "select * from intake." + table,
        "insert into intake." + table + " default values",
        "delete from intake." + table + " where false",
        "update intake." +
          table +
          " set " +
          (table === "requests" ? "status = 'received'" : "task_slug = null") +
          " where false",
      ])
        await assert.rejects(db.exec(command), { code: "42501" });
    }
    await db.exec("reset role");
  }

  // Even if table read permissions are granted later, default RLS denies reads.
  await db.exec(`begin;
    grant usage on schema intake to anon, authenticated;
    grant select on all tables in schema intake to anon, authenticated;`);
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set local role " + role);
    assert.deepEqual(await count(), [{ requests: 0, trades: 0 }]);
    await db.exec("reset role");
  }
  await db.exec("rollback");

  const business = {
    kind: "business",
    company: "Example hotel",
    property_type: "hotels",
    maintenance_plan: "both",
    services: ["ac-hvac", "plumbing"],
    task_slug: null,
  };
  const annual = {
    kind: "amc",
    language: "ar",
    property_type: "apartments",
    services: ["electrical", "property-maintenance"],
    task_slug: null,
    contact_name: "عميل تجريبي",
    notes: "طلب تجريبي",
    phone: "+٩٧١ (٠٠) ٠٠٠-٠٠٠٠",
  };
  await db.exec("set role service_role");
  const businessKey = randomUUID();
  const businessReceipt = await submit(business, businessKey);
  assert.equal(
    await submit(
      { ...business, services: ["plumbing", "ac-hvac"] },
      businessKey,
    ),
    businessReceipt,
  );
  const annualKey = randomUUID();
  const annualReceipt = await submit(annual, annualKey);
  assert.deepEqual(
    await rows("select phone, notes from intake.requests where id=$1", [
      annualReceipt,
    ]),
    [{ phone: "+971000000000", notes: annual.notes }],
  );
  assert.deepEqual(await count(), [{ requests: 3, trades: 5 }]);

  for (const changes of [
    { services: [] },
    { services: null },
    { services: [null] },
    { services: ["missing"] },
    { services: ["annual-maintenance"] },
    { services: ["test-draft"] },
    { services: ["plumbing", "ac-hvac"] },
    { ...business, services: ["ac-hvac", "ac-hvac"] },
    { ...annual, task_slug: "leaks" },
  ])
    await assert.rejects(submit(changes), { code: "22023" });
  await assert.rejects(submit({ emirate: "AE-XX" }), { code: "23503" });

  for (const changes of [
    { task_slug: "lighting" },
    { phone: "12" },
    { email: "broken" },
    { language: "fr" },
    { contact_name: "  " },
    { notes: "\t\n" },
    { location: " " },
    { notes: "a".repeat(3001) },
    { kind: "other", task_slug: null },
    { ...business, company: " " },
    { ...business, maintenance_plan: null },
    { ...annual, property_type: null },
    { ...annual, access_notes: "irrelevant" },
  ])
    await assert.rejects(submit(changes), { code: "23514" });
  await assert.rejects(submit({ notes: null }), { code: "23502" });
  // A mismatched task fails after the parent insert. Both writes must roll back.
  assert.deepEqual(await count(), [{ requests: 3, trades: 5 }]);
  await assert.rejects(
    db.exec("update intake.requests set status='received'"),
    { code: "42501" },
  );
  await db.exec("reset role");

  await db.exec(`update public.service_areas set availability='unavailable' where code='AE-AJ';
    update public.service_categories set published=false where slug='annual-maintenance';
    set role service_role;`);
  await assert.rejects(submit({ emirate: "AE-AJ" }), { code: "22023" });
  await assert.rejects(submit(annual), { code: "22023" });
  assert.equal(await submit(annual, annualKey), annualReceipt);
  assert.deepEqual(await count(), [{ requests: 3, trades: 5 }]);

  // Catch drift between allowed codes and actual frontend pages.
  for (const [index, tasks] of taskSlugs.entries()) {
    for (const task of tasks)
      await submit({ services: [tradeSlugs[index]], task_slug: task });
  }
  for (const property_type of sectorKeys)
    await submit({ ...business, property_type });
  await db.exec("reset role");
  const a = randomUUID(),
    b = randomUUID();
  await db.query("insert into auth.users values ($1), ($2)", [a, b]);
  const history = (id) =>
    rows("select * from public.customer_requests($1)", [id]);
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    await assert.rejects(history(a), { code: "42501" });
    await db.exec("reset role");
  }
  await db.exec("set role service_role");
  const owned = (id, who) =>
    rows(
      submitSql.replace(") as receipt", ", p_customer_id => $16) as receipt"),
      [id, ...fields.map((k) => sample[k]), who],
    );
  const retry = randomUUID();
  const [first] = await owned(retry, a);
  assert.deepEqual(await owned(retry, a), [first]);
  await assert.rejects(owned(retry, b), { code: "22023" });
  await assert.rejects(owned(key, a), { code: "22023" });
  await assert.rejects(submit({}, retry), { code: "22023" });
  await assert.rejects(owned(randomUUID(), randomUUID()), { code: "23503" });
  const [second] = await owned(randomUUID(), b);
  assert.deepEqual(
    (await history(a)).map((r) => r.id),
    [first.receipt],
  );
  assert.deepEqual(
    (await history(b)).map((r) => r.id),
    [second.receipt],
  );
  assert.deepEqual(await history(null), []);
  await db.exec("reset role");
  await db.query("delete from auth.users where id=$1", [a]);
  await db.exec("set role service_role");
  assert.deepEqual(await history(a), []);
  await db.exec("reset role");
  console.log(
    "Customer history, guest isolation, ownership and deletion checks passed.",
  );
  console.log(
    "Request checks passed for all three forms, catalogue links, privacy, retries and rollback.",
  );
}
