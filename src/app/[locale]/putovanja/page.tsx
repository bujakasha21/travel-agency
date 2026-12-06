import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SearchX } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { getTripFacets, getTrips, searchTrips, type TripFilters } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import type { TripCategory } from "@/lib/schemas";
import { PageHeader } from "@/components/shared/page-header";
import { TripCard } from "@/components/trips/trip-card";
import { FilterPanel, type TripFilterState } from "@/components/trips/filter-panel";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/putovanja">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "trips" });
  return pageMeta(locale, "/putovanja", t("title"), t("intro"));
}

const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const CATS: TripCategory[] = ["advent", "shopping", "nova-godina", "ljeto", "vikend", "visednevno"];

export default async function TripsPage({ params, searchParams }: PageProps<"/[locale]/putovanja">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = await getTranslations("trips");
  const tn = await getTranslations("nav");
  const facets = await getTripFacets();

  const num = (v: string, fallback: number) => (/^\d+$/.test(v) ? Number(v) : fallback);
  const state: TripFilterState = {
    q: str(sp.q).slice(0, 60),
    month: /^(1[0-2]|[1-9])$/.test(str(sp.mjesec)) ? str(sp.mjesec) : "",
    categories: str(sp.vrsta)
      .split(",")
      .filter((c): c is TripCategory => CATS.includes(c as TripCategory)),
    min: Math.max(facets.minPrice, num(str(sp.min), facets.minPrice)),
    max: Math.min(facets.maxPrice, num(str(sp.max), facets.maxPrice)),
    duration: ["1", "2-3", "4+"].includes(str(sp.trajanje)) ? str(sp.trajanje) : "",
    pickup: facets.pickups.includes(str(sp.polazak)) ? str(sp.polazak) : "",
    sort: ["date", "price-asc", "price-desc"].includes(str(sp.sort)) ? str(sp.sort) : "date",
  };

  const filters: TripFilters = {
    q: state.q || undefined,
    month: state.month ? Number(state.month) : undefined,
    category: state.categories.length ? state.categories : undefined,
    minPrice: state.min > facets.minPrice ? state.min : undefined,
    maxPrice: state.max < facets.maxPrice ? state.max : undefined,
    duration: (state.duration || undefined) as TripFilters["duration"],
    pickup: state.pickup || undefined,
    sort: state.sort as TripFilters["sort"],
  };
  const results = await searchTrips(filters, locale);
  const suggestions = results.length ? [] : (await getTrips(locale)).filter((x) => x.featured && x.nextDeparture).slice(0, 3);

  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} crumbs={[{ label: tn("trips") }]} locale={locale}>
        {state.q && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-navy-50 px-3 py-1 text-sm">
            „{state.q}“
            <Link href="/putovanja" className="font-semibold underline">
              ×
            </Link>
          </p>
        )}
      </PageHeader>
      <div className="container-page grid gap-6 py-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8">
        <FilterPanel state={state} facets={facets} resultCount={results.length} />
        <section aria-label={t("results", { count: results.length })} className="lg:col-start-2">
          {results.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((trip, i) => (
                <TripCard key={trip.slug} trip={trip} priority={i < 3} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed bg-white p-6 text-center sm:p-10">
              <SearchX className="mx-auto size-10 text-navy-600" aria-hidden="true" />
              <h2 className="mt-3 text-xl font-bold">{t("emptyTitle")}</h2>
              <p className="mx-auto mt-2 max-w-md text-muted-foreground">{t("emptyText")}</p>
              <Button asChild variant="outline" className="mt-4">
                <Link href="/putovanja">{t("clearFilters")}</Link>
              </Button>
              <div className="mt-8 grid gap-5 text-left sm:grid-cols-2 xl:grid-cols-3">
                {suggestions.map((trip) => (
                  <TripCard key={trip.slug} trip={trip} />
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
