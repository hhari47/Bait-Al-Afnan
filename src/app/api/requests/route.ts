import { parseRequest, uuidPattern } from "@/lib/intake";

const maxBytes = 24 * 1024;
function response(
  status: number,
  data: Record<string, string>,
  retry?: number,
) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...(retry ? { "Retry-After": String(retry) } : {}),
    },
  });
}
const failure = (status: number, error: string) => response(status, { error });

// A single development server. Use a shared gateway limiter before scaling.
let bucketStart = Date.now(),
  requests = 0;
const perContact = new Map<string, number>();
function limited(email?: string) {
  const now = Date.now();
  if (now - bucketStart >= 60000) {
    bucketStart = now;
    requests = 0;
    perContact.clear();
  }
  const remaining = Math.ceil((bucketStart + 60000 - now) / 1000);
  if (!email) return ++requests > 90 ? remaining : 0;
  const key = email.toLowerCase();
  const n = (perContact.get(key) ?? 0) + 1;
  perContact.set(key, n);
  return n > 20 ? remaining : 0;
}

function database() {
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

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  // Next can normalise 127.0.0.1 to localhost in request.url. The Host
  // header preserves the browser's original hostname and port.
  const expectedOrigin =
    process.env.BAF_SITE_ORIGIN ??
    new URL(request.url).protocol + "//" + request.headers.get("host");
  if (
    (origin && origin !== expectedOrigin) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return failure(403, "origin");
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return failure(415, "json_required");
  const retry = limited();
  if (retry) return response(429, { error: "rate_limited" }, retry);
  if (Number(request.headers.get("content-length")) > maxBytes)
    return failure(413, "too_large");
  const reader = request.body?.getReader();
  if (!reader) return failure(400, "invalid");
  let input: unknown;
  try {
    const bytes = new Uint8Array(maxBytes);
    let length = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.length > maxBytes) {
        await reader.cancel();
        return failure(413, "too_large");
      }
      bytes.set(value, length);
      length += value.length;
    }
    input = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(
        bytes.subarray(0, length),
      ),
    );
  } catch {
    return failure(400, "invalid");
  }
  const params = parseRequest(input);
  if (!params) return failure(422, "invalid");
  const wait = limited(params.p_email);
  if (wait) return response(429, { error: "rate_limited" }, wait);
  const db = database();
  if (!db) return failure(503, "unavailable");
  try {
    const result = await fetch(db.url + "/rest/v1/rpc/submit_service_request", {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      headers: { "Content-Type": "application/json", apikey: db.key },
      body: JSON.stringify(params),
    });
    const payload = await result.json();
    if (!result.ok) {
      if (["22023", "23502", "23503", "23514", "22P02"].includes(payload?.code))
        return failure(422, "invalid");
      return failure(503, "unavailable");
    }
    if (typeof payload !== "string" || !uuidPattern.test(payload))
      return failure(502, "invalid_receipt");
    return response(201, { receipt: payload, mode: db.mode });
  } catch {
    // Never expose provider diagnostics, keys or contact details to the client.
    return failure(503, "unavailable");
  }
}
