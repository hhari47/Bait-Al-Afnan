"use client";
import { Fragment, useState, useRef, useEffect } from "react";
import { copy, taskSlugs, type Lang } from "@/lib/content";
import {
  type Answers,
  limits,
  normalPhone,
  validEmail,
  uuidPattern,
} from "@/lib/intake";
import { Icon } from "./icons";
import { trades } from "./ui";

interface Props {
  lang: Lang;
  kind: string;
  trade: number;
  job: number;
  property: number;
  close: () => void;
}
type Field = [
  string,
  string,
  ("text" | "radio" | "checkbox" | "textarea" | "tel" | "email" | "select")?,
  string[]?,
];
type Step = [string, Field[]];
const autoComplete: Record<string, string> = {
  company: "organization",
  name: "name",
  tel: "tel",
  email: "email",
};
export function RequestForm({
  lang,
  kind,
  trade,
  job,
  property,
  close,
}: Props) {
  const { l, services, industry, svc, emirates } = copy(lang);
  const [step, setStep] = useState(0),
    [error, setError] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const [receipt, setReceipt] = useState<{ id: string; local: boolean } | null>(
    null,
  );
  const attempt = useRef({ body: "", id: "" });
  const busy = useRef(false);
  const failed = useRef<HTMLParagraphElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const business = kind === "business",
    annual = kind === "amc";
  const [answers, setAnswers] = useState<Answers>(() => {
    const initial: Answers = {};
    if (annual || business)
      initial.property = property >= 0 ? [String(property)] : [];
    else initial.trade = trade >= 0 && trade < 4 ? [String(trade)] : [];
    return initial;
  });
  const options = services.map(([name], i) =>
    i === trade && job >= 0 ? name + " — " + services[i][2 + job] : name,
  );
  const address: Field[] = [
    ["emirate", l("Emirate", "الإمارة"), "select", emirates],
    ["area", l("Area, building and unit", "المنطقة والمبنى والوحدة")],
  ];
  const person: Field[] = [
    ["name", l("Full name", "الاسم الكامل")],
    ["email", l("Email address", "البريد الإلكتروني"), "email"],
    ["tel", l("Phone number", "رقم الهاتف"), "tel"],
  ];
  const requirements: Field = [
    "notes",
    l("Property requirements", "متطلبات العقار"),
    "textarea",
  ];
  const checks: Field = [
    "trades",
    l("Choose one or more services", "اختر خدمة واحدة أو أكثر"),
    "checkbox",
    services.map(([name]) => name),
  ];
  const propertyFields: Field[] = [
    [
      "property",
      l("Property type", "نوع العقار"),
      "radio",
      industry.map(([n]) => n),
    ],
  ];
  const steps: Step[] = business
    ? [
        [l("Select property type", "اختر نوع العقار"), propertyFields],
        [
          l("Company information", "بيانات الشركة"),
          [["company", l("Company name", "اسم الشركة")], ...person],
        ],
        [
          l("Property requirements", "احتياجات العقار"),
          [
            ...address,
            [
              "plan",
              l("Type of maintenance", "نوع الصيانة"),
              "select",
              l(
                ["One-time service", "Annual maintenance", "Discuss both"],
                ["خدمة لمرة واحدة", "صيانة سنوية", "مناقشة الخيارين"],
              ),
            ],
            requirements,
          ],
        ],
        [l("Required services", "الخدمات المطلوبة"), [checks]],
      ]
    : annual
      ? [
          [l("Your property", "عقارك"), propertyFields],
          [l("Coverage and location", "التغطية والموقع"), [checks, ...address]],
          [
            l("Contact and requirements", "التواصل والمتطلبات"),
            [...person, requirements],
          ],
        ]
      : [
          [
            l("Select a service", "اختر الخدمة"),
            [["trade", svc, "radio", options]],
          ],
          [
            l("Property and contact details", "بيانات العقار والتواصل"),
            [...address, ...person],
          ],
          [
            l("Describe the issue", "صف المشكلة"),
            [
              [
                "notes",
                l("What needs attention?", "ما الذي يحتاج إلى صيانة؟"),
                "textarea",
              ],
              [
                "access",
                l("Access instructions (optional)", "تعليمات الدخول (اختياري)"),
              ],
            ],
          ],
        ];
  const review = step === steps.length,
    fields = steps[step]?.[1] ?? [];
  const missing: Record<string, string> = {
    trade: l("Choose the service you need.", "اختر الخدمة التي تحتاجها."),
    trades: l("Choose at least one service.", "اختر خدمة واحدة على الأقل."),
    property: l("Select a property type.", "اختر نوع العقار."),
    plan: l("Select the type of maintenance.", "اختر نوع الصيانة."),
    emirate: l(
      "Select the emirate where the property is located.",
      "اختر الإمارة التي يقع فيها العقار.",
    ),
    area: l(
      "Enter the area and building or unit.",
      "أدخل المنطقة واسم المبنى أو رقم الوحدة.",
    ),
    company: l("Enter your company name.", "أدخل اسم الشركة."),
    name: l("Enter your full name.", "أدخل اسمك الكامل."),
    tel: l("Enter your phone number.", "أدخل رقم هاتفك."),
    email: l("Enter your email address.", "أدخل بريدك الإلكتروني."),
    notes:
      business || annual
        ? l("Tell us what needs maintenance.", "أخبرنا بما يحتاج إلى صيانة.")
        : l(
            "Describe the issue and where it is happening.",
            "صف المشكلة ومكان حدوثها.",
          ),
  };
  const invalid = fields.filter(([id]) => error[id]);
  function focusField(form: HTMLFormElement, id: string) {
    const first = form.querySelector<HTMLElement>('[name="' + id + '"]');
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: "center", behavior: "instant" });
  }
  useEffect(() => {
    heading.current?.closest("dialog")?.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step, receipt]);
  useEffect(() => {
    if (failure) failed.current?.focus();
  }, [failure]);
  async function send() {
    if (busy.current) return;
    busy.current = true;
    setSending(true);
    setFailure("");
    const task =
      kind === "service" && answers.trade?.[0] === String(trade)
        ? (taskSlugs[trade]?.[job] ?? null)
        : null;
    const data = { lang, kind, task, answers };
    const body = JSON.stringify(data);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 16000);
    try {
      if (attempt.current.body !== body)
        attempt.current = { body, id: crypto.randomUUID() };
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, submissionId: attempt.current.id }),
        signal: controller.signal,
        redirect: "error",
      });
      if (response.status === 401) {
        setFailure(
          l(
            "Your session expired. Sign in to My Account in another tab, then retry here. Your answers are still here.",
            "انتهت الجلسة. سجّل الدخول إلى حسابك في علامة تبويب أخرى ثم أعد المحاولة هنا. إجاباتك ما زالت محفوظة.",
          ),
        );
        return;
      }
      if (response.status === 429) {
        setFailure(
          l(
            "Too many attempts. Wait a minute and try again.",
            "محاولات كثيرة. انتظر دقيقة ثم أعد المحاولة.",
          ),
        );
        return;
      }
      if (response.status === 422) {
        setFailure(
          l(
            "Check your service, location and contact details, then try again.",
            "تحقق من الخدمة والموقع وبيانات التواصل ثم أعد المحاولة.",
          ),
        );
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (
        typeof result?.receipt !== "string" ||
        !uuidPattern.test(result.receipt) ||
        !["local", "supabase"].includes(result.mode)
      )
        throw new Error();
      setReceipt({ id: result.receipt, local: result.mode === "local" });
    } catch {
      setFailure(
        l(
          "We couldn’t confirm your request. Your details are still here. Retry to check the same request.",
          "تعذّر تأكيد طلبك. ما زالت بياناتك هنا. أعد المحاولة للتحقق من الطلب نفسه.",
        ),
      );
    } finally {
      window.clearTimeout(timer);
      busy.current = false;
      setSending(false);
    }
  }
  function move(form: HTMLFormElement, forward: boolean) {
    if (busy.current) return;
    setFailure("");
    if (review && forward) {
      void send();
      return;
    }
    if (editing && !forward) {
      setStep(steps.length);
      setEditing(false);
      setError({});
      return;
    }
    const data = new FormData(form),
      values = { ...answers },
      issues: Record<string, string> = {};
    for (const [id, , type] of fields) {
      const selections = data
        .getAll(id)
        .map((v) => String(v).trim())
        .filter(Boolean);
      values[id] = selections;
      const val = selections[0];
      if (!val && id !== "access") issues[id] = missing[id];
      else if (type === "email" && !validEmail(val))
        issues[id] = l(
          "Enter a valid email address.",
          "أدخل بريداً إلكترونياً صحيحاً.",
        );
      else if (type === "tel" && !normalPhone(val))
        issues[id] = l(
          "Enter a phone number with 7 to 15 digits.",
          "أدخل رقم هاتف من ٧ إلى ١٥ رقماً.",
        );
    }
    if (forward && Object.keys(issues).length) {
      setError(issues);
      requestAnimationFrame(() => focusField(form, Object.keys(issues)[0]));
      return;
    }
    setAnswers(values);
    setError({});
    setStep(editing ? steps.length : step + (forward ? 1 : -1));
    setEditing(false);
  }
  if (receipt)
    return (
      <>
        <div className="success circle">
          <Icon name="check" />
        </div>
        <h2 ref={heading} tabIndex={-1}>
          {l("Test request saved", "تم حفظ الطلب التجريبي")}
        </h2>
        <p className="notice">
          {l("Request reference", "رقم الطلب")}
          <bdi dir="ltr" className="requestReference">
            {receipt.id}
          </bdi>
        </p>
        <p>
          {receipt.local
            ? l(
                "Saved temporarily on this computer. No visit was booked.",
                "حُفظ الطلب مؤقتًا على هذا الجهاز. لم يتم حجز زيارة.",
              )
            : l(
                "Saved in the development database. No visit was booked.",
                "حُفظ الطلب في قاعدة بيانات التطوير. لم يتم حجز زيارة.",
              )}
        </p>
        <div className="wrap">
          <button className="btn" onClick={close}>
            {l("Close", "إغلاق")}
          </button>
        </div>
      </>
    );
  return (
    <>
      <div className="progress" aria-hidden="true">
        <div style={{ width: ((step + 1) * 100) / (steps.length + 1) + "%" }} />
      </div>
      <div className="tag" aria-live="polite">
        {l("Step", "الخطوة")} {step + 1} / {steps.length + 1}
      </div>
      <h2 tabIndex={-1} ref={heading}>
        {review ? l("Review your details", "راجع بياناتك") : steps[step][0]}
      </h2>
      <p className="notice">
        {l(
          "Test form. Use sample details only. Submitting saves them for testing.",
          "نموذج اختباري. استخدم بيانات تجريبية فقط. سيتم حفظها عند الإرسال للاختبار.",
        )}
      </p>
      <form
        aria-busy={sending}
        key={step}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          move(e.currentTarget, true);
        }}
      >
        {invalid.length > 1 && (
          <div className="errorSummary">
            <p>
              {l(
                "Check these fields before continuing",
                "تحقق من هذه الحقول قبل المتابعة",
              )}
            </p>
            {invalid.map(([id, label]) => (
              <button
                type="button"
                key={id}
                onClick={(e) => focusField(e.currentTarget.form!, id)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <div className="fields">
          {review ? (
            <div className="review">
              {steps.map(([title, group], i) => (
                <section key={title}>
                  <div className="row">
                    <h3>{title}</h3>
                    <button
                      type="button"
                      disabled={sending}
                      aria-label={l("Edit ", "تعديل ") + title}
                      onClick={() => {
                        setFailure("");
                        setEditing(true);
                        setStep(i);
                      }}
                    >
                      {l("Edit", "تعديل")}
                    </button>
                  </div>
                  <dl>
                    {group.map(([id, label, , list]) =>
                      answers[id]?.length ? (
                        <Fragment key={id}>
                          <dt>{label}</dt>
                          <dd dir="auto">
                            {answers[id]
                              .map((v) => (list ? list[+v] : v))
                              .join(l(", ", "، "))}
                          </dd>
                        </Fragment>
                      ) : null,
                    )}
                  </dl>
                </section>
              ))}
            </div>
          ) : (
            fields.map(([id, label, type = "text", list]) => {
              const selected = answers[id] ?? [],
                props = {
                  name: id,
                  "aria-invalid": !!error[id],
                  "aria-describedby": "error-" + id,
                  onChange: () => setError((prev) => ({ ...prev, [id]: "" })),
                };
              const hint = (
                <span id={"error-" + id} role="alert" className="err">
                  {error[id]}
                </span>
              );
              if (type === "radio" || type === "checkbox")
                return (
                  <div
                    role="group"
                    key={id}
                    aria-label={label}
                    className="choiceGroup"
                  >
                    <small>{label}</small>
                    <div className="choices">
                      {list?.map((name, i) => (
                        <label className="choice" key={i}>
                          <input
                            type={type}
                            {...props}
                            value={i}
                            defaultChecked={selected.includes(String(i))}
                          />
                          {id === "trade" && <Icon name={trades[i]} />}
                          <span>{name}</span>
                        </label>
                      ))}
                    </div>
                    {hint}
                  </div>
                );
              const attr = {
                ...props,
                autoComplete: autoComplete[id] ?? "off",
                defaultValue: selected[0] ?? "",
                required: id !== "access",
              };
              return (
                <label className="field" key={id}>
                  {label}
                  {type === "select" ? (
                    <select {...attr}>
                      <option value="">{l("Select…", "اختر…")}</option>
                      {list?.map((n, i) => (
                        <option key={n} value={i}>
                          {n}
                        </option>
                      ))}
                    </select>
                  ) : type === "textarea" ? (
                    <textarea {...attr} dir="auto" maxLength={limits[id]} />
                  ) : (
                    <input
                      {...attr}
                      type={type}
                      maxLength={limits[id]}
                      dir={type === "tel" || type === "email" ? "ltr" : "auto"}
                    />
                  )}
                  {hint}
                </label>
              );
            })
          )}
        </div>
        {fields.some(([id]) => id === "emirate") && (
          <p>
            <small>
              {l(
                "The team will confirm service availability in your area.",
                "سيؤكد الفريق توفر الخدمة في منطقتك.",
              )}
            </small>
          </p>
        )}
        {failure && (
          <p className="requestFailure" role="alert" tabIndex={-1} ref={failed}>
            {failure}
          </p>
        )}
        <div className="row formfoot">
          <button
            type="button"
            className="link"
            disabled={sending}
            onClick={(e) =>
              step || editing ? move(e.currentTarget.form!, false) : close()
            }
          >
            {step && !editing ? l("Back", "رجوع") : l("Cancel", "إلغاء")}
          </button>
          <button className="btn" type="submit" disabled={sending}>
            {sending
              ? l("Sending…", "جارٍ الإرسال…")
              : failure
                ? l("Retry", "إعادة المحاولة")
                : editing
                  ? l("Save changes", "حفظ التعديلات")
                  : review
                    ? business || annual
                      ? l("Submit enquiry", "إرسال الاستفسار")
                      : l("Submit request", "إرسال الطلب")
                    : step === steps.length - 1
                      ? l("Review", "مراجعة")
                      : l("Continue", "متابعة")}
            <Icon />
          </button>
        </div>
      </form>
    </>
  );
}
