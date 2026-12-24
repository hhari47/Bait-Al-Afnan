"use client";
import { useEffect, useRef, useState } from "react";
import { copy, sectorKeys } from "@/lib/content";
import { servicePath, type PageProps } from "@/lib/routes";
import { Logo, Eye, WhatsApp, Photo, Action, Jump } from "./ui";
import { Icon } from "./icons";

export function Navigation({ lang, path }: PageProps) {
  const {
    l,
    ar,
    ind,
    svc,
    industry,
    services,
    amc,
    about,
    projects,
    contact,
    proposal,
  } = copy(lang);
  const [active, setActive] = useState(-1),
    [stuck, setStuck] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const base = "/" + lang + "/",
    home = "/" + lang + "#top";
  const links = [
    [about, "about"],
    [projects, "projects"],
    [contact, "contact"],
  ];
  const groups = [svc, ind];
  const account =
    path === "customer"
      ? l("My Account", "حسابي")
      : l("Login / My Account", "تسجيل الدخول / حسابي");
  const homeLink = (
    <a href={home} aria-current={!path ? "page" : undefined}>
      {l("Home", "الرئيسية")}
    </a>
  );
  const accountLink = (
    <a
      className="accountLink"
      href={base + "customer"}
      title={account}
      aria-label={account}
      aria-current={path === "customer" ? "page" : undefined}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="7.5" r="4.25" />
        <path d="M4 21v-1.5a8 6 0 0 1 16 0V21" />
      </svg>
      <span>{account}</span>
    </a>
  );
  const navLinks = links.map(([label, to]) => (
    <a
      key={to}
      href={base + to}
      aria-current={path === to ? "page" : undefined}
    >
      {label}
    </a>
  ));
  function open(i: number) {
    clearTimeout(timeout.current);
    setActive(i);
  }
  useEffect(() => {
    const update = () => setStuck(scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    function outside(e: Event) {
      if (!(e.target as Element)?.closest(".serviceDrop")) open(-1);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      clearTimeout(timeout.current);
      window.removeEventListener("scroll", update);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);
  return (
    <>
      <div id="top" className="bar">
        {l(
          "PROPERTY MAINTENANCE & TECHNICAL SERVICES · UAE",
          "صيانة العقارات والخدمات الفنية · الإمارات العربية المتحدة",
        )}
      </div>
      <header className={stuck ? "stuck" : ""}>
        <div className="nav shell">
          <Logo lang={lang} />
          <nav
            className="menu"
            aria-label={l("Main navigation", "القائمة الرئيسية")}
          >
            {homeLink}
            {groups.map((label, i) => (
              <div
                key={label}
                className="drop serviceDrop"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") open(i);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse")
                    timeout.current = setTimeout(() => open(-1), 140);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    open(-1);
                    e.currentTarget.querySelector("button")?.focus();
                  }
                }}
              >
                <button
                  aria-expanded={active === i}
                  aria-controls={"drop" + i}
                  className={
                    path.startsWith(i ? "industries" : "services")
                      ? "active"
                      : ""
                  }
                  onClick={(e) => {
                    if (
                      e.detail &&
                      active === i &&
                      matchMedia("(hover: hover)").matches
                    ) {
                      window.location.assign(
                        base + (i ? "industries" : "services"),
                      );
                    } else open(active === i ? -1 : i);
                  }}
                >
                  {label}
                  <Icon name="chev" />
                </button>
                <div
                  id={"drop" + i}
                  className="serviceMega"
                  hidden={active !== i}
                >
                  {i === 0
                    ? services.map(([name, , ...tasks], k) => (
                        <div className="megaGroup" key={name}>
                          <a
                            className="groupTitle"
                            href={base + servicePath(k)}
                          >
                            {name}
                          </a>
                          {tasks.map((task, j) => (
                            <a
                              key={task}
                              href={base + servicePath(k, j)}
                              className="serviceItem"
                            >
                              {task}
                            </a>
                          ))}
                        </div>
                      ))
                    : industry.map(([name], k) => (
                        <a
                          className="sectorChoice"
                          key={name}
                          href={base + "industries/" + sectorKeys[k]}
                        >
                          <Photo index={5 + k} />
                          <span>
                            {name}
                            <Icon name="up" />
                          </span>
                        </a>
                      ))}
                  <div className="megaFoot row">
                    <Jump
                      label={
                        i
                          ? l("View all industries", "عرض جميع القطاعات")
                          : l("View all services", "عرض جميع الخدمات")
                      }
                      to={base + (i ? "industries" : "services")}
                    />
                    {i ? (
                      <Action
                        label={proposal}
                        action="business"
                        style="link"
                        arrow="up"
                      />
                    ) : (
                      <Jump label={amc} to={base + servicePath(4)} arrow="up" />
                    )}
                  </div>
                </div>
              </div>
            ))}
            {navLinks}
          </nav>
          <div className="wrap">
            <WhatsApp lang={lang} header />
            {accountLink}
            <a
              className="langs"
              href={"/" + (ar ? "en" : "ar") + (path ? "/" + path : "")}
            >
              <Icon name="globe" />
              {l("العربية", "English")}
            </a>
            <button
              className="hamb"
              aria-label={l("Menu", "القائمة")}
              onClick={() => drawer.current?.showModal()}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      <dialog
        ref={drawer}
        className="drawer"
        aria-label={l("Menu", "القائمة")}
        onClick={(e) => {
          if (
            e.target === drawer.current ||
            (e.target as Element).closest("a,button")
          )
            drawer.current?.close();
        }}
      >
        <div className="pop">
          <div className="row">
            <Eye>{l("Menu", "القائمة")}</Eye>
            <button className="circle" aria-label={l("Close", "إغلاق")}>
              <Icon name="close" />
            </button>
          </div>
          {homeLink}
          {accountLink}
          {groups.map((label, i) => (
            <details key={label}>
              <summary>{label}</summary>
              <a href={base + (i ? "industries" : "services")}>
                {l("View all", "عرض الكل")} · {label}
              </a>
              {(i ? industry : services).map(([name], k) => (
                <a
                  key={name}
                  href={
                    base + (i ? "industries/" + sectorKeys[k] : servicePath(k))
                  }
                >
                  {name}
                </a>
              ))}
              {!i && <a href={base + servicePath(4)}>{amc}</a>}
            </details>
          ))}
          {navLinks}
          <a href={base + "faq"}>{l("FAQ", "الأسئلة الشائعة")}</a>
          <WhatsApp lang={lang} />
        </div>
      </dialog>
    </>
  );
}
