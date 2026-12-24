import { copy, contactEmail, type Lang } from "@/lib/content";
import { servicePath } from "@/lib/routes";
import { Eye, Logo, WhatsApp, Action, Jump } from "./ui";
import { Icon, Skyline } from "./icons";
export function Footer({ lang }: { lang: Lang }) {
  const {
      l,
      about,
      ind,
      projects,
      contact,
      svc,
      services,
      amc,
      request,
      proposal,
    } = copy(lang),
    base = "/" + lang + "/";
  return (
    <footer className="foot ink shell">
      <div className="footerHead">
        <div>
          <Eye>{l("Get in touch", "تواصل معنا")}</Eye>
          <a className="mailDisplay" href={"mailto:" + contactEmail}>
            <bdi>{contactEmail}</bdi>
            <Icon name="up" />
          </a>
        </div>
        <div className="footerActions">
          <WhatsApp lang={lang} />
          <Jump
            to={base + "contact"}
            label={l("Contact us", "تواصل معنا")}
            arrow="up"
          />
        </div>
      </div>
      <div className="footerBody">
        <div className="signature">
          <Logo lang={lang} />
          <p>
            {l(
              "Property maintenance and technical services in the United Arab Emirates.",
              "صيانة العقارات والخدمات الفنية في دولة الإمارات العربية المتحدة.",
            )}
          </p>
          <Skyline />
        </div>
        <nav aria-label={l("Company", "الشركة")}>
          <h3>{l("Company", "الشركة")}</h3>
          <a href={base + "about"}>{about}</a>
          <a href={base + "industries"}>{ind}</a>
          <a href={base + "projects"}>{projects}</a>
          <a href={base + "contact"}>{contact}</a>
        </nav>
        <nav aria-label={svc}>
          <h3>{svc}</h3>
          {services.map(([n], i) => (
            <a key={n} href={base + servicePath(i)}>
              {n}
            </a>
          ))}
          <a href={base + servicePath(4)}>{amc}</a>
        </nav>
        <nav aria-label={l("Help", "المساعدة")}>
          <h3>{l("How can we help?", "كيف نساعدك؟")}</h3>
          <Action label={request} action="service" style="" arrow="" />
          <Action label={proposal} action="business" style="" arrow="" />
          <Action
            label={l("Enquire about AMC", "استفسر عن الصيانة السنوية")}
            action="amc"
            style=""
            arrow=""
          />
          <a href={base + "faq"}>
            {l("Frequently asked questions", "الأسئلة الشائعة")}
          </a>
        </nav>
      </div>
      <div className="footbase">
        <span lang="en" dir="ltr">
          © {new Date().getFullYear()} Bait Al Afnan Technical Services LLC
        </span>
        <small>
          {l(
            "Design preview · Illustrative photography",
            "معاينة التصميم · صور توضيحية",
          )}
        </small>
        <button data-action="up">
          {l("Back to top", "العودة للأعلى")}
          <Icon name="down" />
        </button>
      </div>
    </footer>
  );
}
