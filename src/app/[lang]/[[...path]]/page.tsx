import { notFound } from "next/navigation";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Home } from "@/components/home";
import { Services } from "@/components/services";
import { CompanyPage } from "@/components/company";
import { Account } from "@/components/customer";
import { Interactions } from "@/components/interactions";
import { pages } from "@/lib/routes";
import {
  type Lang,
  copy,
  taskSlugs,
  tradeSlugs,
  sectorKeys,
} from "@/lib/content";
import { catalogueData } from "@/lib/details";
import type { Metadata } from "next";

type Route = { params: Promise<{ lang: Lang; path?: string[] }> };
export async function generateMetadata({ params }: Route): Promise<Metadata> {
  const { lang, path = [] } = await params;
  const { services, industry, about, projects, contact, ind, svc, l, amc } =
    copy(lang);
  const [section, slug, task] = path;
  const titles: Record<string, string> = {
    about,
    projects,
    contact,
    industries: ind,
    services: svc,
    customer: l("My services", "خدماتي"),
    faq: l("Frequently asked questions", "الأسئلة الشائعة"),
  };
  let title =
    titles[section] ??
    l("Property Maintenance in the UAE", "صيانة العقارات في الإمارات");
  let description = l(
    "Request AC, plumbing, electrical and property maintenance services for homes and businesses in the UAE.",
    "اطلب خدمات التكييف والسباكة والكهرباء وصيانة العقارات للمنازل والشركات في الإمارات.",
  );
  if (section === "services" && slug) {
    const i = tradeSlugs.indexOf(slug);
    const j = taskSlugs[i]?.indexOf(task) ?? -1;
    if (i === 4) {
      title = amc;
      description = catalogueData(lang)[i][0][0];
    } else if (i >= 0) {
      title = services[i][j < 0 ? 0 : j + 2];
      description = j < 0 ? services[i][1] : catalogueData(lang)[i][j][0];
    }
  }
  if (section === "industries" && sectorKeys.includes(slug)) {
    const [name, summary] = industry[sectorKeys.indexOf(slug)];
    title = name;
    description = summary;
  }
  return {
    title: title + " | " + l("Bait Al Afnan", "بيت الأفنان"),
    description,
  };
}

export const dynamicParams = false;
export function generateStaticParams() {
  return ["en", "ar"].flatMap((lang) =>
    pages.map((path) => ({ lang, path: path ? path.split("/") : [] })),
  );
}
export default async function Page({ params }: Route) {
  const { lang, path: parts } = await params;
  const path = parts?.join("/") ?? "";
  if ((lang !== "en" && lang !== "ar") || !pages.includes(path)) notFound();
  return (
    <div className={path ? "inside" : ""}>
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:bg-ivory focus:p-4"
        href="#main"
      >
        {lang === "en" ? "Skip to content" : "انتقل إلى المحتوى"}
      </a>
      <Navigation lang={lang} path={path} />
      <main id="main">
        {!path ? (
          <Home lang={lang} />
        ) : path === "customer" ? (
          <Account lang={lang} />
        ) : path.startsWith("services") ? (
          <Services lang={lang} path={path} />
        ) : (
          <CompanyPage lang={lang} path={path} />
        )}
      </main>
      <Footer lang={lang} />
      <Interactions lang={lang} path={path} />
    </div>
  );
}
