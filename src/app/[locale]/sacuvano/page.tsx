import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getTrips } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import { PageHeader } from "@/components/shared/page-header";
import { TripCard } from "@/components/trips/trip-card";
import { SavedList } from "@/components/saved/saved-list";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/sacuvano">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "saved" });
  return { ...pageMeta(locale, "/sacuvano", t("title"), t("intro")), robots: { index: false } };
}

export default async function SavedPage({ params }: PageProps<"/[locale]/sacuvano">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("saved");
  const tn = await getTranslations("nav");
  const trips = await getTrips(locale);
  const cards = Object.fromEntries(trips.map((trip) => [trip.slug, <TripCard key={trip.slug} trip={trip} />]));

  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} crumbs={[{ label: tn("saved") }]} locale={locale} />
      <section aria-label={t("title")} className="container-page py-10 sm:py-14">
        <SavedList cards={cards} />
      </section>
    </>
  );
}
