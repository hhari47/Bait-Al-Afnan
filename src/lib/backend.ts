import { cookies } from "next/headers";
import { uuidPattern } from "./intake";
export function database() {
  const port = process.env.BAF_LOCAL_RPC_PORT;
  if (port && /^\d{1,5}$/.test(port) && process.env.BAF_LOCAL_RPC_TOKEN) {
    return {
      url: "http://127.0.0.1:" + port,
      key: process.env.BAF_LOCAL_RPC_TOKEN,
      mode: "local",
    };
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (
    !url ||
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) ||
    !key?.startsWith("sb_secret_")
  )
    return null;
  return { url, key, mode: "supabase" };
}

type Backend = NonNullable<ReturnType<typeof database>>;
export const sessionName = "baf-session";
export const recoveryName = "baf-recovery";
export const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.BAF_SITE_ORIGIN?.startsWith("https:"),
});
export function googleEnabled(db: Backend) {
  return db.mode === "supabase" && process.env.BAF_GOOGLE_LOGIN === "true";
}
export function authKey(db: Backend) {
  if (db.mode === "local") return db.key;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return key?.startsWith("sb_publishable_") ? key : null;
}
export async function auth(
  db: Backend,
  path:
    | `${"signup" | "recover"}?redirect_to=${string}`
    | "token?grant_type=password"
    | "token?grant_type=pkce"
    | "user"
    | "logout?scope=local",
  data?: object,
  token?: string,
) {
  const key = authKey(db);
  if (!key) throw new Error("Login unavailable");
  return fetch(db.url + "/auth/v1/" + path, {
    method: path === "user" ? (data ? "PUT" : "GET") : "POST",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  });
}

// Null means guest. A stale or invalid cookie must not silently become a guest.
export async function customer(db: Backend) {
  const token = (await cookies()).get(sessionName)?.value;
  if (!token) return null;
  const result = await auth(db, "user", undefined, token);
  if ([401, 403].includes(result.status)) return false;
  if (!result.ok) throw new Error("Login unavailable");
  const user = await result.json();
  if (
    typeof user?.id !== "string" ||
    !uuidPattern.test(user.id) ||
    !user.email_confirmed_at ||
    typeof user.email !== "string" ||
    user.is_anonymous
  )
    return false;
  return { id: user.id as string, email: user.email as string };
}
