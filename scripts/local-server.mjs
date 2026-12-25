// Run the production build with a temporary database, even on a machine
// configured for Supabase. No data or credentials leave the loopback interface.
import { PGlite } from "@electric-sql/pglite";
import { randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { createServer } from "node:http";
import { once } from "node:events";
import next from "next";

const host = "127.0.0.1";
const portArg = process.argv.indexOf("--port");
const port = portArg === -1 ? 3000 : Number(process.argv[portArg + 1]);
const db = new PGlite();
await db.exec(
  "create role anon; create role authenticated; create role service_role bypassrls;",
);
for (const file of (await readdir("supabase/migrations")).sort()) {
  if (file.endsWith(".sql"))
    await db.exec(await readFile("supabase/migrations/" + file, "utf8"));
}
await db.exec(await readFile("supabase/seed.sql", "utf8"));
await db.exec("set role service_role");

const token = randomUUID();
const params = [
  "submission_id",
  "kind",
  "language",
  "emirate",
  "location",
  "contact_name",
  "email",
  "phone",
  "notes",
  "services",
  "task_slug",
  "access_notes",
  "property_type",
  "company",
  "maintenance_plan",
].map((name) => "p_" + name);
const query =
  "select public.submit_service_request(" +
  params.map((name, i) => name + " => $" + (i + 1)).join(",") +
  ") as receipt";
const rpc = createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (
    req.method !== "POST" ||
    req.headers.apikey !== token ||
    req.url !== "/rest/v1/rpc/submit_service_request"
  ) {
    res.writeHead(403).end("{}");
    return;
  }
  try {
    const parts = [];
    for await (const chunk of req) parts.push(chunk);
    const data = JSON.parse(Buffer.concat(parts).toString("utf8"));
    const result = await db.query(
      query,
      params.map((name) => data[name]),
    );
    res.end(JSON.stringify(result.rows[0].receipt));
  } catch (error) {
    res.writeHead(400).end(JSON.stringify({ code: error.code }));
  }
});
rpc.listen(0, host);
await once(rpc, "listening");
process.env.BAF_LOCAL_RPC_PORT = String(rpc.address().port);
process.env.BAF_LOCAL_RPC_TOKEN = token;
process.env.BAF_SITE_ORIGIN = "http://" + host + ":" + port;
process.env.SUPABASE_URL = "";
process.env.SUPABASE_SECRET_KEY = "";
const app = next({ dev: false, hostname: host, port });
await app.prepare();
const web = createServer(app.getRequestHandler());
web.listen(port, host, () =>
  console.log("Temporary database ready at http://" + host + ":" + port),
);
async function stop() {
  web.close();
  rpc.close();
  await app.close();
  await db.close();
  process.exit(0);
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
