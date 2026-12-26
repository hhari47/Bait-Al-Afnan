// Run the production build with a temporary database, even on a machine
// configured for Supabase. No data or credentials leave the loopback interface.
import { PGlite } from "@electric-sql/pglite";
import { randomUUID, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { createServer } from "node:http";
import { once } from "node:events";
import next from "next";
import { promisify } from "node:util";
const derive = promisify(scrypt);

const host = "127.0.0.1";
const portArg = process.argv.indexOf("--port");
const port = portArg === -1 ? 3000 : Number(process.argv[portArg + 1]);
const db = new PGlite();
await db.exec(
  "create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key);",
);
for (const file of (await readdir("supabase/migrations")).sort()) {
  if (file.endsWith(".sql"))
    await db.exec(await readFile("supabase/migrations/" + file, "utf8"));
}
await db.exec(await readFile("supabase/seed.sql", "utf8"));
await db.exec(
  "grant usage on schema auth to service_role; grant insert on auth.users to service_role; set role service_role",
);

// Only the temporary, loopback-only preview has simulated email delivery.
const passwords = new Map();
async function setPassword(email, password) {
  const salt = randomUUID();
  passwords.set(email, { salt, hash: await derive(password, salt, 32) });
}
const people = new Map(),
  sessions = new Map(),
  codes = new Map();
async function localAuth(req, res, data) {
  const session = req.headers.authorization?.replace(/^Bearer /, "");
  const send = (payload) => res.end(JSON.stringify(payload));
  const reject = () => res.writeHead(401).end("{}");
  const startSession = (user) => {
    const access_token = randomUUID();
    sessions.set(access_token, user);
    return send({ access_token, user });
  };
  if (req.url === "/auth/v1/token?grant_type=password") {
    const record = passwords.get(data.email);
    if (
      !people.has(data.email) ||
      !record ||
      !timingSafeEqual(
        record.hash,
        await derive(data.password, record.salt, 32),
      )
    )
      return reject();
    return startSession(people.get(data.email));
  }
  if (req.url === "/auth/v1/user" && req.method === "PUT") {
    const user = sessions.get(session);
    if (!user) return reject();
    await setPassword(user.email, data.password);
    return send(user);
  }
  if (/^\/auth\/v1\/(signup|recover)\?redirect_to=/.test(req.url)) {
    const signup = req.url.startsWith("/auth/v1/signup");
    if (signup === people.has(data.email)) return send({});
    if (
      new URL(req.url, "http://127.0.0.1").searchParams.get("redirect_to") !==
        process.env.BAF_SITE_ORIGIN + "/api/account/callback" ||
      data.code_challenge_method !== "s256"
    )
      return reject();
    const demoCode = randomUUID();
    if (signup) await setPassword(data.email, data.password);
    for (const [code, record] of codes)
      if (record.email === data.email) codes.delete(code);
    codes.set(demoCode, {
      email: data.email,
      hash: data.code_challenge,
      until: Date.now() + 600000,
    });
    return send({ demoCode });
  }
  if (req.url === "/auth/v1/token?grant_type=pkce") {
    const challenge = codes.get(data.auth_code);
    if (
      !challenge ||
      Date.now() >= challenge.until ||
      challenge.hash !==
        createHash("sha256").update(data.code_verifier).digest("base64url")
    )
      return reject();
    const { email } = challenge;
    codes.delete(data.auth_code);
    if (!people.has(email)) {
      const id = randomUUID();
      await db.query("insert into auth.users(id) values ($1)", [id]);
      people.set(email, {
        email,
        id,
        email_confirmed_at: new Date().toISOString(),
      });
    }
    return startSession(people.get(email));
  }
  if (req.url === "/auth/v1/logout?scope=local") {
    sessions.delete(session);
    return send({});
  }
  if (req.url === "/auth/v1/user" && sessions.has(session))
    return send(sessions.get(session));
  return reject();
}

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
  "customer_id",
].map((name) => "p_" + name);
const query =
  "select public.submit_service_request(" +
  params.map((name, i) => name + " => $" + (i + 1)).join(",") +
  ") as receipt";
const rpc = createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (
    req.headers.apikey !== token ||
    (req.method !== "POST" && req.url !== "/auth/v1/user")
  ) {
    res.writeHead(403).end("{}");
    return;
  }
  try {
    const parts = [];
    for await (const chunk of req) parts.push(chunk);
    const data = JSON.parse(Buffer.concat(parts).toString("utf8") || "{}");
    if (req.url.startsWith("/auth/v1/")) return await localAuth(req, res, data);
    if (req.url === "/rest/v1/rpc/customer_requests") {
      const result = await db.query(
        "select * from public.customer_requests($1)",
        [data.p_customer_id],
      );
      res.end(JSON.stringify(result.rows));
      return;
    }
    if (req.url !== "/rest/v1/rpc/submit_service_request")
      return res.writeHead(404).end("{}");
    const result = await db.query(
      query,
      params.map((name) => data[name] ?? null),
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
process.env.SUPABASE_PUBLISHABLE_KEY = "";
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
