import { copy, tradeSlugs, taskSlugs } from "@/lib/content";
import { catalogueData } from "@/lib/details";
import { type PageProps, servicePath } from "@/lib/routes";
import { Action, Jump, Photo, Eye, trades } from "./ui";
import { Icon } from "./icons";
import { ServiceFinder } from "./service-finder";

export function Services({ lang, path }: PageProps) {
  const { l, services, request, svc, contact, amc } = copy(lang);
  const data = catalogueData(lang),
    base = "/" + lang + "/",
    url = (i: number, j = -1) => base + servicePath(i, j);
  const [, slug, task] = path.split("/"),
    i = tradeSlugs.indexOf(slug),
    j = taskSlugs[i]?.indexOf(task) ?? -1;
  const all = l("All services", "جميع الخدمات"),
    annual = i === 4,
    category = !annual && j < 0;
  const trail = (
    <nav className="trail" aria-label={l("Breadcrumb", "مسار الصفحة")}>
      <a href={"/" + lang}>{l("Home", "الرئيسية")}</a>
      <span>/</span>
      {i < 0 ? (
        all
      ) : (
        <>
          <a href={base + "services"}>{all}</a>
          <span>/</span>
          {annual ? (
            amc
          ) : j < 0 ? (
            services[i][0]
          ) : (
            <a href={url(i)}>{services[i][0]}</a>
          )}
        </>
      )}
    </nav>
  );
  if (i < 0)
    return (
      <>
        <section className="directoryTop directoryIntro shell iv">
          {trail}
          <div className="row">
            <h1>{l("Our services", "خدماتنا")}</h1>
            <p>
              {l(
                "Choose a service or search by problem, such as a leaking tap or weak cooling.",
                "اختر خدمة أو ابحث عن المشكلة، مثل تسرب المياه أو ضعف التبريد.",
              )}
            </p>
          </div>
        </section>
        <ServiceFinder lang={lang}>
          <section className="directory shell" aria-label={all}>
            {services.map(([name, desc, ...items], k) => (
              <article className="tradeBlock" key={name}>
                <a href={url(k)} className="tradeImage" aria-label={name}>
                  <Photo index={k} />
                  <span className="tradeIcon">
                    <Icon name={trades[k]} />
                  </span>
                </a>
                <div className="tradeContent">
                  <h2>
                    <a href={url(k)}>
                      {name} <Icon name="up" />
                    </a>
                  </h2>
                  <p>{desc}</p>
                  {items.map((s, t) => (
                    <Jump key={s} label={s} to={url(k, t)} style="taskLink" />
                  ))}
                </div>
              </article>
            ))}
          </section>
          <section className="ink shell planStrip">
            <div>
              <Eye>{l("Ongoing maintenance", "صيانة مستمرة")}</Eye>
              <h2>{amc}</h2>
              <p>{data[4][0][0]}</p>
            </div>
            <Jump
              label={l("Explore annual care", "استكشف الصيانة السنوية")}
              to={url(4)}
              style="btn"
            />
          </section>
        </ServiceFinder>
        <section className="shell unsure">
          <h2>{l("Not sure where to start?", "بحاجة إلى مساعدة؟")}</h2>
          <Jump label={contact} to={base + "contact"} arrow="up" />
        </section>
      </>
    );
  const [name, overview, ...options] = annual
    ? [amc, data[4][0][0]]
    : services[i];
  const heading = j >= 0 ? options[j] : name,
    info = data[i][Math.max(0, j)];
  const cta = (
    <Action
      label={annual ? l("Enquire about AMC", "استفسر عن العقد") : request}
      action={annual ? "amc" : "service"}
    />
  );
  const headings = l(
    [
      "Share your requirements",
      annual ? "Agree on coverage" : "Assess the work",
      annual ? "Plan the visits" : "Schedule and follow up",
    ],
    [
      "شاركنا احتياجاتك",
      annual ? "الاتفاق على التغطية" : "تقييم العمل",
      annual ? "تخطيط الزيارات" : "الجدولة والمتابعة",
    ],
  );
  const steps = l(
    [
      "Tell us where the property is and what needs attention. Include the details listed below.",
      category
        ? "We review the tasks you have listed, clarify access and arrange an inspection if needed."
        : info[1],
      annual
        ? "Review the proposed agreement and confirm the scope before visits are scheduled."
        : "Once you approve the proposed work, we agree on a time, carry out the service and discuss any follow-up.",
    ],
    [
      "أخبرنا بموقع العقار وما يحتاج إلى صيانة وأضف التفاصيل الموضحة أدناه.",
      category
        ? "نراجع المهام المطلوبة ونوضّح ترتيبات الدخول وننسّق للفحص عند الحاجة."
        : info[1],
      annual
        ? "راجع الاتفاقية المقترحة وأكّد نطاق العمل قبل جدولة الزيارات."
        : "بعد موافقتك على الأعمال المقترحة نحدّد الموعد وننفّذ الخدمة ونناقش أي متابعة مطلوبة.",
    ],
  );
  const checklist = category
    ? l(
        [
          "The number of units, rooms affected, symptoms and when the issue occurs.",
          "Which rooms and fittings are affected, when the fault started and any access restrictions.",
          "The affected fixtures, where you see water or drainage issues and when the problem started.",
          "A list of tasks by area, property type, who can arrange access and any preferred times.",
        ],
        [
          "عدد الوحدات والغرف المتأثرة والأعراض وأوقات ظهور المشكلة.",
          "الغرف والتجهيزات المتأثرة وموعد بدء العطل وقيود الدخول.",
          "التجهيزات المتأثرة وموقع مشكلة المياه أو الصرف وتاريخ ظهورها.",
          "المهام حسب المنطقة ونوع العقار ومسؤول الدخول والأوقات المناسبة.",
        ],
      )[i]
    : info[2];
  return (
    <>
      <section className="serviceLead shell iv">
        {trail}
        <div className="detailGrid">
          <div>
            <Eye>
              {annual
                ? l("Property care", "العناية بالعقار")
                : category
                  ? svc
                  : name}
            </Eye>
            <h1>{heading}</h1>
            <p>{category ? overview : info[0]}</p>
            <div className="wrap">
              {cta}
              <Jump label={all} to={base + "services"} />
            </div>
          </div>
          <Photo index={i} />
        </div>
      </section>
      {category && (
        <section className="shell scope">
          <Eye>{l("Choose a service", "اختر الخدمة")}</Eye>
          <h2>{l("What do you need help with?", "كيف يمكننا مساعدتك؟")}</h2>
          <div className="scopeGrid">
            {options.map((o, k) => (
              <a key={o} href={url(i, k)}>
                <h3>
                  {o}
                  <Icon name="up" />
                </h3>
                <p>{data[i][k][0]}</p>
                <span className="link">
                  {l("Service details", "تفاصيل الخدمة")}
                  <Icon />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}
      <section className="shell howGrid">
        <div>
          <Eye>{l("What to expect", "مراحل الخدمة")}</Eye>
          <h2>{l("How it works", "طريقة العمل")}</h2>
          {steps.map((s, k) => (
            <div className="howStep" key={s}>
              <b>0{k + 1}</b>
              <div>
                <h3>{headings[k]}</h3>
                <p>{s}</p>
              </div>
            </div>
          ))}
        </div>
        <aside className="ink">
          <Eye>{l("Your request", "طلبك")}</Eye>
          <h3>{l("What to include", "التفاصيل المطلوبة")}</h3>
          <p>{checklist}</p>
          {cta}
          <p className="gentle">
            {l(
              "Our team reviews your request before confirming a visit.",
              "يراجع فريقنا طلبك قبل تأكيد الزيارة.",
            )}
          </p>
        </aside>
      </section>
      <div className="moreTasks shell iv">
        <h2>{l("Explore other services", "استكشف خدمات أخرى")}</h2>
        {j >= 0 &&
          options.map(
            (s, k) =>
              k !== j && (
                <Jump key={s} label={s} style="taskLink" to={url(i, k)} />
              ),
          )}
        {!annual && <Jump label={amc} style="taskLink" to={url(4)} />}
        <Jump label={all} to={base + "services"} style="taskLink" />
      </div>
    </>
  );
}
