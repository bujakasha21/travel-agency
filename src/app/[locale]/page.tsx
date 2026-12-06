import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, GraduationCap, ShieldCheck } from "lucide-react";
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
import { LineCard } from "@/components/lines/line-card";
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
  const popular = lines.filter((x) => x.popular).slice(0, 6);
  const tripCountByMonth = (m: number) => trips.filter((x) => x.months.includes(m) && x.departures.length).length;

  return (
    <>
      <TravelAgencyLd locale={locale} />
      {/* Hero */}
      <section className="relative isolate">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Image
            src={img.busDusk.src}
            alt={img.busDusk.alt[locale] ?? img.busDusk.alt.bs}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[60%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy-950/45 to-navy-950/80" />
        </div>
        <div className="container-page pt-14 pb-8 sm:pt-20 lg:pt-28 lg:pb-12">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-white backdrop-blur">
            <ShieldCheck className="size-4" aria-hidden="true" />
            {t("heroEyebrow")}
          </p>
          <h1 className="max-w-3xl text-4xl leading-[1.08] font-extrabold text-white sm:text-5xl lg:text-6xl">{t("heroTitle")}</h1>
          <p className="mt-4 max-w-xl text-lg text-white/85">{t("heroText")}</p>
          <SearchTabs places={places} months={facets.months} className="mt-8 lg:mt-10" />
        </div>
      </section>

      <div className="container-page -mt-px py-8">
        <TrustBar rating={rating} count={count} />
      </div>

      {/* Izdvojena putovanja */}
      <section aria-labelledby="featured" className="container-page py-10 sm:py-14">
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
        <h2 id="by-month" className="mb-4 text-xl font-bold">
          {t("byMonthTitle")}
        </h2>
        <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {facets.months.map((m) => {
            const n = tripCountByMonth(m);
            return (
              <li key={m} className="shrink-0">
                <Link
                  href={`/putovanja?mjesec=${m}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-medium text-navy-900 shadow-sm ring-1 ring-border hover:ring-navy-700"
                >
                  {tm(String(m))}
                  <span className="rounded-full bg-navy-50 px-2 py-0.5 text-xs font-semibold text-navy-700">{n}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Popularne linije */}
      <section aria-labelledby="popular-lines" className="bg-white py-12 sm:py-16">
        <div className="container-page">
          <SectionHeading
            id="popular-lines"
            title={t("popularLinesTitle")}
            text={t("popularLinesText")}
            action={
              <Button asChild variant="outline">
                <Link href="/linije">
                  {tc("viewAll")} <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map((line) => (
              <LineCard key={line.slug} line={line} />
            ))}
          </div>
        </div>
      </section>

      {/* Škole */}
      <section aria-labelledby="schools" className="container-page py-12 sm:py-16">
        <div className="grid overflow-hidden rounded-3xl bg-navy-900 text-white lg:grid-cols-2">
          <div className="relative min-h-56 lg:min-h-full">
            <Image src={img.groupHikers.src} alt={img.groupHikers.alt[locale] ?? img.groupHikers.alt.bs} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="p-6 sm:p-10 lg:p-12">
            <GraduationCap className="size-8 text-biss-100" aria-hidden="true" />
            <h2 id="schools" className="mt-3 text-3xl font-bold text-white">
              {t("schoolTitle")}
            </h2>
            <p className="mt-3 text-lg text-white/80">{t("schoolText")}</p>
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
