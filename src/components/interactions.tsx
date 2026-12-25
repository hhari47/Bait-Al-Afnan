"use client";
import { useEffect, useRef, useState } from "react";
import {
  copy,
  contactEmail,
  tradeSlugs,
  sectorKeys,
  taskSlugs,
} from "@/lib/content";
import type { PageProps } from "@/lib/routes";
import { Eye } from "./ui";
import { Icon } from "./icons";
import { RequestForm } from "./request-form";

export function Interactions({ lang, path }: PageProps) {
  const { l, request, proposal, amc, services } = copy(lang);
  const [action, setAction] = useState(""),
    [message, setMessage] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const [, slug, task] = path.split("/");
  const trade = tradeSlugs.indexOf(slug),
    property = sectorKeys.indexOf(slug),
    job = taskSlugs[trade]?.indexOf(task) ?? -1;
  const item =
    trade === 4
      ? amc
      : (services[trade]?.[0] ?? l("property maintenance", "صيانة العقارات"));
  useEffect(() => {
    const animate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("seen");
            observer.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    const progress = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add("live");
            progress.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    document.querySelectorAll(".step").forEach((el) => {
      if (animate) progress.observe(el);
      else el.classList.add("live");
    });
    document
      .querySelectorAll(
        ".scopeGrid>a,.tradeBlock,.principle,.careIntro,.careCard,.sectionTitle,.split>div,.industry,.strengths>div,.step,.amc h2,.final h2",
      )
      .forEach((el) => {
        if (animate && el.getBoundingClientRect().top > innerHeight)
          el.classList.add("reveal");
        observer.observe(el);
      });
    const onClick = async (e: MouseEvent) => {
      const target = (e.target as Element).closest<HTMLElement>(
        "[data-action]",
      );
      const kind = target?.dataset.action;
      if (!kind || !target) return;
      if (kind === "up") {
        window.scrollTo(0, 0);
        document
          .querySelector<HTMLElement>("header .logo")
          ?.focus({ preventScroll: true });
        return;
      }
      if (kind === "copy" || kind === "copyDraft") {
        const text =
          kind === "copy"
            ? contactEmail
            : document.querySelector<HTMLTextAreaElement>("#waText")?.value;
        if (!text?.trim()) return;
        try {
          await navigator.clipboard.writeText(text);
          setMessage(lang === "en" ? "Copied" : "تم النسخ");
        } catch {
          setMessage(
            lang === "en" ? "Select the text to copy it." : "حدد النص لنسخه.",
          );
        }
        return;
      }
      setMessage("");
      setAction(kind);
    };
    document.addEventListener("click", onClick);
    return () => {
      observer.disconnect();
      progress.disconnect();
      document.removeEventListener("click", onClick);
    };
  }, [lang]);
  useEffect(() => {
    if (!action || !modal.current) return;
    const dialog = modal.current;
    dialog.showModal();
    dialog
      .querySelector<HTMLElement>("h2[tabindex]")
      ?.focus({ preventScroll: true });
    dialog.scrollTo(0, 0);
    const viewport = window.visualViewport;
    function fitKeyboard() {
      if (viewport)
        dialog.style.setProperty("--view-height", viewport.height + "px");
    }
    fitKeyboard();
    viewport?.addEventListener("resize", fitKeyboard);
    return () => viewport?.removeEventListener("resize", fitKeyboard);
  }, [action]);
  useEffect(() => {
    if (!message || action) return;
    const timer = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(timer);
  }, [message, action]);
  const title =
    action === "business"
      ? proposal
      : action === "amc"
        ? amc
        : action === "whatsapp"
          ? "WhatsApp"
          : action === "details"
            ? l("Sample request", "طلب تجريبي")
            : request;
  return (
    <>
      {!action && message && (
        <button
          className="fixed bottom-4 start-4 z-50 bg-navy p-4 text-ivory"
          onClick={() => setMessage("")}
        >
          <span role="status">{message}</span>
        </button>
      )}
      <dialog
        ref={modal}
        aria-label={title}
        onCancel={(e) => {
          if (modal.current?.querySelector('form[aria-busy="true"]'))
            e.preventDefault();
        }}
        onClose={() => setAction("")}
        onClick={(e) => {
          if (
            e.target === modal.current &&
            !modal.current?.querySelector("form")
          )
            modal.current?.close();
        }}
      >
        <div className="pop">
          <div className="row">
            <Eye>{title}</Eye>
            <button
              type="button"
              className="circle"
              aria-label={l("Close", "إغلاق")}
              onClick={() => {
                if (!modal.current?.querySelector('form[aria-busy="true"]'))
                  modal.current?.close();
              }}
            >
              <Icon name="close" />
            </button>
          </div>
          {action === "whatsapp" ? (
            <>
              <h2>{l("Message our team", "تواصل مع فريقنا")}</h2>
              <p className="notice">
                {l(
                  "WhatsApp is not connected in this preview. You can copy your draft or contact the team by email.",
                  "واتساب غير متصل في هذه المعاينة. يمكنك نسخ المسودة أو التواصل عبر البريد الإلكتروني.",
                )}
              </p>
              <label className="field">
                {l("Your message", "رسالتك")}
                <textarea
                  id="waText"
                  defaultValue={l(
                    "Hello Bait Al Afnan, I’d like to enquire about " +
                      item +
                      ". Could we discuss the next steps?",
                    "مرحباً بيت الأفنان، أود الاستفسار عن " + item + ".",
                  )}
                />
              </label>
              <div className="wrap">
                <button className="btn" data-action="copyDraft">
                  {l("Copy message", "نسخ الرسالة")}
                </button>
                <a className="link" href={"mailto:" + contactEmail}>
                  {l("Email us", "راسلنا بالبريد الإلكتروني")}
                </a>
              </div>
              <p role="status">{message}</p>
            </>
          ) : action === "details" ? (
            <>
              <h2>{services[2][2]}</h2>
              <p>
                {l(
                  "This sample request is awaiting assessment. No visit has been scheduled.",
                  "هذا الطلب التجريبي بانتظار التقييم. لم يتم تحديد موعد.",
                )}
              </p>
            </>
          ) : (
            action && (
              <RequestForm
                lang={lang}
                kind={action}
                trade={trade}
                job={job}
                property={property}
                close={() => modal.current?.close()}
              />
            )
          )}
        </div>
      </dialog>
    </>
  );
}
