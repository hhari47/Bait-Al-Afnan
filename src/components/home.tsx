import { copy, type Lang } from "@/lib/content";
import { servicePath } from "@/lib/routes";
import {
  Eye,
  Photo,
  Jump,
  Action,
  Lines,
  Title,
  Industries,
  trades,
} from "./ui";
import { Icon } from "./icons";

export function Home({ lang }: { lang: Lang }) {
  const {
    l,
    services,
    request,
    proposal,
    amc,
    ind,
    contact,
    steps,
    strengths,
    summaries,
    faq,
  } = copy(lang);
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
            {l(
              "Bait Al Afnan  ·  United Arab Emirates",
              "بيت الأفنان · الإمارات العربية المتحدة",
            )}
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
              "Professional AC, electrical, plumbing and property maintenance solutions for residential and commercial properties across the UAE.",
              "حلول احترافية للتكييف والكهرباء والسباكة وصيانة العقارات السكنية والتجارية في دولة الإمارات.",
            )}
          </p>
          <div className="wrap">
            <Action label={request} action="service" />
            <Jump
              label={l("Explore our services", "استكشف خدماتنا")}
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
        </div>
        <div className="careGrid">
          {services.map(([name], i) => (
            <a className="careCard" key={name} href={base + servicePath(i)}>
              <Photo index={i} />
              <div className="careBody">
                <span className="tradeIcon">
                  <Icon name={trades[i]} />
                </span>
                <span className="careName">{name}</span>
                <span className="careDesc">{summaries[i]}</span>
                <span className="tag">
                  {l("Explore service", "استكشف الخدمة")}
                  <Icon />
                </span>
              </div>
            </a>
          ))}
        </div>
        <div className="allServices">
          <Jump
            label={l("View all services", "عرض جميع الخدمات")}
            to={base + "services"}
            style="btn dark"
          />
        </div>
      </section>
      <section className="iv split shell pad" id="company">
        <div className="aboutphoto">
          <Photo index={4} />
        </div>
        <div>
          <Eye>{l("About Bait Al Afnan", "عن بيت الأفنان")}</Eye>
          <h2>
            <Lines
              text={l("Care beyond<br>the repair.", "عناية تتجاوز<br>الإصلاح.")}
            />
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
        <Title
          label={ind}
          title={l(
            "One Partner.<br>Different Property Needs.",
            "شريك واحد.<br>واحتياجات عقارية متنوعة.",
          )}
        />
        <Industries lang={lang} />
        <div className="allServices">
          <Jump
            label={l("View all industries", "عرض جميع القطاعات")}
            to={base + "industries"}
          />
        </div>
      </section>
      <section className="iv shell pad">
        <Title
          label={l("Why choose us", "لماذا نحن")}
          title={l("What matters on every visit.", "ما يهمّنا في كل زيارة.")}
        />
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
        <Title
          label={l("Our process", "طريقة العمل")}
          title={l("From request to follow-up.", "من الطلب إلى المتابعة.")}
        />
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
        <Eye>{amc}</Eye>
        <h2>
          <Lines
            text={l(
              "Long-Term Care.<br>Planned with Precision.",
              "رعاية طويلة الأمد.<br>بتخطيط دقيق.",
            )}
          />
        </h2>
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
          <Eye>{l("FAQ", "الأسئلة الشائعة")}</Eye>
          <h2>{l("Common questions.", "أسئلة متكررة.")}</h2>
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
      <section className="iv shell pad final">
        <h2>{l("Let’s Take Care of Your Property.", "لنهتمّ بعقارك معاً.")}</h2>
        <div className="wrap">
          <Action label={request} action="service" />
          <Action label={proposal} action="business" style="btn dark" />
          <Jump label={contact} to={base + "contact"} arrow="up" />
        </div>
      </section>
    </>
  );
}
