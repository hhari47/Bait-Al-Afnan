"use client";
import { useEffect, useState } from "react";
import { copy, tradeSlugs, type Lang } from "@/lib/content";
import { Photo, Action, Eye } from "./ui";
import { SignIn } from "./sign-in";
import { ReviewPreview } from "./account";

type Entry = {
  id: string;
  kind: string;
  created_at: string;
  services: string[];
};
type Panel = {
  mode: "local" | "supabase" | "disabled";
  expired?: boolean;
  google?: boolean;
  reset?: boolean;
  email?: string;
  requests?: Entry[];
};

export function Account({ lang }: { lang: Lang }) {
  const { services, l } = copy(lang);
  const [panel, setPanel] = useState<Panel>();
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const unavailable = l(
    "We couldn’t reach your account. Please try again.",
    "تعذّر الاتصال بحسابك. يرجى المحاولة مجدداً.",
  );
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch("/api/account", {
          cache: "no-store",
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(16000),
          ]),
        });
        if (!res.ok) throw new Error();
        const next = await res.json();
        if (new URLSearchParams(location.search).get("login") === "expired")
          next.expired = true;
        setPanel(next);
      } catch {
        if (!controller.signal.aborted) setError(unavailable);
      }
    }
    void load();
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    window.addEventListener("pageshow", restore);
    return () => {
      controller.abort();
      window.removeEventListener("pageshow", restore);
    };
  }, [unavailable]);
  async function logout() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "error",
        body: JSON.stringify({ action: "logout" }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error();
      location.replace("/" + lang + "/customer");
    } catch {
      setError(unavailable);
    } finally {
      setBusy(false);
    }
  }
  const signOut = (
    <button className="link" disabled={busy} onClick={logout}>
      {l("Sign out", "تسجيل الخروج")}
    </button>
  );
  const message = error && (
    <p role="alert" className="requestFailure">
      {error}
    </p>
  );
  if (!panel)
    return (
      <section className="shell historyPage">
        <h1>{l("My account", "حسابي")}</h1>
        {error ? (
          <>
            {message}
            <button className="btn dark" onClick={() => location.reload()}>
              {l("Try again", "حاول مجدداً")}
            </button>{" "}
            {signOut}
          </>
        ) : (
          <p role="status">
            {l("Checking your session…", "جارٍ التحقق من جلستك…")}
          </p>
        )}
      </section>
    );
  if (panel.requests)
    return (
      <section className="shell historyPage customerPanel">
        <div className="historyTitle">
          <div>
            <Eye>{l("Customer panel", "لوحة العميل")}</Eye>
            <h1>{l("My services", "خدماتي")}</h1>
          </div>
          <Action
            label={l("New service request", "طلب خدمة جديدة")}
            action="service"
            style="btn dark"
          />
        </div>
        <div className="historyTitle identity">
          <bdi>{panel.email}</bdi>
          {signOut}
        </div>
        {message}
        {panel.mode === "local" && (
          <p className="notice">
            {l(
              "Test account on this computer. All data clears when the server stops.",
              "حساب تجريبي على هذا الجهاز. تُحذف البيانات عند إيقاف الخادم.",
            )}
          </p>
        )}
        {!panel.requests.length ? (
          <p>
            {l(
              "No requests yet. New requests you make while signed in will appear here.",
              "لا توجد طلبات بعد. ستظهر هنا الطلبات التي تقدمها أثناء تسجيل الدخول.",
            )}
          </p>
        ) : (
          <>
            <p>
              {l(
                "Your latest requests. A visit still needs confirmation.",
                "أحدث طلباتك. تحتاج الزيارة إلى تأكيد منفصل.",
              )}
            </p>
            {panel.requests.map((row) => {
              const indices = row.services.map((s) => tradeSlugs.indexOf(s));
              return (
                <article key={row.id} className="visit">
                  <Photo index={indices[0]} />
                  <div>
                    <div className="visitMeta">
                      <span>{l("Received", "تم الاستلام")}</span>
                      <time dateTime={row.created_at}>
                        {new Date(row.created_at).toLocaleDateString(
                          lang === "en" ? "en-GB" : "ar-AE",
                          { dateStyle: "medium", timeZone: "Asia/Dubai" },
                        )}
                      </time>
                    </div>
                    <h2>
                      {row.kind === "amc"
                        ? l("Annual maintenance", "الصيانة السنوية")
                        : row.kind === "business"
                          ? l("Business request", "طلب تجاري")
                          : services[indices[0]][0]}
                    </h2>
                    {row.kind !== "service" && (
                      <p>
                        {indices.map((i) => services[i][0]).join(l(", ", "، "))}
                      </p>
                    )}
                    <bdi className="requestReference" dir="ltr">
                      {row.id}
                    </bdi>
                  </div>
                </article>
              );
            })}
          </>
        )}
      </section>
    );
  if (preview)
    return <ReviewPreview lang={lang} close={() => setPreview(false)} />;
  return <SignIn lang={lang} panel={panel} preview={() => setPreview(true)} />;
}
