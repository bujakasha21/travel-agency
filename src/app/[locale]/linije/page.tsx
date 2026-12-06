import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Plane, Ticket } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { getLines, getPlaces, searchLines } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/shared/page-header";
import { LineCard } from "@/components/lines/line-card";
import { LinesFilter } from "@/components/lines/lines-filter";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/linije">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "lines" });
  return pageMeta(locale, "/linije", t("title"), t("intro"));
}

const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function LinesPage({ params, searchParams }: PageProps<"/[locale]/linije">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = await getTranslations("lines");
  const tn = await getTranslations("nav");

  const type = ["domestic", "international"].includes(str(sp.vrsta)) ? str(sp.vrsta) : "all";
  const from = str(sp.od).slice(0, 60);
  const to = str(sp.do).slice(0, 60);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(str(sp.datum)) ? str(sp.datum) : "";
  const returnDate = /^\d{4}-\d{2}-\d{2}$/.test(str(sp.povratak)) && str(sp.povratak) > date ? str(sp.povratak) : "";
  const passengers = Math.min(9, Math.max(1, Number.parseInt(str(sp.putnika), 10) || 1));
  const searching = Boolean(from || to);

  const [places, all, matches] = await Promise.all([
    getPlaces(),
    getLines(locale, type === "all" ? undefined : (type as "domestic" | "international")),
    searching ? searchLines(from, to, date || undefined, locale) : Promise.resolve([]),
  ]);
  const filteredMatches = matches.filter((m) => type === "all" || m.line.type === type);

  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} crumbs={[{ label: tn("lines") }]} locale={locale} />
      <div className="container-page py-8">
        <LinesFilter places={places} type={type} from={from} to={to} date={date} returnDate={returnDate} passengers={passengers} />

        <section id="rezultati" aria-live="polite" className="mt-8 scroll-mt-24">
          {searching ? (
            <>
              <h2 className="mb-4 text-xl font-bold">{t("resultsFor", { from: from || "…", to: to || "…" })}</h2>
              {filteredMatches.length ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredMatches.map((m) => (
                    <LineCard key={`${m.line.slug}-${m.direction}`} line={m.line} match={m} date={date || undefined} returnDate={returnDate || undefined} passengers={passengers} />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed bg-white p-8 text-center">
                  <p className="text-lg font-semibold text-navy-900">{t("noResults")}</p>
                  <p className="mt-1 text-muted-foreground">{t("noResultsHint")}</p>
                  <Button asChild className="mt-4">
                    <Link href="/kontakt">{tn("contact")}</Link>
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {all.map((line) => (
                <LineCard key={line.slug} line={line} />
              ))}
            </div>
          )}
        </section>

        <section className="mt-12 grid gap-4 md:grid-cols-2" aria-label={t("flixTitle")}>
          <div className="flex gap-4 rounded-lg bg-[#73d700]/10 p-6 ring-1 ring-[#73d700]/40">
            <Ticket className="size-8 shrink-0 text-[#3d7a00]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold">{t("flixTitle")}</h2>
              <p className="mt-1 text-muted-foreground">{t("flixText")}</p>
              <Button asChild variant="outline" className="mt-4">
                <a href={site.flixbusUrl} target="_blank" rel="noopener noreferrer">
                  {t("flixCta")}
                </a>
              </Button>
            </div>
          </div>
          <div className="flex gap-4 rounded-lg bg-navy-50 p-6 ring-1 ring-navy-100">
            <Plane className="size-8 shrink-0 text-navy-700" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold">{t("airTitle")}</h2>
              <p className="mt-1 text-muted-foreground">{t("airText")}</p>
              <Button asChild variant="outline" className="mt-4">
                <Link href="/kontakt?tema=ticket">{t("airCta")}</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
