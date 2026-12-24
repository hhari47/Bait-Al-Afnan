"use client";
import { useRef, useState, type ReactNode } from "react";
import { copy, type Lang } from "@/lib/content";
import { servicePath } from "@/lib/routes";
import { Icon } from "./icons";
import { trades } from "./ui";

// Keep common problem descriptions alongside the task routes. Both languages
// can be searched regardless of the page language.
const terms: Record<string, string> = {
  "servicing-repairs":
    "air conditioner aircon air conditioning noisy noise servicing repair مكيف تكييف صيانة صوت تصليح",
  "cooling-faults":
    "air conditioner not cooling weak airflow hot warm air aircon ac not working مكيف حار لا يبرد تبريد ضعيف هواء",
  "installation-inspections":
    "air conditioner aircon new ac install مكيف جديد تركيب",
  "faults-repairs":
    "electricity power outage tripping breaker socket short circuit كهرباء انقطاع عطل قاطع",
  lighting: "lights bulbs lamp switch flickering اضاءة انارة مصباح لمبة",
  installations: "wiring new electrical fittings تركيب تمديدات كهرباء",
  leaks:
    "leaking dripping pipe tap water leak plumber تسرب تسريب ماء مياه حنفية صنبور سباك",
  "pipes-drainage":
    "blocked clogged drain sink pipe plumber blockage انسداد مجاري صرف بالوعة سباك",
  "water-supply":
    "water pressure plumbing sanitary fixture plumber ضغط الماء صحي سباك",
  "building-repairs":
    "building repair commercial home residential ترميم مبنى تصليح منزل",
  inspections: "property check inspection فحص معاينة",
  "preventive-care":
    "routine upkeep preventative support maintenance وقاية دورية",
  "annual-maintenance":
    "amc yearly maintenance plan renewal عقد صيانة سنوي عقود سنوية",
};
function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\p{M}ـ]/gu, "")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
function entries(lang: Lang) {
  const current = copy(lang),
    other = copy(lang === "en" ? "ar" : "en");
  const tasks = current.services.flatMap(([category, , ...items], i) =>
    items.map((label, j) => {
      const path = servicePath(i, j);
      const task = path.split("/").pop()!;
      return {
        category,
        label,
        icon: trades[i],
        path,
        match: normalize(
          [
            category,
            label,
            other.services[i][0],
            other.services[i][j + 2],
            terms[task],
          ].join(" "),
        ),
      };
    }),
  );
  return [
    ...tasks,
    {
      category: current.svc,
      label: current.amc,
      icon: "cal" as const,
      path: servicePath(4),
      match: normalize(
        [current.amc, other.amc, terms["annual-maintenance"]].join(" "),
      ),
    },
  ];
}
export function ServiceFinder({
  lang,
  children,
}: {
  lang: Lang;
  children: ReactNode;
}) {
  const { l } = copy(lang);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const search = normalize(query);
  const matches = search
    ? entries(lang).filter(({ match }) =>
        search
          .split(" ")
          .every((token) =>
            match
              .split(" ")
              .some(
                (word) =>
                  word.startsWith(token) ||
                  (/[\u0600-\u06FF]/.test(token) && word.includes(token)),
              ),
          ),
      )
    : [];
  function clear() {
    setQuery("");
    input.current?.focus();
  }
  return (
    <>
      <div className="shell serviceFinder">
        <div className="finderInput" role="search">
          <Icon name="search" />
          <input
            ref={input}
            type="search"
            aria-label={l("Search services", "ابحث عن خدمة")}
            aria-controls="service-list"
            enterKeyHint="search"
            dir="auto"
            value={query}
            placeholder={l(
              "Search services or describe an issue",
              "ابحث عن خدمة أو اكتب المشكلة",
            )}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") clear();
              if (e.key === "Enter" && search) {
                e.preventDefault();
                document.querySelector<HTMLElement>(".matchList a")?.focus();
              }
            }}
          />
          {query && (
            <button aria-label={l("Clear search", "مسح البحث")} onClick={clear}>
              <Icon name="close" />
            </button>
          )}
        </div>
        <div role="status" className="sr-only">
          {search &&
            l("Matching services", "الخدمات المطابقة") + " " + matches.length}
        </div>
      </div>
      <div id="service-list">
        {search ? (
          <section
            className="matchList shell"
            aria-label={l("Results", "النتائج")}
          >
            {matches.map(({ category, label, icon, path }) => (
              <a key={path} href={"/" + lang + "/" + path}>
                <i>
                  <Icon name={icon} />
                </i>
                <span>
                  <small>{category}</small>
                  {label}
                </span>
                <Icon />
              </a>
            ))}
            {!matches.length && (
              <div className="noMatches">
                <h2>{l("No matching services", "لا توجد خدمات مطابقة")}</h2>
                <p>
                  {l(
                    "Try a shorter phrase like “leak” or “AC”.",
                    "جرّب كلمة قصيرة مثل «تسرب» أو «مكيف».",
                  )}
                </p>
                <button className="link" onClick={clear}>
                  {l("Show all services", "عرض جميع الخدمات")}
                  <Icon />
                </button>
              </div>
            )}
          </section>
        ) : (
          children
        )}
      </div>
    </>
  );
}
