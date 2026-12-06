import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Mail, MapPin, MessageSquareText, Navigation, Phone } from "lucide-react";
import { getOffices } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import { TravelAgencyLd } from "@/components/seo/travel-agency-ld";
import { PageHeader, SectionHeading } from "@/components/shared/page-header";
import { FacebookIcon, InstagramIcon, ViberIcon, WhatsAppIcon, YoutubeIcon } from "@/components/shared/icons";
import { OfficeStatus } from "@/components/contact/office-status";
import { HoursTable } from "@/components/contact/hours-table";
import { OfficesMapLazy } from "@/components/contact/offices-map-lazy";
import { TopicLink } from "@/components/contact/topic-link";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { telHref, viberHref, whatsappHref } from "@/lib/phone";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/kontakt">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return pageMeta(locale, "/kontakt", t("title"), t("intro"));
}

const TOPICS = ["ticket", "trip", "school", "rental", "complaint"] as const;
const btn =
  "inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-semibold text-navy-900 ring-1 ring-border hover:ring-navy-700";

export default async function ContactPage({ params }: PageProps<"/[locale]/kontakt">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("common");
  const tf = await getTranslations("footer");
  const offices = await getOffices(locale);

  return (
    <>
      <TravelAgencyLd locale={locale} />
      <PageHeader title={t("title")} intro={t("intro")} crumbs={[{ label: tn("contact") }]} locale={locale} />

      <section aria-label={tf("offices")} className="container-page grid gap-6 py-10 sm:py-14 lg:grid-cols-2">
        {offices.map((o) => (
          <article key={o.id} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-border/60 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold">Biss Tours {o.city}</h2>
                <p className="mt-1 flex items-start gap-1.5 text-navy-800">
                  <MapPin className="mt-1 size-4 shrink-0 text-navy-600" aria-hidden="true" />
                  {o.address}, {o.postalCode} {o.city}
                </p>
              </div>
              <OfficeStatus hours={o.hours} />
            </div>

            <ul className="mt-4 grid gap-2">
              {o.phones.map((p) => (
                <li key={p.number}>
                  <a href={telHref(p.number)} className="flex min-h-11 items-center gap-3 rounded-xl px-1 hover:bg-navy-50">
                    <Phone className="size-4 text-navy-600" aria-hidden="true" />
                    <span className="text-sm text-muted-foreground">{p.label}</span>
                    <span className="font-heading text-lg font-bold text-navy-900">{p.number}</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${o.email}`} className="flex min-h-11 items-center gap-3 rounded-xl px-1 break-all hover:bg-navy-50">
                  <Mail className="size-4 shrink-0 text-navy-600" aria-hidden="true" />
                  {o.email}
                </a>
              </li>
            </ul>

            <div className="mt-4 flex flex-wrap gap-2">
              <a href={viberHref(o.viber)} className={btn}>
                <ViberIcon className="size-4 text-[#7360f2]" />
                {tc("viber")}
              </a>
              {o.whatsapp && (
                <a href={whatsappHref(o.whatsapp)} target="_blank" rel="noopener noreferrer" className={btn}>
                  <WhatsAppIcon className="size-4 text-[#1a9e4b]" />
                  {tc("whatsapp")}
                </a>
              )}
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${o.coords[0]},${o.coords[1]}`}
                target="_blank"
                rel="noopener noreferrer"
                className={btn}
              >
                <Navigation className="size-4" aria-hidden="true" />
                {t("directions")}
              </a>
            </div>

            <div className="mt-5 border-t pt-4">
              <h3 className="mb-2 text-sm font-semibold text-navy-900">{t("hours")}</h3>
              <HoursTable hours={o.hours} caption={`${t("hours")} — ${o.city}`} />
            </div>
          </article>
        ))}
      </section>

      <section aria-labelledby="who" className="bg-white py-12 sm:py-16">
        <div className="container-page">
          <SectionHeading id="who" title={t("whoTitle")} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {TOPICS.map((topic) => {
              const office = offices.find((o) => o.handles.includes(topic)) ?? offices[0];
              const phone = topic === "complaint" ? site.complaintsPhone : office.phones[0].number;
              return (
                <li key={topic} className="flex flex-col rounded-2xl bg-sand-50 p-4 ring-1 ring-border/60">
                  <h3 className="font-semibold text-navy-900">{t(`who.${topic}`)}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Biss Tours {office.city}</p>
                  <a href={telHref(phone)} className="mt-2 inline-flex min-h-11 items-center gap-2 font-heading text-lg font-bold text-navy-900 hover:underline">
                    <Phone className="size-4" aria-hidden="true" />
                    {phone}
                  </a>
                  <TopicLink topic={topic} className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium text-navy-700 underline underline-offset-2">
                    <MessageSquareText className="size-4" aria-hidden="true" />
                    {t("writeUs")}
                  </TopicLink>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr]">
        <div id="poruka" className="scroll-mt-24">
          <SectionHeading title={t("formTitle")} />
          <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-border/60 sm:p-8">
            <InquiryForm offices={offices.map((o) => ({ id: o.id as "sarajevo" | "zenica", city: o.city }))} />
          </div>
        </div>
        <div className="grid content-start gap-6">
          <OfficesMapLazy offices={offices.map((o) => ({ id: o.id, city: o.city, address: o.address, coords: o.coords }))} label={t("mapLabel")} />
          <div className="rounded-2xl bg-white p-5 ring-1 ring-border/60">
            <p className="font-semibold text-navy-900">{t("company")}</p>
            {offices.map((o) => (
              <p key={o.id} className="text-sm text-muted-foreground">
                {o.city}: {t("license", { no: o.licenseNo })}
              </p>
            ))}
            <h3 className="mt-4 mb-2 text-sm font-semibold text-navy-900">{tf("follow")}</h3>
            <div className="flex gap-2">
              {(
                [
                  ["Facebook", site.social.facebook, FacebookIcon],
                  ["Instagram", site.social.instagram, InstagramIcon],
                  ["YouTube", site.social.youtube, YoutubeIcon],
                ] as const
              ).map(([name, href, Icon]) => (
                <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className="inline-flex size-11 items-center justify-center rounded-xl ring-1 ring-border hover:ring-navy-700">
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
