import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, GraduationCap } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { getLines, getNews, getPlaces, getReviews, getTripFacets, getTrips } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import { TravelAgencyLd } from "@/components/seo/travel-agency-ld";
import { img } from "@/content/images";
import { SearchTabs } from "@/components/home/search-tabs";
import { TrustBar } from "@/components/home/trust-bar";
import { ReviewsStrip, Stars } from "@/components/home/reviews-strip";
import { TripCard } from "@/components/trips/trip-card";
import { DepartureBoard } from "@/components/home/departure-board";
import { NewsCard } from "@/components/shared/news-card";
import { SectionHeading } from "@/components/shared/page-header";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: { absolute: `${t("siteName")} — ${t("tagline")}` },
    description: t("defaultDescription"),
    alternates: alternates(locale, "/"),
  };
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tm = await getTranslations("months");
  const tc = await getTranslations("common");

  const [trips, lines, places, facets, { reviews, rating, count }, news] = await Promise.all([
    getTrips(locale),
    getLines(locale),
    getPlaces(),
    getTripFacets(),
    getReviews(),
    getNews(locale),
  ]);
  const featured = trips.filter((x) => x.featured && x.nextDeparture).slice(0, 4);
  // Tabla: popularne linije prve, pa ostale (ukupno 8)
  const boardLines = [...lines].sort((a, b) => Number(b.popular) - Number(a.popular)).slice(0, 8);
  // Brzi linkovi ispod pretrage: najtraženije relacije (polazište → krajnja stanica)
  const quickRoutes = lines.filter((x) => x.popular).slice(0, 4).map((x) => [x.from, x.to] as const);
  const tripCountByMonth = (m: number) => trips.filter((x) => x.months.includes(m) && x.departures.length).length;

  return (
    <>
      <TravelAgencyLd locale={locale} />
      {/* Pretraga odmah ispod headera: crvena traka kao na Biss autobusima */}
      <section aria-labelledby="hero-title" className="bg-biss-600 text-white">
        <div className="container-page grid pt-6 pb-8 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-x-10 lg:pt-10 lg:pb-10">
          <div className="mb-4 flex flex-col justify-end gap-1.5 sm:mb-5">
            <h1 id="hero-title" className="max-w-3xl text-[1.75rem] leading-[1.02] text-white sm:text-4xl lg:text-5xl">
              {t("heroTitle")}
            </h1>
            <p className="font-mono text-xs tracking-wide text-white uppercase">{t("heroEyebrow")}</p>
          </div>
          {/* Fotografija autobusa: na desktopu desno od naslova, donjom ivicom naslonjena na pretragu; na telefonu ispod pretrage.
              TODO: potvrditi s Biss — zamijeniti fotografijom njihovog autobusa (s logom) */}
          <figure className="relative order-last mt-6 aspect-[16/9] overflow-hidden rounded-md bg-biss-700 lg:order-none lg:-mb-11 lg:mt-0 lg:aspect-[16/8] lg:self-end lg:rounded-b-none">
            <Image
              src={img.busDusk.src}
              alt={img.busDusk.alt[locale] ?? img.busDusk.alt.bs}
              fill
              priority
              sizes="(min-width: 1024px) 32rem, 100vw"
              className="object-cover object-[55%_60%]"
            />
          </figure>
          <SearchTabs places={places} months={facets.months} className="lg:col-span-2" />
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-0 text-sm lg:col-span-2">
            <span className="w-full font-mono text-xs tracking-wide uppercase sm:w-auto">{t("quickRoutes")}</span>
            {quickRoutes.map(([from, to]) => (
              <Link
                key={`${from}-${to}`}
                href={`/linije?od=${encodeURIComponent(from)}&do=${encodeURIComponent(to)}#rezultati`}
                className="inline-flex min-h-10 items-center font-semibold underline decoration-white/50 underline-offset-4 hover:decoration-white"
              >
                {from} → {to}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Tamnoplava "livrejska" traka s činjenicama */}
      <TrustBar rating={rating} count={count} />

      {/* Peronska tabla */}
      <section aria-labelledby="board" className="container-page pt-10 sm:pt-14">
        <DepartureBoard id="board" title={t("popularLinesTitle")} lines={boardLines} />
        <p className="mt-2 text-sm text-muted-foreground">{t("popularLinesText")}</p>
      </section>

      {/* Izdvojena putovanja */}
      <section aria-labelledby="featured" className="container-page py-12 sm:py-16">
        <SectionHeading
          id="featured"
          title={t("featuredTitle")}
          text={t("featuredText")}
          action={
            <Button asChild variant="outline">
              <Link href="/putovanja">
                {tc("viewAll")} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((trip, i) => (
            <TripCard key={trip.slug} trip={trip} priority={i < 2} />
          ))}
        </div>
      </section>

      {/* Po mjesecima */}
      <section aria-labelledby="by-month" className="container-page pb-10 sm:pb-14">
        <h2 id="by-month" className="mb-4 text-2xl">
          {t("byMonthTitle")}
        </h2>
        <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {facets.months.map((m) => {
            const n = tripCountByMonth(m);
            return (
              <li key={m} className="shrink-0">
                <Link
                  href={`/putovanja?mjesec=${m}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-4 font-semibold text-navy-900 ring-1 ring-border hover:ring-navy-900"
                >
                  {tm(String(m))}
                  <span className="font-mono text-xs text-muted-foreground tabular">{n}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Škole */}
      <section aria-labelledby="schools" className="container-page py-12 sm:py-16">
        <div className="grid overflow-hidden rounded-lg bg-navy-900 text-white lg:grid-cols-2">
          <div className="relative min-h-56 lg:min-h-full">
            <Image src={img.groupHikers.src} alt={img.groupHikers.alt[locale] ?? img.groupHikers.alt.bs} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="p-6 sm:p-10 lg:p-12">
            <GraduationCap className="size-8 text-biss-100" aria-hidden="true" />
            <h2 id="schools" className="mt-3 text-4xl text-white">
              {t("schoolTitle")}
            </h2>
            <p className="mt-3 text-lg text-white/85">{t("schoolText")}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/ekskurzije#ponuda">{t("schoolCta")}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Link href="/ekskurzije">{tc("viewAll")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Recenzije */}
      <section aria-labelledby="reviews" className="bg-sand-100 py-12 sm:py-16">
        <div className="container-page">
          <SectionHeading
            id="reviews"
            title={t("reviewsTitle")}
            action={
              <p className="flex items-center gap-2 text-sm text-navy-800">
                <Stars rating={Math.round(rating)} />
                <span className="font-semibold">{rating.toLocaleString("bs-BA")}</span>
                <span className="text-muted-foreground">· {t("trust.ratingLabel", { count })}</span>
              </p>
            }
          />
          <ReviewsStrip reviews={reviews.slice(0, 3)} />
        </div>
      </section>

      {/* Novosti */}
      <section aria-labelledby="news" className="container-page py-12 sm:py-16">
        <SectionHeading
          id="news"
          title={t("newsTitle")}
          action={
            <Button asChild variant="outline">
              <Link href="/novosti">
                {tc("viewAll")} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <div className="grid gap-5 md:grid-cols-3">
          {news.slice(0, 3).map((post) => (
            <NewsCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

    </>
  );
}
