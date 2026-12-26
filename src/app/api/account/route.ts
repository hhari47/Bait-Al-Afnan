import { randomBytes, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { auth, authKey, customer, database, sessionName } from "@/lib/backend";
import { validEmail } from "@/lib/intake";

function reply(status: number, data: object = {}) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie" },
  });
}

export async function GET() {
  const db = database();
  if (!db || !authKey(db)) return reply(200, { mode: "disabled" });
  try {
    const user = await customer(db);
    if (!user) {
      if (user === false) (await cookies()).delete(sessionName);
      return reply(200, { mode: db.mode, expired: user === false });
    }
    const rows = await fetch(db.url + "/rest/v1/rpc/customer_requests", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: { apikey: db.key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_customer_id: user.id }),
    });
    if (!rows.ok) return reply(503);
    const requests = await rows.json();
    if (!Array.isArray(requests)) return reply(503);
    return reply(200, { mode: db.mode, email: user.email, requests });
  } catch {
    return reply(503);
  }
}

// Development limits. Add a shared gateway before enabling public email delivery.
let start = Date.now(),
  total = 0;
const attempts = new Map<string, number>();
function blocked(email: string) {
  if (Date.now() - start >= 60000) {
    start = Date.now();
    total = 0;
    attempts.clear();
  }
  if (++total > 60) return true;
  const key = email;
  const n = (attempts.get(key) ?? 0) + 1;
  attempts.set(key, n);
  return n > 2;
}

export async function POST(request: Request) {
  const origin =
    process.env.BAF_SITE_ORIGIN ||
    new URL(request.url).protocol + "//" + request.headers.get("host");
  if (
    request.headers.get("origin") !== origin ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return reply(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return reply(415);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 2048) return reply(413);
  const body = await request.json().catch(() => null);
  const db = database();
  const jar = await cookies();
  if (body?.action === "logout") {
    const token = jar.get(sessionName)?.value;
    jar.delete(sessionName);
    jar.delete("baf-login");
    if (db && token)
      await auth(db, "logout?scope=local", undefined, token).catch(() => null);
    return reply(200);
  }
  if (!db || !authKey(db)) return reply(503);
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!validEmail(email) || email.length > 254 || body.action !== "send")
    return reply(422);
  if (blocked(email)) return reply(429);
  if (
    !process.env.BAF_SITE_ORIGIN ||
    (db.mode === "supabase" &&
      !origin.startsWith("https://") &&
      !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin))
  )
    return reply(503);
  try {
    const verifier = randomBytes(48).toString("base64url");
    const redirect = origin + "/api/account/callback";
    const result = await auth(
      db,
      `otp?redirect_to=${encodeURIComponent(redirect)}`,
      {
        email,
        create_user: true,
        code_challenge_method: "s256",
        code_challenge: createHash("sha256")
          .update(verifier)
          .digest("base64url"),
      },
    );
    if (result.status === 429) return reply(429);
    if (!result.ok) return reply(503);
    jar.set("baf-login", (body.lang === "ar" ? "ar" : "en") + "." + verifier, {
      httpOnly: true,
      secure: origin.startsWith("https:"),
      sameSite: "lax",
      maxAge: 3600,
      path: "/",
    });
    if (db.mode === "local") {
      const { demoCode } = await result.json();
      return reply(200, { demoCode });
    }
    return reply(200);
  } catch {
    return reply(503);
  }
}
