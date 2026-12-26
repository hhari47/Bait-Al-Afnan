import { copy, type Lang } from "@/lib/content";
import { servicePath } from "@/lib/routes";
import { Eye, Photo, Jump, Action, Lines, Industries } from "./ui";
import { Icon } from "./icons";

export function Home({ lang }: { lang: Lang }) {
  const { l, services, request, amc, steps, strengths, summaries, faq } =
    copy(lang);
  const base = "/" + lang + "/";
  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/media/hero-small.webp"
        media="(max-width: 650px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/media/hero.webp"
        media="(width > 650px)"
        fetchPriority="high"
      />
      <section className="hero shell">
        <div>
          <Eye>
            {l("Property maintenance in the UAE", "صيانة العقارات في الإمارات")}
          </Eye>
          <h1>
            <Lines
              text={l(
                "Reliable Care for<br>the Properties<br>That Matter",
                "عناية موثوقة<br>بالعقارات التي<br>تهمّك",
              )}
            />
            <span>.</span>
          </h1>
          <p>
            {l(
              "AC, electrical, plumbing and general maintenance for homes and businesses across the UAE.",
              "صيانة التكييف والكهرباء والسباكة والعقارات للمنازل والشركات في الإمارات.",
            )}
          </p>
          <div className="wrap">
            <Action label={request} action="service" />
            <Jump
              label={l("Explore services", "استكشف خدماتنا")}
              to={base + "services"}
              style="btn ghost"
            />
          </div>
        </div>
        <div className="row herofoot">
          <a
            className="scroll"
            href="#help"
            aria-label={l("Scroll to services", "انتقل إلى الخدمات")}
          >
            <i>
              <Icon name="down" />
            </i>
            {l("Scroll", "اكتشف")}
          </a>
          <span className="rule" />
          <Jump label={amc} to={base + servicePath(4)} arrow="up" />
        </div>
      </section>
      <section
        className="shell care"
        id="help"
        aria-labelledby="careTitle"
        tabIndex={-1}
      >
        <div className="careIntro">
          <h2 id="careTitle">
            {l("How can we help you today?", "كيف يمكننا مساعدتك اليوم؟")}
          </h2>
          <Jump
            label={l("View all services", "عرض جميع الخدمات")}
            to={base + "services"}
            arrow="up"
          />
        </div>
        <div className="careGrid">
          {services.map(([name], i) => (
            <a className="careCard" key={name} href={base + servicePath(i)}>
              <Photo index={i} />
              <div className="careBody">
                <h3 className="careName">
                  {name}
                  <Icon name="up" />
                </h3>
                <p className="careDesc">{summaries[i]}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
      <section className="iv split shell pad" id="company">
        <div className="aboutphoto">
          <Photo index={4} />
        </div>
        <div>
          <h2>
            <Lines text={l("About Bait Al Afnan", "عن بيت الأفنان")} />
          </h2>
          <p>
            {l(
              "Bait Al Afnan Technical Services LLC helps residents, property owners and managers look after homes and commercial buildings across the UAE.",
              "تساعد بيت الأفنان للخدمات الفنية ذ.م.م السكان وأصحاب العقارات ومديريها في العناية بالمنازل والمباني التجارية في الإمارات.",
            )}
          </p>
          <p>
            {l(
              "We work with you to address today’s fault and plan the inspections and maintenance your property needs over time.",
              "نعمل معك لمعالجة الأعطال الحالية والتخطيط لأعمال الفحص والصيانة التي يحتاجها عقارك.",
            )}
          </p>
          <Jump
            label={l("About us", "عن الشركة")}
            to={base + "about"}
            arrow="up"
          />
        </div>
      </section>
      <section className="shell pad" id="propertyTypes">
        <div className="sectionTitle row propertyHeading">
          <h2>
            {l(
              "One partner, different property needs",
              "شريك واحد لاحتياجات عقارية متنوعة",
            )}
          </h2>
          <Jump
            label={l("View all industries", "عرض جميع القطاعات")}
            to={base + "industries"}
            arrow="up"
          />
        </div>
        <Industries lang={lang} />
      </section>
      <section className="iv shell pad">
        <div className="sectionTitle">
          <h2>{l("What matters on every visit", "ما يهمّنا في كل زيارة")}</h2>
        </div>
        <div className="strengths">
          {strengths.map(([n, p], i) => (
            <div key={n}>
              <Icon name={(["shield", "tool", "cal", "chat"] as const)[i]} />
              <h3>{n}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="shell pad" id="process">
        <div className="sectionTitle">
          <h2>{l("From request to follow-up", "من الطلب إلى المتابعة")}</h2>
        </div>
        <div className="steps">
          {steps.map(([n, p], i) => (
            <div key={n} className="step">
              <b>0{i + 1}</b>
              <h3>{n}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="ink shell pad amc" id="amc">
        <h2>{amc}</h2>
        <p>
          {l(
            "Plan inspections and preventive maintenance around your property. Discuss which systems to cover, how often to visit and how to coordinate access.",
            "خطط للفحوصات والصيانة الوقائية لعقارك. ناقش الأنظمة المشمولة ومواعيد الزيارات وترتيبات الدخول.",
          )}
        </p>
        <div className="wrap">
          <Action
            label={l("Enquire about AMC", "استفسر عن العقد")}
            action="amc"
          />
          <Jump
            label={l("Explore annual care", "استكشف الصيانة السنوية")}
            to={base + servicePath(4)}
            arrow="up"
          />
        </div>
      </section>
      <section className="split faq pad shell" id="questions">
        <div>
          <h2>{l("Common questions", "أسئلة متكررة.")}</h2>
          <Jump label={l("All questions", "جميع الأسئلة")} to={base + "faq"} />
        </div>
        <div>
          {faq.map(([q, a]) => (
            <details name="faq" key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
