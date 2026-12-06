import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Check, Clock, FileText, MapPin, Moon, X as XIcon, Users, Wallet, CalendarX2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getSimilarTrips, getTrip, getTrips } from "@/lib/data";
import { routing, type Locale } from "@/i18n/routing";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { JsonLd } from "@/components/shared/json-ld";
import { PriceTable } from "@/components/shared/price-table";
import { TripBadge } from "@/components/shared/availability-badge";
import { Gallery } from "@/components/trips/gallery";
import { DepartureList } from "@/components/trips/departure-list";
import { BookingWizard } from "@/components/trips/booking-wizard";
import { StickyBookingBar } from "@/components/trips/sticky-booking-bar";
import { FavoriteButton } from "@/components/trips/favorite-button";
import { ShareButtons } from "@/components/trips/share-buttons";
import { TripCard } from "@/components/trips/trip-card";
import { CancellationTable } from "@/components/trips/cancellation-table";
import { pageMeta, localizedUrl } from "@/lib/seo";
import { Price } from "@/components/providers/currency-provider";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  const trips = await getTrips("bs");
  return routing.locales.flatMap((locale) => trips.map((t) => ({ locale, slug: t.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/putovanja/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const trip = await getTrip(slug, locale as Locale);
  if (!trip) return {};
  return pageMeta(locale, `/putovanja/${slug}`, trip.title, trip.summary, `${trip.images[0].src.split("?")[0]}?auto=format&fit=crop&w=1200&h=630&q=75`);
}

export default async function TripPage({ params }: PageProps<"/[locale]/putovanja/[slug]">) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const trip = await getTrip(slug, locale);
  if (!trip) notFound();
  const [similar, t, tc, tn, tcat] = await Promise.all([
    getSimilarTrips(slug, locale),
    getTranslations("trip"),
    getTranslations("common"),
    getTranslations("nav"),
    getTranslations("categories"),
  ]);
  const url = localizedUrl(locale, `/putovanja/${slug}`);

  return (
    <>
      <div className="container-page pt-6 pb-24 lg:pb-16">
        <Breadcrumbs items={[{ label: tn("trips"), href: "/putovanja" }, { label: trip.title }]} locale={locale} />

        <div className="mt-5">
          <Gallery images={trip.images} title={trip.title} />
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem]">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              {trip.category && <span className="rounded-full bg-navy-50 px-3 py-1 text-sm font-semibold text-navy-800">{tcat(trip.category)}</span>}
              {trip.badges.map((b) => (
                <TripBadge key={b} badge={b} />
              ))}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{trip.title}</h1>
            <p className="mt-3 text-lg text-navy-800">{trip.summary}</p>

            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-navy-800">
              <li className="inline-flex items-center gap-2">
                <Clock className="size-4 text-navy-600" aria-hidden="true" />
                {tc("days", { count: trip.durationDays })}
              </li>
              {trip.nights > 0 && (
                <li className="inline-flex items-center gap-2">
                  <Moon className="size-4 text-navy-600" aria-hidden="true" />
                  {tc("nights", { count: trip.nights })}
                </li>
              )}
              <li className="inline-flex items-center gap-2">
                <MapPin className="size-4 text-navy-600" aria-hidden="true" />
                {trip.destinations.join(", ")}
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <FavoriteButton slug={trip.slug} title={trip.title} variant="button" />
              <ShareButtons url={url} title={trip.title} />
            </div>

            <section aria-labelledby="departures" className="mt-10">
              <h2 id="departures" className="mb-4 text-2xl font-bold">{t("departures")}</h2>
              <DepartureList departures={trip.departures} durationDays={trip.durationDays} />
              <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                <Users className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {t("minPassengers", { count: trip.minPassengers })}
              </p>
            </section>

            <section aria-labelledby="pickup" className="mt-10">
              <h2 id="pickup" className="mb-4 text-2xl font-bold">{t("pickupPoints")}</h2>
              <ol className="grid gap-2 sm:grid-cols-2">
                {trip.pickupPoints.map((p) => (
                  <li key={p.city} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-border">
                    <span className="font-heading text-lg font-bold tabular-nums text-navy-900">{p.time}</span>
                    <span>
                      <span className="block font-semibold">{p.city}</span>
                      {p.place && <span className="text-sm text-muted-foreground">{p.place}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="prices" className="mt-10">
              <h2 id="prices" className="mb-4 text-2xl font-bold">{t("pricesTitle")}</h2>
              <PriceTable caption={t("pricesTitle")} rows={trip.prices.map((p) => ({ label: p.label, km: p.amount }))} />
            </section>

            <section aria-labelledby="program" className="mt-10">
              <h2 id="program" className="mb-4 text-2xl font-bold">{t("program")}</h2>
              <Accordion type="multiple" defaultValue={["d0"]} className="rounded-2xl bg-white px-4 ring-1 ring-border">
                {trip.program.map((p, i) => (
                  <AccordionItem key={p.day} value={`d${i}`}>
                    <AccordionTrigger className="min-h-14 items-center text-base">
                      <span className="flex items-center gap-3 text-left">
                        <span className="inline-flex h-8 min-w-14 items-center justify-center rounded-lg bg-biss-50 px-2 text-sm font-bold text-biss-700">
                          {t("day", { day: p.day })}
                        </span>
                        <span className="font-semibold">{p.title}</span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="text-base leading-relaxed text-navy-800">{p.description}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <section aria-labelledby="incl" className="rounded-2xl bg-ok-100/50 p-5 ring-1 ring-ok-700/15">
                <h2 id="incl" className="mb-3 text-lg font-bold">{t("included")}</h2>
                <ul className="space-y-2">
                  {trip.included.map((x) => (
                    <li key={x} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-ok-700" aria-hidden="true" />
                      {x}
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="excl" className="rounded-2xl bg-white p-5 ring-1 ring-border">
                <h2 id="excl" className="mb-3 text-lg font-bold">{t("excluded")}</h2>
                <ul className="space-y-2">
                  {trip.excluded.map((x) => (
                    <li key={x} className="flex gap-2">
                      <XIcon className="mt-0.5 size-4 shrink-0 text-biss-600" aria-hidden="true" />
                      {x}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section aria-labelledby="docs" className="mt-10">
              <h2 id="docs" className="mb-3 flex items-center gap-2 text-xl font-bold">
                <FileText className="size-5 text-navy-700" aria-hidden="true" />
                {t("documents")}
              </h2>
              <p className="text-navy-800">{trip.documents}</p>
            </section>

            <section aria-labelledby="payment" className="mt-10">
              <h2 id="payment" className="mb-3 flex items-center gap-2 text-xl font-bold">
                <Wallet className="size-5 text-navy-700" aria-hidden="true" />
                {t("payment")}
              </h2>
              <p className="text-navy-800">{t("paymentText", { deposit: trip.depositPercent, days: trip.balanceDaysBefore })}</p>
            </section>

            <section aria-labelledby="cancel" className="mt-10">
              <h2 id="cancel" className="mb-3 flex items-center gap-2 text-xl font-bold">
                <CalendarX2 className="size-5 text-navy-700" aria-hidden="true" />
                {t("cancellation")}
              </h2>
              <CancellationTable rules={trip.cancellation} />
            </section>
          </div>

          <aside id="rezervacija" aria-labelledby="book-title" className="scroll-mt-24 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:rounded-3xl">
            <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-border/60 sm:p-6">
              <h2 id="book-title" className="text-2xl font-bold">{t("bookTitle")}</h2>
              <p className="mt-1 mb-5 text-sm text-muted-foreground">{tc("from")} {trip.priceFrom !== null && <Price km={trip.priceFrom} className="font-bold text-navy-900" />} {tc("perPerson")}</p>
              <BookingWizard trip={trip} />
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section aria-labelledby="similar" className="mt-16">
            <h2 id="similar" className="mb-6 text-2xl font-bold">{t("similar")}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => (
                <TripCard key={s.slug} trip={s} />
              ))}
            </div>
          </section>
        )}
      </div>

      <StickyBookingBar priceFrom={trip.priceFrom} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: trip.title,
          description: trip.summary,
          image: trip.images.map((i) => i.src),
          url,
          touristType: trip.category,
          itinerary: {
            "@type": "ItemList",
            itemListElement: trip.program.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title, description: p.description })),
          },
          provider: { "@type": "TravelAgency", name: site.legalName, url: site.url },
          offers: trip.departures.map((d) => ({
            "@type": "Offer",
            price: trip.priceFrom,
            priceCurrency: "BAM",
            validFrom: new Date().toISOString().slice(0, 10),
            availability: d.status === "soldout" || d.seatsLeft === 0 ? "https://schema.org/SoldOut" : d.seatsLeft <= 10 ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock",
            availabilityStarts: d.date,
            url,
          })),
        }}
      />
    </>
  );
}
