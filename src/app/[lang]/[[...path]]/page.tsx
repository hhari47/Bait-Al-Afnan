import { notFound } from "next/navigation";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Home } from "@/components/home";
import { Services } from "@/components/services";
import { CompanyPage } from "@/components/company";
import { Account } from "@/components/account";
import { Interactions } from "@/components/interactions";
import { pages } from "@/lib/routes";

export const dynamicParams = false;
export function generateStaticParams() {
  return ["en", "ar"].flatMap((lang) =>
    pages.map((path) => ({ lang, path: path ? path.split("/") : [] })),
  );
}
export default async function Page({
  params,
}: {
  params: Promise<{ lang: string; path?: string[] }>;
}) {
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
