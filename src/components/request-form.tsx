"use client";
import { useState, useRef, useEffect } from "react";
import { copy, type Lang } from "@/lib/content";
import { Icon } from "./icons";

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
type Answers = Record<string, string[]>;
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
  const heading = useRef<HTMLHeadingElement>(null);
  const business = kind === "business",
    annual = kind === "amc";
  const [answers, setAnswers] = useState<Answers>(() => ({
    trade: trade >= 0 && trade < 4 ? [String(trade)] : [],
    property: property >= 0 ? [String(property)] : [],
  }));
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
    options,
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
  useEffect(() => {
    heading.current?.closest("dialog")?.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);
  function move(form: HTMLFormElement, forward: boolean) {
    const data = new FormData(form),
      values = { ...answers },
      issues: Record<string, string> = {};
    for (const [id, , type, list] of fields) {
      const selections = data
        .getAll(id)
        .map((v) => String(v).trim())
        .filter(Boolean);
      values[id] = selections;
      const val = selections[0];
      if (!val && id !== "access")
        issues[id] = list
          ? l("Select an option.", "يرجى تحديد خيار.")
          : l("Please complete this field.", "يرجى تعبئة هذا الحقل.");
      else if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val))
        issues[id] = l(
          "Enter a valid email address.",
          "أدخل بريداً إلكترونياً صحيحاً.",
        );
      else if (
        type === "tel" &&
        (!/^\+?[0-9٠-٩() -]+$/.test(val) ||
          !/^.{7,15}$/.test(val.replace(/[^0-9٠-٩]/g, "")))
      )
        issues[id] = l("Enter a valid phone number.", "أدخل رقم هاتف صحيحاً.");
    }
    setAnswers(values);
    if (forward && Object.keys(issues).length) {
      setError(issues);
      const first = form.querySelector<HTMLElement>(
        '[name="' + Object.keys(issues)[0] + '"]',
      );
      first?.focus();
      first?.scrollIntoView({ block: "center" });
      return;
    }
    setError({});
    setStep(step + (forward ? 1 : -1));
  }
  if (step > steps.length)
    return (
      <>
        <div className="success circle">
          <Icon name="check" />
        </div>
        <h2 ref={heading} tabIndex={-1}>
          {l("Preview complete", "اكتملت المعاينة")}
        </h2>
        <p className="notice">
          {l(
            "Simulated confirmation. No enquiry was sent and no appointment was booked.",
            "تأكيد تجريبي. لم يُرسل أي طلب ولم يتم حجز موعد.",
          )}
        </p>
        <p>
          {l(
            "The team will review your details before scheduling a visit.",
            "يراجع الفريق طلبك قبل تحديد موعد الزيارة.",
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
      <div className="progress">
        <div style={{ width: ((step + 1) * 100) / (steps.length + 1) + "%" }} />
      </div>
      <div className="tag">
        {l("Step", "الخطوة")} {step + 1} / {steps.length + 1}
      </div>
      <h2 tabIndex={-1} ref={heading}>
        {review ? l("Review your details", "راجع بياناتك") : steps[step][0]}
      </h2>
      <p className="notice">
        {l(
          "Preview only. Use sample details. Nothing will be sent or saved.",
          "للمعاينة فقط. استخدم بيانات تجريبية. لن يتم إرسال أو حفظ أي معلومات.",
        )}
      </p>
      <form
        key={step}
        noValidate
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          move(e.currentTarget, true);
        }}
      >
        <div className="fields">
          {review ? (
            <dl className="review">
              {steps
                .flatMap(([, group]) => group)
                .flatMap(([id, label, , list]) =>
                  answers[id]?.length
                    ? [
                        <dt key={id}>{label}</dt>,
                        <dd key={id + "-value"} dir="auto">
                          {answers[id]
                            .map((v) => (list ? list[+v] : v))
                            .join(l(", ", "، "))}
                        </dd>,
                      ]
                    : [],
                )}
            </dl>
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
                  <div role="group" key={id} aria-label={label}>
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
                          {name}
                        </label>
                      ))}
                    </div>
                    {hint}
                  </div>
                );
              const attr = {
                ...props,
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
                    <textarea {...attr} maxLength={1500} />
                  ) : (
                    <input {...attr} type={type} maxLength={150} dir="auto" />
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
        <div className="row formfoot">
          <button
            type="button"
            className="link"
            onClick={(e) =>
              step ? move(e.currentTarget.form!, false) : close()
            }
          >
            {step ? l("Back", "رجوع") : l("Cancel", "إلغاء")}
          </button>
          <button className="btn" type="submit">
            {review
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
