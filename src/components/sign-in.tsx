"use client";
import { useEffect, useRef, useState } from "react";
import { copy, type Lang } from "@/lib/content";
import { Action } from "./ui";
import { Icon } from "./icons";

type View = "login" | "signup" | "recover" | "reset";
type Props = {
  lang: Lang;
  panel: { mode: string; expired?: boolean; google?: boolean; reset?: boolean };
  preview: () => void;
};
export function SignIn({ lang, panel, preview }: Props) {
  const { l } = copy(lang);
  const [view, setView] = useState<View>(panel.reset ? "reset" : "login");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<{ demoCode?: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState(
    panel.expired
      ? l(
          "The link or session expired. Sign in again or request another reset link.",
          "انتهت صلاحية الرابط أو الجلسة. سجّل الدخول مجدداً أو اطلب رابطاً جديداً.",
        )
      : "",
  );
  const login = view === "login",
    signup = view === "signup",
    reset = view === "reset",
    recover = view === "recover";
  const local = panel.mode === "local";
  const title = {
    login: l("Sign in", "تسجيل الدخول"),
    signup: l("Create account", "إنشاء حساب"),
    recover: l("Forgot password?", "نسيت كلمة المرور؟"),
    reset: l("Set a new password", "تعيين كلمة مرور جديدة"),
  }[view];
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(view);
  useEffect(() => {
    if (previous.current === view && !sent) return;
    previous.current = view;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [view, sent]);
  function change(next: View) {
    setError("");
    setSent(undefined);
    setNote("");
    setView(next);
  }
  async function submit(
    action: View | "google" | "logout",
    form?: HTMLFormElement,
  ) {
    if (busy) return;
    const fields = form ? new FormData(form) : null;
    const password = fields?.get("password") ?? undefined;
    if (
      (action === "signup" || action === "reset") &&
      password !== fields?.get("confirm")
    ) {
      setError(
        l(
          "Passwords don’t match. Check both fields.",
          "كلمتا المرور غير متطابقتين. تحقّق من الحقلين.",
        ),
      );
      return;
    }
    setBusy(true);
    setError("");
    setNote("");
    try {
      const res = await fetch("/api/account", {
        method: "POST",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          lang,
          email: fields?.get("email") ?? undefined,
          password,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await res.json();
      if (res.status === 429)
        return setError(
          l(
            "Too many attempts. Please wait a minute and try again.",
            "محاولات كثيرة. انتظر دقيقة ثم حاول مجدداً.",
          ),
        );
      if (res.status === 401) {
        if (action === "reset") {
          change("login");
          setNote(
            l(
              "The reset link expired. Request a new one.",
              "انتهت صلاحية رابط التعيين. اطلب رابطاً جديداً.",
            ),
          );
          return;
        }
        return setError(
          l(
            "Check your email and password. If you just registered, confirm your email first.",
            "تحقق من البريد وكلمة المرور. إذا أنشأت حساباً للتو، أكّد بريدك أولاً.",
          ),
        );
      }
      if (res.status === 422)
        return setError(
          data.error === "password"
            ? l(
                "Choose a different password with at least 8 characters.",
                "اختر كلمة مرور مختلفة من ٨ أحرف على الأقل.",
              )
            : l("Check your email address.", "تحقّق من بريدك الإلكتروني."),
        );
      if (!res.ok) throw new Error();
      if (action === "google") {
        window.location.assign(data.url);
        return;
      }
      if (action === "signup" || action === "recover") {
        setSent(data);
        return;
      }
      if (action === "reset") {
        change("login");
        setNote(
          l(
            "Password updated. Sign in with your new password.",
            "تم تغيير كلمة المرور. سجّل الدخول بكلمة المرور الجديدة.",
          ),
        );
        return;
      }
      location.replace("/" + lang + "/customer");
    } catch {
      setError(
        l(
          "We couldn’t complete that request. Please try again.",
          "تعذّر إتمام طلبك. يرجى إعادة المحاولة.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="customerLogin" aria-labelledby="accountHeading">
      <div className="authPhoto" aria-hidden="true" />
      <div className="authContent">
        <div className="authIntro">
          <h1 tabIndex={-1} id="accountHeading" ref={heading}>
            {sent ? l("Check your email", "تحقق من بريدك") : title}
          </h1>
          <p>
            {sent ? (
              <>
                {signup
                  ? l(
                      "Check your inbox for a confirmation link. If you already have an account, sign in or reset your password.",
                      "ابحث عن رابط التأكيد في بريدك. إذا كنت مسجلاً، سجّل الدخول أو أعد تعيين كلمة المرور.",
                    )
                  : l(
                      "If an account exists, you’ll receive a password reset link.",
                      "إذا كان لديك حساب فستتلقى رابطاً لإعادة تعيين كلمة المرور.",
                    )}{" "}
                <bdi>{email}</bdi>
              </>
            ) : login ? (
              l(
                "Sign in to view your service requests and reference numbers.",
                "سجّل الدخول لمتابعة طلبات الخدمة وأرقامها المرجعية.",
              )
            ) : signup ? (
              l(
                "Create an account to keep track of new service requests.",
                "أنشئ حساباً لمتابعة طلبات الخدمة الجديدة.",
              )
            ) : recover ? (
              l(
                "Enter your account email. If you used a sign-in link before, you can set your first password here.",
                "أدخل بريد حسابك. إذا كنت تستخدم رابط الدخول سابقاً، عيّن كلمة مرورك الأولى هنا.",
              )
            ) : (
              l(
                "Choose a password you haven’t used here before.",
                "اختر كلمة مرور لم تستخدمها هنا من قبل.",
              )
            )}
          </p>
          {local && (
            <p className="notice">
              {l(
                "Local preview. Use sample details and a test password only.",
                "معاينة محلية. استخدم بيانات وكلمة مرور تجريبية فقط.",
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
          ) : sent ? (
            <div role="status" className="authSent">
              <p>
                {l(
                  "Open the latest link in this browser on this device.",
                  "افتح أحدث رابط في المتصفح نفسه على هذا الجهاز.",
                )}
              </p>
              {local && sent.demoCode && (
                <a
                  data-testid="demo-link"
                  className="btn dark"
                  href={
                    "/api/account/callback?code=" +
                    encodeURIComponent(sent.demoCode)
                  }
                >
                  {l("Open test link", "فتح رابط التجربة")}
                  <Icon />
                </a>
              )}
              <button className="authLink" onClick={() => change("login")}>
                {l("Back to sign in", "العودة لتسجيل الدخول")}
              </button>
            </div>
          ) : (
            <>
              <form
                key={view}
                method="post"
                onSubmit={(e) => {
                  e.preventDefault();
                  void submit(view, e.currentTarget);
                }}
              >
                {note && (
                  <p className="notice" role="status">
                    {note}
                  </p>
                )}
                {!reset && (
                  <label>
                    {l("Email address", "البريد الإلكتروني")}
                    <input
                      name="email"
                      type="email"
                      dir="ltr"
                      autoComplete="username"
                      placeholder="name@example.com"
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      readOnly={busy}
                      required
                    />
                  </label>
                )}
                {!recover && (
                  <Password
                    name="password"
                    current={login}
                    forgot={login ? () => change("recover") : undefined}
                    busy={busy}
                    lang={lang}
                    label={
                      reset
                        ? l("New password", "كلمة المرور الجديدة")
                        : l("Password", "كلمة المرور")
                    }
                  />
                )}
                {(signup || reset) && (
                  <>
                    <p className="passwordHint">
                      {l(
                        "Use at least 8 characters.",
                        "استخدم ٨ أحرف على الأقل.",
                      )}
                    </p>
                    <Password
                      name="confirm"
                      current={false}
                      lang={lang}
                      label={l("Confirm password", "تأكيد كلمة المرور")}
                    />
                  </>
                )}

                {error && (
                  <p className="requestFailure" role="alert">
                    {error}
                  </p>
                )}
                <button type="submit" className="btn dark" disabled={busy}>
                  {busy
                    ? l("Please wait…", "انتظر قليلاً…")
                    : recover
                      ? l("Send reset link", "إرسال رابط التعيين")
                      : reset
                        ? l("Save password", "حفظ كلمة المرور")
                        : title}
                  <Icon />
                </button>
              </form>
              {panel.google && (login || signup) && (
                <>
                  <div className="authDivider">{l("or", "أو")}</div>
                  <button
                    type="button"
                    className="googleSignIn"
                    disabled={busy}
                    onClick={() => submit("google")}
                  >
                    {l("Continue with Google", "المتابعة باستخدام Google")}
                  </button>
                </>
              )}
              {login ? (
                <p className="authSwitch">
                  {l("Don’t have an account?", "ليس لديك حساب؟")}{" "}
                  <button
                    type="button"
                    className="authLink"
                    disabled={busy}
                    onClick={() => change("signup")}
                  >
                    {l("Create account", "إنشاء حساب")}
                  </button>
                </p>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  className="authLink"
                  onClick={() => (reset ? submit("logout") : change("login"))}
                >
                  {l("Back to sign in", "العودة لتسجيل الدخول")}
                </button>
              )}
              {local && login && (
                <button type="button" className="link" onClick={preview}>
                  {l("Preview sample visits", "معاينة زيارات تجريبية")}
                  <Icon />
                </button>
              )}
            </>
          )}
        </div>
        {login && !sent && panel.mode !== "disabled" && (
          <div className="guestAction">
            <Action
              label={l("Request a service as a guest", "اطلب خدمة كزائر")}
              action="service"
              style="link"
              arrow="up"
            />
          </div>
        )}
      </div>
    </section>
  );
}
function Password({
  lang,
  label,
  current,
  forgot,
  busy,
  name,
}: {
  lang: Lang;
  label: string;
  current: boolean;
  forgot?: () => void;
  busy?: boolean;
  name: string;
}) {
  const [visible, setVisible] = useState(false);
  const { l } = copy(lang);
  return (
    <div>
      <div className="passwordRow">
        <label htmlFor={name}>{label}</label>
        {forgot && (
          <button
            type="button"
            className="authLink forgot"
            disabled={busy}
            onClick={forgot}
          >
            {l("Forgot password?", "نسيت كلمة المرور؟")}
          </button>
        )}
      </div>
      <div className="passField">
        <input
          id={name}
          dir="ltr"
          name={name}
          placeholder={current ? "••••••••" : undefined}
          type={visible ? "text" : "password"}
          required
          minLength={current ? 1 : 8}
          maxLength={256}
          autoComplete={current ? "current-password" : "new-password"}
        />
        <button
          type="button"
          aria-controls={name}
          aria-label={
            (visible ? l("Hide", "إخفاء") : l("Show", "إظهار")) + " " + label
          }
          onClick={() => setVisible((v) => !v)}
        >
          <svg
            viewBox="0 0 24 24"
            width="21"
            height="21"
            stroke="currentColor"
            strokeWidth="1.65"
            fill="none"
            aria-hidden="true"
          >
            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M3 3L21 21" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
