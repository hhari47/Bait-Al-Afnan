import { cookies } from "next/headers";
import {
  auth,
  cookieOptions,
  database,
  recoveryName,
  sessionName,
} from "@/lib/backend";

export async function GET(request: Request) {
  const jar = await cookies();
  const pending = jar.get("baf-login")?.value ?? "";
  const account = pending.startsWith("ar.") ? "/ar/customer" : "/en/customer";
  const code = new URL(request.url).searchParams.get("code");
  const back = (success = false) =>
    new Response(null, {
      status: 303,
      headers: {
        Location: account + (success ? "" : "?login=expired"),
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  const db = database();
  if (
    !db ||
    !/^(en|ar)\.(signup|recover|google)\.[A-Za-z0-9_-]{64}$/.test(pending) ||
    !code ||
    !/^[A-Za-z0-9_-]{10,256}$/.test(code)
  )
    return back();
  try {
    const result = await auth(db, "token?grant_type=pkce", {
      auth_code: code,
      code_verifier: pending.split(".")[2],
    });
    if (!result.ok) return back();
    const session = await result.json();
    if (
      typeof session?.access_token !== "string" ||
      !session.user?.email_confirmed_at ||
      session.user.is_anonymous
    )
      return back();
    jar.delete("baf-login");
    if (pending.split(".")[1] === "recover") {
      jar.delete(sessionName);
      jar.set(recoveryName, session.access_token, {
        ...cookieOptions(),
        maxAge: 900,
      });
    } else {
      jar.delete(recoveryName);
      jar.set(sessionName, session.access_token, cookieOptions());
    }
    return back(true);
  } catch {
    return back();
  }
}
