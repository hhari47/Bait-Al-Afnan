import type { CSSProperties, ReactNode } from "react";
import { Icon, WhatsAppIcon } from "./icons";
import { copy, sectorKeys, type Lang } from "@/lib/content";
export const trades = ["snow", "bolt", "water", "tool"] as const;
export function Photo({ index }: { index: number }) {
  return (
    <div
      className="photo"
      aria-hidden="true"
      style={
        {
          "--pos": (index % 3) * 50 + "% " + Math.floor(index / 3) * 50 + "%",
        } as CSSProperties
      }
    />
  );
}
export function Logo({ lang }: { lang: Lang }) {
  return (
    <a
      href={"/" + lang + "#top"}
      className="logo"
      aria-label={lang === "en" ? "Bait Al Afnan home" : "بيت الأفنان الرئيسية"}
    >
      <span lang="en">BAIT AL AFNAN</span>
      <small lang="en">Technical Services LLC</small>
    </a>
  );
}
export function WhatsApp({
  lang,
  header = false,
}: {
  lang: Lang;
  header?: boolean;
}) {
  const label = lang === "en" ? "Chat on WhatsApp" : "تواصل عبر واتساب";
  return (
    <button
      type="button"
      data-action="whatsapp"
      className={header ? "navChat" : "waButton"}
      aria-label={label}
    >
      <WhatsAppIcon />
      <span>{label}</span>
    </button>
  );
}
export function Eye({ children }: { children: ReactNode }) {
  return <div className="eyebrow">{children}</div>;
}
export function Lines({ text }: { text: string }) {
  return text.split("<br>").map((s, i) => (
    <span key={s} style={{ color: "inherit" }}>
      {i > 0 && <br />}
      {s}
    </span>
  ));
}
export function Title({ label, title }: { label: string; title: string }) {
  return (
    <div className="row sectionTitle">
      <div>
        <Eye>{label}</Eye>
        <h2>
          <Lines text={title} />
        </h2>
      </div>
    </div>
  );
}
export function Action({
  label,
  action,
  style = "btn",
  arrow = "go",
}: {
  label: string;
  action: string;
  style?: string;
  arrow?: "go" | "up" | "";
}) {
  return (
    <button type="button" className={style} data-action={action}>
      {label}
      {arrow && <Icon name={arrow} />}
    </button>
  );
}
export function Jump({
  label,
  to,
  style = "link",
  arrow = "go",
}: {
  label: string;
  to: string;
  style?: string;
  arrow?: "go" | "up" | "";
}) {
  return (
    <a className={style} href={to}>
      {label}
      {arrow && <Icon name={arrow} />}
    </a>
  );
}
export function Industries({ lang }: { lang: Lang }) {
  const { industry } = copy(lang);
  return (
    <div className="industries">
      {industry.map(([name], i) => (
        <a
          key={name}
          className="industry"
          href={"/" + lang + "/industries/" + sectorKeys[i]}
        >
          <Photo index={5 + i} />
          <div className="row">
            <h3>{name}</h3>
            <span className="circle">
              <Icon name="up" />
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
