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
import { MonthCards } from "@/components/home/month-cards";
import { AboutTeaser } from "@/components/home/about-teaser";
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

  return (
    <>
      <TravelAgencyLd locale={locale} />
      {/* Hero: Biss autobus kao pozadina, slogan, pretraga preko slike */}
      <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-navy-950 text-white">
        {/* Telefon: slika je gornja traka (autobus ostaje vidljiv iznad pretrage); desktop: cijela pozadina */}
        <div className="absolute inset-x-0 top-0 -z-10 h-[27rem] lg:inset-0 lg:h-auto">
          <Image
            src="/images/biss/bus-more.jpg"
            alt={t("heroImageAlt")}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[8%_50%] lg:object-[center_92%]"
          />
          {/* Overlay: blago tamnjenje cijele slike + tamnija sredina (slogan) i dno (pretraga) */}
          <div className="absolute inset-0 bg-navy-950/30" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_42%,rgb(10_21_48/0.55),transparent_75%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(10_21_48/0.92)_100%)] lg:bg-[linear-gradient(180deg,transparent_60%,rgb(10_21_48/0.6)_100%)]" />
        </div>

        <div className="container-page flex flex-col pt-14 pb-8 sm:pt-16 lg:min-h-[min(44rem,calc(100dvh-7rem))] lg:pt-10 lg:pb-12">
          {/* Slogan i naslov u sredini slike */}
          <div className="mx-auto flex max-w-5xl flex-col items-center pb-16 text-center sm:pb-24 lg:flex-1 lg:justify-center lg:pb-10">
            <p className="font-script text-[2.6rem] leading-none text-white drop-shadow-[0_2px_14px_rgb(0_0_0/0.55)] sm:text-6xl lg:text-8xl">
              {t("slogan")}
            </p>
            <h1 id="hero-title" className="mt-4 text-lg leading-snug font-bold text-white drop-shadow-[0_1px_8px_rgb(0_0_0/0.6)] sm:text-2xl lg:text-[1.75rem]">
              {t("heroTitle")}
            </h1>
            <p className="mt-2 text-xs font-semibold tracking-[0.14em] text-white/90 uppercase">{t("heroEyebrow")}</p>
          </div>

          <SearchTabs places={places} months={facets.months} />
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-0 text-sm">
            <span className="w-full text-xs font-semibold tracking-wide text-white/90 uppercase sm:w-auto">{t("quickRoutes")}</span>
            {quickRoutes.map(([from, to]) => (
              <Link
                key={`${from}-${to}`}
                href={`/linije?od=${encodeURIComponent(from)}&do=${encodeURIComponent(to)}#rezultati`}
                className="inline-flex min-h-10 items-center font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
              >
                {from} → {to}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Tamnoplava "livrejska" traka s činjenicama */}
      <TrustBar rating={rating} count={count} />

      {/* Redovni polasci */}
      <section aria-labelledby="board" className="container-page pt-12 sm:pt-16">
        <DepartureBoard
          id="board"
          title={t("popularLinesTitle")}
          text={t("popularLinesText")}
          lines={boardLines}
          totalLines={lines.length}
          countries={new Set(lines.flatMap((x) => x.countries)).size}
        />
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

      {/* Kalendar putovanja po mjesecima */}
      <section aria-labelledby="by-month" className="container-page pb-10 sm:pb-12">
        <SectionHeading id="by-month" eyebrow={t("byMonthEyebrow")} title={t("byMonthTitle")} text={t("byMonthText")} />
        <MonthCards months={facets.months} trips={trips} />
      </section>

      {/* Škole */}
      <section aria-labelledby="schools" className="container-page pb-12 sm:pb-16">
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

      {/* O nama (kratko) */}
      <AboutTeaser />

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
