"use client";
import { useEffect, useRef, useState } from "react";
import { copy, type Lang } from "@/lib/content";
import { Photo, Eye, Action } from "./ui";
import { Icon } from "./icons";

export function ReviewPreview({
  lang,
  close,
}: {
  lang: Lang;
  close: () => void;
}) {
  const { services, l } = copy(lang);
  const [show, setShow] = useState(false),
    [stage, setStage] = useState<"edit" | "preview" | "done">("edit");
  const [stars, rate] = useState(0),
    [text, write] = useState(""),
    [name, identify] = useState(""),
    [share, allow] = useState(false);
  const title = l("My services", "خدماتي"),
    review = l("Write a review", "اكتب تقييماً");
  const [hovered, hover] = useState(0);
  const ratingDescriptions = l(
    ["", "Poor", "Fair", "Good", "Very good", "Excellent"],
    ["", "ضعيف", "مقبول", "جيد", "جيد جداً", "ممتاز"],
  );
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!show) return;
    const title = panel.current?.querySelector("h2");
    title?.focus({ preventScroll: true });
    if (title && (stage !== "edit" || text.length > 0))
      panel.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [show, stage]);
  const navigate = (next: boolean) => {
    hover(0);
    setShow(next);
    window.scrollTo(0, 0);
  };
  const star = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 2 3 6.6 7 .9-5.2 5 1.4 7.1-6.2-3.5-6.2 3.5 1.4-7.1L2 9.5l7-.9Z" />
    </svg>
  );
  const status = (
    <div className="visitMeta">
      <span className="complete">{l("Completed", "مكتملة")}</span>
      <bdi>DEMO-02</bdi>
    </div>
  );
  if (!show)
    return (
      <section className="shell historyPage">
        <div className="historyTitle">
          <div>
            <Eye>{l("Customer panel", "لوحة العميل")}</Eye>
            <h1>{title}</h1>
          </div>
          <Action
            label={l("New service request", "طلب خدمة جديدة")}
            action="service"
            style="btn dark"
          />
        </div>
        <p className="notice">
          {l(
            "Preview with sample requests. No customer records are connected.",
            "معاينة بطلبات تجريبية غير مرتبطة ببيانات عملاء حقيقية.",
          )}
        </p>
        <button className="link" onClick={close}>
          {l("Back to sign in", "العودة لتسجيل الدخول")}
        </button>
        <div className="visits">
          <article className="visit">
            <Photo index={2} />
            <div>
              <div className="visitMeta">
                <span>{l("Pending assessment", "قيد المراجعة")}</span>
                <bdi>DEMO-01</bdi>
              </div>
              <h2>{services[2][2]}</h2>
              <p>
                {l(
                  "The team will contact you before confirming a visit.",
                  "سيتواصل الفريق معك قبل تأكيد الزيارة.",
                )}
              </p>
            </div>
            <Action
              label={l("Request details", "تفاصيل الطلب")}
              action="details"
              style="link"
            />
          </article>
          <article className="visit">
            <Photo index={0} />
            <div>
              {status}
              <h2>{services[0][2]}</h2>
              <p>
                {l("The service visit is complete.", "اكتملت زيارة الصيانة.")}
              </p>
            </div>
            <button className="btn" onClick={() => navigate(true)}>
              {stage === "done"
                ? l("View my review", "عرض تقييمي")
                : text || stars
                  ? l("Continue review", "متابعة التقييم")
                  : review}
              <Icon />
            </button>
          </article>
        </div>
      </section>
    );
  const notice = (
    <p className="notice">
      {l(
        "Preview only. Nothing is sent or published. Leaving the account page clears your review.",
        "للمعاينة فقط. لن يتم إرسال أو نشر التقييم، ويُحذف عند مغادرة الصفحة.",
      )}
    </p>
  );
  return (
    <section className="shell feedbackPage">
      <nav className="trail" aria-label={l("Breadcrumb", "مسار الصفحة")}>
        <button className="font-semibold" onClick={() => navigate(false)}>
          {title}
        </button>
        <span>/</span>
        {services[0][2]}
      </nav>
      <div className="feedbackLayout">
        <div className="feedbackIntro">
          {status}
          <h1>{l("How was our service?", "كيف كانت خدمتنا؟")}</h1>
          <p>
            {l(
              "Tell us about your visit. What did the team do well? What would have made the experience better?",
              "شاركنا تجربتك. ما الذي أعجبك وكيف يمكننا تحسين الخدمة؟",
            )}
          </p>
        </div>
        <div id="reviewPanel" ref={panel}>
          {stage === "edit" ? (
            <form
              id="feedbackForm"
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim() && stars) setStage("preview");
              }}
            >
              <h2 tabIndex={-1}>{review}</h2>
              {notice}
              <fieldset>
                <legend>{l("Your rating", "تقييمك")}</legend>
                <div className="starRow" onPointerLeave={() => hover(0)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <label
                      key={n}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") hover(n);
                      }}
                      className={(hovered || stars) >= n ? "lit" : ""}
                    >
                      <input
                        type="radio"
                        name="stars"
                        required
                        checked={stars === n}
                        aria-label={n + " / 5 · " + ratingDescriptions[n]}
                        onChange={() => rate(n)}
                      />
                      {star}
                    </label>
                  ))}
                </div>
                <output className="scoreHint">
                  {ratingDescriptions[hovered || stars]}
                </output>
              </fieldset>
              <label className="field">
                {l("Your review", "تقييمك")}
                <textarea
                  value={text}
                  dir="auto"
                  onChange={(e) => write(e.target.value)}
                  required
                  maxLength={1000}
                  rows={4}
                />
              </label>
              <div className="reviewCount" dir="ltr">
                {text.length} / 1000
              </div>
              <label className="field">
                {l("Display name (optional)", "الاسم المعروض (اختياري)")}
                <input
                  value={name}
                  onChange={(e) => identify(e.target.value)}
                  maxLength={60}
                />
              </label>
              <label className="permission">
                <input
                  type="checkbox"
                  checked={share}
                  onChange={(e) => allow(e.target.checked)}
                />
                {l(
                  "Bait Al Afnan may publish my review and display name after approval.",
                  "أوافق على نشر تقييمي واسمي بعد الاعتماد.",
                )}
              </label>
              <button className="btn dark" disabled={!text.trim() || !stars}>
                {l("Preview review", "معاينة التقييم")}
                <Icon />
              </button>
            </form>
          ) : (
            <div className="reviewResult">
              <h2 tabIndex={-1}>
                {stage === "done"
                  ? l("Thank you for your feedback.", "شكراً لملاحظاتك.")
                  : l("Check your review", "راجع تقييمك")}
              </h2>
              <article className="sampleReview">
                <bdi>{name || l("Anonymous", "مجهول")}</bdi>
                <p>{"★".repeat(stars)}</p>
                <p dir="auto">{text}</p>
              </article>
              <p>
                {share
                  ? l("Publication permission given.", "تم السماح بالنشر.")
                  : l("Private feedback only.", "ملاحظات خاصة فقط.")}
              </p>
              {notice}
              <div className="wrap">
                {stage === "done" ? (
                  <button className="btn dark" onClick={() => navigate(false)}>
                    {title}
                  </button>
                ) : (
                  <>
                    <button className="btn" onClick={() => setStage("done")}>
                      {l("Submit review", "إرسال التقييم")}
                    </button>
                    <button className="link" onClick={() => setStage("edit")}>
                      {l("Edit review", "تعديل التقييم")}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
