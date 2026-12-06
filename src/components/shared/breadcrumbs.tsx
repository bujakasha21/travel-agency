import { getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "./json-ld";
import { site } from "@/lib/site";

export type Crumb = { label: string; href?: string };

/** Putanja + BreadcrumbList JSON-LD. Prva stavka (Početna) se dodaje automatski. */
export async function Breadcrumbs({ items, locale }: { items: Crumb[]; locale: string }) {
  const t = await getTranslations("common");
  const all: Crumb[] = [{ label: t("home"), href: "/" }, ...items];
  const prefix = locale === "bs" ? "" : `/${locale}`;
  return (
    <>
      <nav aria-label={t("breadcrumb")} className="text-sm">
        <ol className="flex flex-wrap items-center gap-1 text-muted-foreground">
          {all.map((c, i) => (
            <li key={i} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />}
              {c.href && i < all.length - 1 ? (
                <Link href={c.href} className="rounded px-0.5 hover:text-navy-900 hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="font-medium text-navy-800">
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.label,
            item: c.href ? `${site.url}${prefix}${c.href === "/" ? "" : c.href}` || site.url : undefined,
          })),
        }}
      />
    </>
  );
}
