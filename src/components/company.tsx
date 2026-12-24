import { copy, contactEmail, sectorKeys } from "@/lib/content";
import { type PageProps, servicePath } from "@/lib/routes";
import { Action, Eye, Jump, Photo, Industries, WhatsApp } from "./ui";
import { Skyline } from "./icons";
import { ProjectFilters } from "./projects";
export function CompanyPage({ lang, path }: PageProps) {
  const {
      l,
      ar,
      industry,
      about,
      projects,
      contact,
      ind,
      svc,
      request,
      proposal,
      emirates,
      faq,
    } = copy(lang),
    base = "/" + lang + "/";
  const crumbs = (label: string, sub = false) => (
    <nav className="trail" aria-label={l("Breadcrumb", "مسار الصفحة")}>
      <a href={"/" + lang}>{l("Home", "الرئيسية")}</a>
      <span>/</span>
      {sub && (
        <>
          <a href={base + "industries"}>{ind}</a>
          <span>/</span>
        </>
      )}
      <b aria-current="page">{label}</b>
    </nav>
  );
  const pageIntro = (label: string, title: string, desc: string) => (
    <section className="directoryTop shell iv">
      {crumbs(label)}
      <div className="row">
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
    </section>
  );
  const strip = (
    <section className="shell iv contactStrip">
      <h2>
        {l("Tell us what needs attention.", "أخبرنا بما يحتاج إلى صيانة.")}
      </h2>
      <div className="wrap">
        <Action label={request} action="service" />
        <Jump label={contact} to={base + "contact"} />
      </div>
    </section>
  );
  if (path === "contact")
    return (
      <>
        {pageIntro(
          contact,
          l("Contact our team", "تواصل مع فريقنا"),
          l(
            "For repairs, planned visits or a commercial proposal, choose the option that best fits your property.",
            "للإصلاحات أو الزيارات المخططة أو العروض التجارية، اختر ما يناسب عقارك.",
          ),
        )}
        <section className="shell companySplit sectionSpace contactPage">
          <div>
            <Eye>{l("Direct contact", "تواصل مباشر")}</Eye>
            <a className="email" dir="ltr" href={"mailto:" + contactEmail}>
              {contactEmail}
            </a>
            <Action
              label={l("Copy address", "نسخ العنوان")}
              action="copy"
              style="link"
              arrow=""
            />
            <div className="contactLine">
              <WhatsApp lang={lang} />
              <small>
                {l(
                  "Draft only · WhatsApp connection pending",
                  "مسودة فقط · بانتظار ربط واتساب",
                )}
              </small>
            </div>
          </div>
          <div>
            <Eye>{l("Start an enquiry", "ابدأ استفسارك")}</Eye>
            <Action label={request} action="service" style="taskLink" />
            <Action label={proposal} action="business" style="taskLink" />
            <Action
              label={l(
                "Enquire about annual maintenance",
                "استفسر عن الصيانة السنوية",
              )}
              action="amc"
              style="taskLink"
            />
          </div>
        </section>
        <section className="shell iv contactStrip">
          <div>
            <h2>{l("Where is your property?", "أين يقع عقارك؟")}</h2>
            <p>
              {l(
                "Choose your emirate when you enquire. Our team will confirm service availability for your location.",
                "اختر الإمارة عند إرسال الطلب. سيؤكد فريقنا توفر الخدمة في موقعك.",
              )}
            </p>
          </div>
          <div className="places">
            {emirates.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
        </section>
      </>
    );
  if (path === "faq")
    return (
      <>
        {pageIntro(
          l("FAQ", "الأسئلة الشائعة"),
          l("Frequently asked questions", "الأسئلة الشائعة"),
          l(
            "Find out what happens after a request, how visits are arranged and how to plan recurring maintenance.",
            "تعرّف على خطوات الطلب وترتيبات الزيارة والتخطيط للصيانة الدورية.",
          ),
        )}
        <section className="shell sectionSpace companySplit">
          <div>
            <Eye>{l("Need more help?", "تحتاج إلى مساعدة؟")}</Eye>
            <Jump
              label={l("Contact the team", "تواصل مع الفريق")}
              to={base + "contact"}
              style="btn dark"
            />
          </div>
          <div>
            {faq
              .concat(
                l(
                  [
                    [
                      "How do I request a repair?",
                      "Choose a service, enter the property and contact details, then describe the issue. You can check your information before submitting.",
                    ],
                  ],
                  [
                    [
                      "كيف أطلب إصلاحاً؟",
                      "اختر الخدمة وأدخل معلومات العقار والتواصل ثم صف المشكلة. يمكنك مراجعة المعلومات قبل الإرسال.",
                    ],
                  ],
                ),
              )
              .map(([q, p]) => (
                <details name="faq" key={q}>
                  <summary>{q}</summary>
                  <p>{p}</p>
                </details>
              ))}
          </div>
        </section>
      </>
    );
  if (path === "projects")
    return (
      <>
        {pageIntro(
          projects,
          l("Project portfolio", "معرض المشاريع"),
          l(
            "Browse maintenance work by property type or ask the team about a project you’re planning.",
            "تصفّح أعمال الصيانة حسب نوع العقار أو تواصل مع الفريق لمناقشة مشروعك.",
          ),
        )}
        <section className="shell projectBook sectionSpace">
          <ProjectFilters lang={lang} />
          <div className="portfolioSpace">
            <div>
              <p>
                {l(
                  "We’ll add photographs and descriptions here once the property owners approve them.",
                  "سنضيف الصور والتفاصيل بعد موافقة أصحاب العقارات.",
                )}
              </p>
              <Jump
                label={l("Explore our services", "استكشف خدماتنا")}
                to={base + "services"}
              />
            </div>
            <Skyline />
          </div>
        </section>
        <section className="iv shell contactStrip">
          <h2>{l("Planning maintenance?", "تخطط لأعمال صيانة؟")}</h2>
          <div className="wrap">
            <Action label={proposal} action="business" />
            <Action label={request} action="service" style="link" />
          </div>
        </section>
      </>
    );
  if (path === "industries")
    return (
      <>
        {pageIntro(
          ind,
          l("Properties we serve", "العقارات التي نخدمها"),
          l(
            "Choose your property type for relevant services, access considerations and enquiry options.",
            "اختر نوع عقارك لمعرفة الخدمات المناسبة وترتيبات الدخول وخيارات الطلب.",
          ),
        )}
        <section className="shell sectionSpace">
          <Industries lang={lang} />
        </section>
        {strip}
      </>
    );
  if (path === "about")
    return (
      <>
        <section className="serviceLead shell iv">
          {crumbs(about)}
          <div className="detailGrid">
            <div>
              <Eye>{about}</Eye>
              <h1>{l("Bait Al Afnan", "بيت الأفنان")}</h1>
              <p>
                {l(
                  "We help residents, owners and property managers look after homes, apartment buildings and commercial spaces in the UAE. Our work ranges from a single repair to a maintenance plan for several properties.",
                  "نساعد السكان والملاك ومديري العقارات على العناية بالمنازل والمباني والمساحات التجارية في الإمارات، من إصلاح واحد إلى خطة صيانة لعدة عقارات.",
                )}
              </p>
              <div className="wrap">
                <Jump label={svc} to={base + "services"} style="btn" />
                <Jump label={contact} to={base + "contact"} />
              </div>
            </div>
            <Photo index={4} />
          </div>
        </section>
        <section className="shell companySplit sectionSpace">
          <div>
            <Eye>{l("Our approach", "منهجنا")}</Eye>
            <h2>
              {l("A clear plan for each property.", "خطة واضحة لكل عقار.")}
            </h2>
            <p>
              {l(
                "A leaking fitting in an apartment and a cooling issue in an occupied hotel call for different arrangements. We start by asking what is happening, who uses the space and when access is possible.",
                "يتطلب تسرب المياه في شقة ترتيبات تختلف عن عطل التكييف في فندق مشغول. نسأل عن المشكلة ومن يستخدم المكان وأوقات الدخول المناسبة.",
              )}
            </p>
          </div>
          <div>
            {l(
              [
                [
                  "Our vision",
                  "Homes and workplaces that stay comfortable and functional over time.",
                ],
                [
                  "Our mission",
                  "Help people resolve faults and plan ongoing care around the way their property is used.",
                ],
                [
                  "Our values",
                  "Clear communication, responsibility and attention to detail.",
                ],
              ],
              [
                ["رؤيتنا", "منازل وأماكن عمل مريحة وعملية على المدى الطويل."],
                [
                  "رسالتنا",
                  "مساعدة الناس على معالجة الأعطال والتخطيط للعناية المستمرة وفقاً لاستخدام عقاراتهم.",
                ],
                ["قيمنا", "وضوح التواصل والمسؤولية والاهتمام بالتفاصيل."],
              ],
            ).map(([n, p]) => (
              <div className="principle" key={n}>
                <h3>{n}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </section>
        {strip}
      </>
    );
  const i = sectorKeys.indexOf(path.split("/")[1]),
    [name, summary] = industry[i];
  const asks = [
    [
      "Unit or shared area",
      "Guest rooms and common areas",
      "Operating hours",
      "One site or several",
    ],
    [
      "الوحدة أو المرافق المشتركة",
      "الغرف والمرافق المشتركة",
      "ساعات العمل",
      "موقع واحد أو عدة مواقع",
    ],
  ];
  const descriptions = l(
    [
      "For a repair inside your apartment, describe the room and the affected fixture. For shared systems, let us know who manages building access.",
      "Group issues by room or floor. Include occupancy restrictions and suitable times for each area so the team can discuss a visit with your facilities contact.",
      "Tell us which areas are affected and when the team can access them. A dining room lighting issue and a water supply problem may need different arrangements.",
      "For a single home, start with a service request. For several buildings or recurring work, share the priorities for each property in a commercial proposal.",
    ],
    [
      "لإصلاح داخل الشقة، حدّد الغرفة والتجهيزات المتأثرة. للأنظمة المشتركة، أخبرنا بمن ينسّق الدخول إلى المبنى.",
      "رتّب الأعطال بحسب الغرفة أو الطابق وحدّد قيود الإشغال والأوقات المناسبة لكل منطقة لتنسيق الزيارة مع مسؤول المرافق.",
      "أخبرنا بالمناطق المتأثرة ومواعيد الدخول المناسبة. قد تختلف ترتيبات إصلاح إنارة صالة الطعام عن إصلاح مشكلة في إمدادات المياه.",
      "لمنزل واحد، ابدأ بطلب خدمة. ولعدة مبانٍ أو لأعمال متكررة، أضف أولويات كل عقار في طلب عرض تجاري.",
    ],
  );
  const els = l(
    [
      [
        "Cooling in an apartment",
        "Lighting in shared areas",
        "Leaking fixtures",
        "Building repairs",
      ],
      [
        "Guest room cooling",
        "Room and corridor lighting",
        "Bathroom fittings",
        "Property inspections",
      ],
      [
        "Dining area cooling",
        "Electrical faults",
        "Drainage issues",
        "Planned maintenance",
      ],
      [
        "Cooling systems",
        "Electrical inspections",
        "Water supply",
        "Property repairs",
      ],
    ],
    [
      ["تبريد الشقة", "إنارة المرافق المشتركة", "تسرّب المياه", "إصلاح المباني"],
      [
        "تكييف الغرف",
        "إنارة الغرف والممرات",
        "تجهيزات الحمامات",
        "فحوصات العقار",
      ],
      [
        "تبريد صالة الطعام",
        "أعطال كهربائية",
        "مشاكل التصريف",
        "الصيانة المخططة",
      ],
      ["أنظمة التبريد", "الفحص الكهربائي", "إمدادات المياه", "إصلاح العقارات"],
    ],
  );
  const options = [
    [1, 1, 0, 0],
    [0, 1, 2, 1],
    [1, 0, 1, 2],
    [0, 2, 2, 0],
  ][i];
  return (
    <>
      <section className="serviceLead shell iv">
        {crumbs(name, true)}
        <div className="detailGrid">
          <div>
            <Eye>{ind}</Eye>
            <h1>{name}</h1>
            <p>{summary}</p>
            <div className="wrap">
              <Action label={proposal} action="business" />
              <Action label={request} action="service" style="link" />
            </div>
          </div>
          <Photo index={5 + i} />
        </div>
      </section>
      <section className="shell companySplit sectionSpace">
        <div>
          <Eye>{l("Planning a visit", "التخطيط للزيارة")}</Eye>
          <h2>{asks[+ar][i]}</h2>
          <p>{descriptions[i]}</p>
          <Jump
            label={l("Explore annual care", "استكشف الصيانة السنوية")}
            to={base + servicePath(4)}
          />
        </div>
        <div>
          <Eye>{svc}</Eye>
          {els[i].map((s, k) => (
            <Jump
              key={s}
              label={s}
              to={base + servicePath(k, options[k])}
              style="taskLink"
            />
          ))}
        </div>
      </section>
      <section className="shell iv moreTasks">
        <h2>{l("Other property types", "أنواع العقارات الأخرى")}</h2>
        {industry.map(
          ([n], k) =>
            i !== k && (
              <Jump
                key={n}
                label={n}
                to={base + "industries/" + sectorKeys[k]}
                style="taskLink"
              />
            ),
        )}
      </section>
    </>
  );
}
