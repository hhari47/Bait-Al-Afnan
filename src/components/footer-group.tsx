"use client";
import { useId, useState, type ReactNode } from "react";
import { Icon } from "./icons";

export function FooterGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <nav aria-label={title}>
      <h3>{title}</h3>
      <button
        className="footerToggle"
        aria-controls={id}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {title}
        <Icon name="chev" />
      </button>
      <div id={id} className="footerLinks">
        {children}
      </div>
    </nav>
  );
}
