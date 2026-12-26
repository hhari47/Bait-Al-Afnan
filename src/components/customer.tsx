"use client";
import { useEffect, useState } from "react";
import { copy, tradeSlugs, type Lang } from "@/lib/content";
import { Photo, Action, Eye } from "./ui";
import { Icon } from "./icons";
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
  email?: string;
  requests?: Entry[];
};

export function Account({ lang }: { lang: Lang }) {
  const { services, l } = copy(lang);
  const [panel, setPanel] = useState<Panel>();
  const [preview, setPreview] = useState(false);
  const [email, setEmail] = useState("");
  const [challenge, setChallenge] = useState<{ demoCode?: string }>();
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
  async function submit(action: "send" | "logout") {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "error",
        body: JSON.stringify({ action, email, lang }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.status === 429) {
        setError(
          l(
            "Too many attempts. Wait a minute before trying again.",
            "محاولات كثيرة. انتظر دقيقة قبل المحاولة مجدداً.",
          ),
        );
        return;
      }
      if (res.status === 422) {
        setError(l("Check your email address.", "تحقق من بريدك الإلكتروني."));
        return;
      }
      if (!res.ok) throw new Error();
      if (action === "send") setChallenge(await res.json());
      else {
        setPanel(undefined);
        location.reload();
      }
    } catch {
      setError(unavailable);
    } finally {
      setBusy(false);
    }
  }
  const signOut = (
    <button className="link" disabled={busy} onClick={() => submit("logout")}>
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
  return (
    <section className="shell historyPage feedbackLayout customerLogin">
      <div className="feedbackIntro">
        <Eye>{l("Customer panel", "لوحة العميل")}</Eye>
        <h1>
          {challenge
            ? panel.mode === "local"
              ? l("Your test link", "رابط التجربة")
              : l("Check your email", "تحقق من بريدك")
            : l("My account", "حسابي")}
        </h1>
        <p>
          {challenge ? (
            <>
              {panel.mode === "local"
                ? l("Preview sign-in for ", "تجربة تسجيل الدخول لـ ")
                : l(
                    "Open the sign-in link in this browser. We sent it to ",
                    "افتح رابط الدخول في هذا المتصفح. أرسلناه إلى ",
                  )}
              <bdi>{email}</bdi>
            </>
          ) : (
            l(
              "Sign in to track new service requests. You can also request a service as a guest.",
              "سجّل الدخول لمتابعة طلباتك الجديدة. يمكنك أيضاً طلب الخدمة كزائر.",
            )
          )}
        </p>
        {panel.mode === "local" && (
          <p className="notice">
            {l(
              "Local preview. Use a sample email address. Your test link will appear here.",
              "معاينة محلية. استخدم بريداً تجريبياً وسيظهر الرابط هنا.",
            )}
          </p>
        )}
      </div>
      <div className="signInCard">
        {panel.mode === "disabled" ? (
          <>
            <p>
              {l(
                "Sign-in is being set up. You can still request a service as a guest.",
                "نعمل على إعداد تسجيل الدخول. يمكنك طلب خدمة كزائر.",
              )}
            </p>
            <Action
              style="btn dark"
              action="service"
              label={l("Request a service", "طلب خدمة")}
            />
          </>
        ) : challenge ? (
          <div role="status">
            {panel.mode === "local" && challenge.demoCode ? (
              <a
                className="btn dark"
                data-testid="demo-link"
                href={
                  "/api/account/callback?code=" +
                  encodeURIComponent(challenge.demoCode)
                }
              >
                {l("Open test link", "فتح رابط التجربة")}
                <Icon />
              </a>
            ) : (
              <p>
                {l(
                  "Use the most recent link. You can close this tab once you’re signed in.",
                  "استخدم أحدث رابط. يمكنك إغلاق هذه الصفحة بعد تسجيل الدخول.",
                )}
              </p>
            )}
            <button
              type="button"
              className="link"
              onClick={() => {
                setChallenge(undefined);
                setError("");
              }}
            >
              {l("Change email or try again", "تغيير البريد أو إعادة المحاولة")}
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit("send");
            }}
          >
            {panel.expired && (
              <p role="status">
                {l(
                  "Your link or session expired. Request a new link and open it in this browser.",
                  "انتهت صلاحية الرابط أو الجلسة. اطلب رابطاً جديداً وافتحه في هذا المتصفح.",
                )}
              </p>
            )}
            <label>
              {l("Email address", "البريد الإلكتروني")}
              <input
                type="email"
                dir="ltr"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <p>
              {l(
                "Use a one-time link to sign in or create your account.",
                "استخدم رابطاً لمرة واحدة لتسجيل الدخول أو إنشاء حسابك.",
              )}
            </p>
            {message}
            <button type="submit" disabled={busy} className="btn dark">
              {busy
                ? l("Please wait…", "انتظر قليلاً…")
                : l("Send sign-in link", "إرسال رابط الدخول")}
              <Icon />
            </button>
          </form>
        )}
        {panel.mode === "local" && !challenge && (
          <button className="link" onClick={() => setPreview(true)}>
            {l("Preview sample visits", "معاينة زيارات تجريبية")}
            <Icon />
          </button>
        )}
      </div>
    </section>
  );
}
