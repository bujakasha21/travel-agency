import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AlertTriangle, BadgePercent, CalendarClock, Luggage, Ticket, Wifi, Snowflake, Usb, Tv, Armchair, Coffee, Bath, Package } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getLine, getLines } from "@/lib/data";
import { routing, type Locale } from "@/i18n/routing";
import { PageHeader } from "@/components/shared/page-header";
import { PriceTable } from "@/components/shared/price-table";
import { JsonLd } from "@/components/shared/json-ld";
import { LineTimetable } from "@/components/lines/line-timetable";
import { TicketForm } from "@/components/lines/ticket-form";
import { Flag } from "@/components/lines/flag";
import { pageMeta, localizedUrl } from "@/lib/seo";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  const lines = await getLines("bs");
  return routing.locales.flatMap((locale) => lines.map((l) => ({ locale, slug: l.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/linije/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const line = await getLine(slug, locale as Locale);
  if (!line) return {};
  const t = await getTranslations({ locale, namespace: "line" });
  const title = `${line.from} – ${line.to}: ${t("timetable").toLowerCase()}`;
  const desc = `${line.from} – ${line.to}. ${t("departureTime")} ${line.outbound.departureTime}. ${line.stops.filter((s) => !s.isBorder).map((s) => s.name).join(", ")}.`;
  return pageMeta(locale, `/linije/${slug}`, title, desc);
}

const AMENITY_ICONS = { wifi: Wifi, wc: Bath, ac: Snowflake, usb: Usb, tv: Tv, reclining: Armchair, coffee: Coffee, luggage: Package } as const;

export default async function LinePage({ params }: PageProps<"/[locale]/linije/[slug]">) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const line = await getLine(slug, locale);
  if (!line) notFound();
  const t = await getTranslations("line");
  const tl = await getTranslations("lines");
  const tc = await getTranslations("common");
  const tn = await getTranslations("nav");
  const ta = await getTranslations("amenities");

  const terminals = line.stops.filter((s) => !s.isBorder);

  return (
    <>
      <PageHeader
        title={`${line.from} – ${line.to}`}
        crumbs={[{ label: tn("lines"), href: "/linije" }, { label: `${line.from} – ${line.to}` }]}
        locale={locale}
      >
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="rounded-full bg-navy-50 px-3 py-1 font-semibold text-navy-800">
            {line.type === "international" ? tl("international") : tl("domestic")}
          </span>
          <span className="flex items-center gap-1 text-base">
            {line.countries.map((c) => (
              <Flag key={c} country={c} />
            ))}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="size-4" aria-hidden="true" />
            {t("durationApprox", { hours: line.durationHours })}
          </span>
          <Button asChild size="sm" className="ml-auto">
            <a href="#rezervacija">
              <Ticket className="size-4" aria-hidden="true" />
              {t("booking")}
            </a>
          </Button>
        </div>
        {line.unverified && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-warn-100 px-3 py-2 text-sm font-medium text-warn-700">
            <AlertTriangle className="size-4" aria-hidden="true" />
            {t("unverified")}
          </p>
        )}
      </PageHeader>

      <div className="container-page grid gap-12 py-10">
        <section aria-labelledby="timetable">
          <h2 id="timetable" className="mb-4 text-2xl font-bold">
            {t("timetable")}
          </h2>
          <LineTimetable line={line} />
        </section>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
          <div className="grid content-start gap-10">
            <section aria-labelledby="prices">
              <h2 id="prices" className="mb-4 text-2xl font-bold">
                {t("prices")}
              </h2>
              <PriceTable
                caption={t("prices")}
                rows={[
                  { label: tc("oneWay"), km: line.prices.oneWay },
                  { label: tc("return"), km: line.prices.return },
                ]}
              />
              <p className="mt-2 text-xs text-muted-foreground">
                {t("pricesNote")} {t("segmentNote")}
              </p>
            </section>

            {line.discounts.length > 0 && (
              <section aria-labelledby="discounts">
                <h2 id="discounts" className="mb-4 flex items-center gap-2 text-xl font-bold">
                  <BadgePercent className="size-5 text-biss-600" aria-hidden="true" />
                  {t("discounts")}
                </h2>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {line.discounts.map((d, i) => (
                    <li key={i} className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-border">
                      <span className="inline-flex h-10 min-w-14 items-center justify-center rounded-lg bg-biss-50 font-heading font-extrabold text-biss-700">
                        −{d.percent}%
                      </span>
                      <span className="text-sm">
                        <span className="block font-semibold text-navy-900">{d.label}</span>
                        <span className="text-muted-foreground">{d.condition}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="grid gap-10 sm:grid-cols-2">
              <section aria-labelledby="baggage">
                <h2 id="baggage" className="mb-3 flex items-center gap-2 text-xl font-bold">
                  <Luggage className="size-5 text-navy-700" aria-hidden="true" />
                  {t("baggage")}
                </h2>
                <ul className="list-disc space-y-1 pl-5 text-navy-800 marker:text-navy-600">
                  {line.baggage.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="validity">
                <h2 id="validity" className="mb-3 flex items-center gap-2 text-xl font-bold">
                  <CalendarClock className="size-5 text-navy-700" aria-hidden="true" />
                  {t("validity")}
                </h2>
                <p className="text-navy-800">{t("validityText", { days: line.returnValidityDays, window: line.bookingWindowDays })}</p>
              </section>
            </div>

            <section aria-labelledby="amenities">
              <h2 id="amenities" className="mb-3 text-xl font-bold">
                {t("amenities")}
              </h2>
              <ul className="flex flex-wrap gap-2">
                {line.amenities.map((a) => {
                  const Icon = AMENITY_ICONS[a];
                  return (
                    <li key={a} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-3 text-sm font-medium ring-1 ring-border">
                      <Icon className="size-4 text-navy-700" aria-hidden="true" />
                      {ta(a)}
                    </li>
                  );
                })}
              </ul>
            </section>

            {line.faq.length > 0 && (
              <section aria-labelledby="line-faq">
                <h2 id="line-faq" className="mb-3 text-xl font-bold">
                  {t("faq")}
                </h2>
                <Accordion type="single" collapsible className="rounded-2xl bg-white px-4 ring-1 ring-border">
                  {line.faq.map((f, i) => (
                    <AccordionItem key={i} value={`f${i}`}>
                      <AccordionTrigger className="min-h-11 text-base">{f.q}</AccordionTrigger>
                      <AccordionContent className="text-base text-navy-800">{f.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            )}

            {line.partnerLinks.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {t("partner")}:{" "}
                {line.partnerLinks.map((p) => (
                  <a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy-800 underline underline-offset-2">
                    {p.label}
                  </a>
                ))}
              </p>
            )}
          </div>

          <section id="rezervacija" aria-labelledby="booking" className="scroll-mt-24 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:rounded-3xl">
            <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-border/60 sm:p-6">
              <h2 id="booking" className="text-2xl font-bold">
                {t("booking")}
              </h2>
              <p className="mt-1 mb-5 text-sm text-muted-foreground">{t("bookingIntro")}</p>
              <TicketForm line={line} />
            </div>
          </section>
        </div>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BusTrip",
          name: `${line.from} – ${line.to}`,
          provider: { "@type": "TravelAgency", name: site.legalName, url: site.url },
          departureBusStop: { "@type": "BusStop", name: terminals[0].name },
          arrivalBusStop: { "@type": "BusStop", name: terminals[terminals.length - 1].name },
          departureTime: line.outbound.departureTime,
          url: localizedUrl(locale, `/linije/${line.slug}`),
          offers: [
            { "@type": "Offer", name: tc("oneWay"), price: line.prices.oneWay, priceCurrency: "BAM" },
            { "@type": "Offer", name: tc("return"), price: line.prices.return, priceCurrency: "BAM" },
          ],
        }}
      />
      {line.faq.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: line.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }}
        />
      )}
    </>
  );
}
