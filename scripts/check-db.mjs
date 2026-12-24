import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";
const db = new PGlite();
try {
  // Supply the two PostgreSQL roles normally created by Supabase.
  await db.exec("create role anon; create role authenticated;");
  const dir = "supabase/migrations";
  for (const file of (await readdir(dir))
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    await db.exec(await readFile(dir + "/" + file, "utf8"));
  }
  await db.exec(await readFile("supabase/seed.sql", "utf8"));
  await db.exec(
    "insert into public.service_categories values ('test-draft','Example','مثال',6,false)",
  );
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    assert.equal(
      (
        await db.query(
          "select code from public.service_areas where availability='verify'",
        )
      ).rows.length,
      7,
    );
    const result = await db.query(
      "select slug from public.service_categories order by sort_order",
    );
    assert.deepEqual(
      result.rows.map((r) => r.slug),
      [
        "ac-hvac",
        "electrical",
        "plumbing",
        "property-maintenance",
        "annual-maintenance",
      ],
    );
    for (const table of ["service_areas", "service_categories"]) {
      await assert.rejects(
        db.exec("delete from public." + table + " where false"),
        { code: "42501" },
      );
    }
    await db.exec("reset role");
  }
  console.log("Migration, seeds and read-only policies passed for both roles.");
} finally {
  await db.close();
}
