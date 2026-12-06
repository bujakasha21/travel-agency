import { getLocale, getTranslations } from "next-intl/server";
import { Bus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getLines } from "@/lib/data";
import { NotFoundSearch } from "@/components/not-found/not-found-search";
import type { Locale } from "@/i18n/routing";

export default async function NotFound() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("notFound");
  const tn = await getTranslations("nav");
  const lines = await getLines(locale);
  const popular = [
    { href: "/linije/sarajevo-frankfurt", label: "Sarajevo – Frankfurt" },
    { href: "/putovanja?vrsta=advent", label: "Advent" },
    { href: "/linije", label: tn("lines") },
    { href: "/ekskurzije", label: tn("school") },
    { href: "/kontakt", label: tn("contact") },
  ];
  return (
    <section className="container-page py-16 text-center sm:py-24">
      <Bus className="mx-auto size-14 text-biss-600" aria-hidden="true" />
      <p className="mt-4 font-heading text-sm font-bold tracking-widest text-muted-foreground">404</p>
      <h1 className="mx-auto mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">{t("title")}</h1>
      <p className="mx-auto mt-3 max-w-xl text-lg text-muted-foreground">{t("text")}</p>
      <NotFoundSearch lineCities={[...new Set(lines.flatMap((l) => [l.to, ...l.stops.map((s) => s.name)]))]} />
      <h2 className="mt-10 text-sm font-semibold text-navy-900">{t("popular")}</h2>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">
        {popular.map((p) => (
          <li key={p.href}>
            <Link href={p.href} className="inline-flex min-h-11 items-center rounded-full bg-white px-4 font-medium text-navy-900 ring-1 ring-border hover:ring-navy-700">
              {p.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
