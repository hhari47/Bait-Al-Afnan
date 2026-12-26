import { randomBytes, createHash } from "node:crypto";
import { cookies } from "next/headers";
import {
  auth,
  authKey,
  cookieOptions,
  customer,
  database,
  googleEnabled,
  recoveryName,
  sessionName,
} from "@/lib/backend";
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
    if ((await cookies()).has(recoveryName))
      return reply(200, { mode: db.mode, reset: true });
    const user = await customer(db);
    if (!user) {
      if (user === false) (await cookies()).delete(sessionName);
      return reply(200, {
        mode: db.mode,
        expired: user === false,
        google: googleEnabled(db),
      });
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
function blocked(key: string, limit: number) {
  if (Date.now() - start >= 60000) {
    start = Date.now();
    total = 0;
    attempts.clear();
  }
  if (++total > 60) return true;
  const n = (attempts.get(key) ?? 0) + 1;
  attempts.set(key, n);
  return n > limit;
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
  if (!size || size > 4096) return reply(413);
  const body = await request.json().catch(() => null);
  const db = database();
  const jar = await cookies();
  if (body?.action === "logout") {
    const token = jar.get(sessionName)?.value;
    jar.delete(sessionName);
    jar.delete(recoveryName);
    jar.delete("baf-login");
    if (db && token)
      await auth(db, "logout?scope=local", undefined, token).catch(() => null);
    return reply(200);
  }
  if (!db || !authKey(db)) return reply(503);

  if (
    !process.env.BAF_SITE_ORIGIN ||
    (!origin.startsWith("https://") &&
      !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin))
  )
    return reply(503);
  const action = body?.action;
  if (!["login", "signup", "recover", "reset", "google"].includes(action))
    return reply(422);
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (
    action !== "google" &&
    action !== "reset" &&
    (!validEmail(email) || email.length > 254)
  )
    return reply(422);
  const password = body.password;
  if (
    ["login", "signup", "reset"].includes(action) &&
    (typeof password !== "string" ||
      !password ||
      password.length > 256 ||
      (action !== "login" && password.length < 8))
  )
    return reply(422, { error: "password" });
  if (
    blocked(
      action + ":" + email,
      action === "login"
        ? 6
        : action === "google"
          ? 20
          : action === "reset"
            ? 6
            : 2,
    )
  )
    return reply(429);
  try {
    if (action === "login") {
      const result = await auth(db, "token?grant_type=password", {
        email,
        password,
      });
      if (result.status === 429) return reply(429);
      if (!result.ok) return reply(result.status >= 500 ? 503 : 401);
      const session = await result.json();
      if (
        typeof session?.access_token !== "string" ||
        !session.user?.email_confirmed_at ||
        session.user.is_anonymous
      )
        return reply(401);
      jar.delete("baf-login");
      jar.delete(recoveryName);
      jar.set(sessionName, session.access_token, cookieOptions());
      return reply(200);
    }
    if (action === "reset") {
      const token = jar.get(recoveryName)?.value;
      if (!token) return reply(401);
      const result = await auth(db, "user", { password }, token);
      if ([401, 403].includes(result.status)) {
        jar.delete(recoveryName);
        return reply(401);
      }
      if (result.status === 429) return reply(429);
      if (!result.ok)
        return reply([400, 422].includes(result.status) ? 422 : 503, {
          error: "password",
        });
      jar.delete(recoveryName);
      await auth(db, "logout?scope=local", undefined, token).catch(() => null);
      return reply(200);
    }
    const verifier = randomBytes(48).toString("base64url");
    const redirect = origin + "/api/account/callback";
    const pkce = {
      code_challenge_method: "s256",
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    };
    const remember = () =>
      jar.set(
        "baf-login",
        [body.lang === "ar" ? "ar" : "en", action, verifier].join("."),
        { ...cookieOptions(), maxAge: 3600 },
      );
    if (action === "google") {
      if (!googleEnabled(db)) return reply(404);
      const params = new URLSearchParams({
        provider: "google",
        redirect_to: redirect,
        ...pkce,
      });
      remember();
      return reply(200, { url: db.url + "/auth/v1/authorize?" + params });
    }
    const result = await auth(
      db,
      `${action === "signup" ? "signup" : "recover"}?redirect_to=${encodeURIComponent(redirect)}`,
      {
        email,
        ...(action === "signup" ? { password } : {}),
        ...pkce,
      },
    );
    if (result.status === 429) return reply(429);
    if (!result.ok) {
      const failure = await result.json().catch(() => null);
      if (failure?.error_code === "weak_password")
        return reply(422, { error: "password" });
      if (
        !["user_already_exists", "email_exists", "user_not_found"].includes(
          failure?.error_code,
        )
      )
        return reply(503);
    }
    remember();
    if (db.mode === "local" && result.ok)
      return reply(200, { demoCode: (await result.json()).demoCode });
    return reply(200);
  } catch {
    return reply(503);
  }
}
