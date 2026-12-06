import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Check, Phone, Users } from "lucide-react";
import { getFleet, getOffices } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import { PageHeader, SectionHeading } from "@/components/shared/page-header";
import { BusRentalForm } from "@/components/forms/bus-rental-form";
import { ViberIcon } from "@/components/shared/icons";
import { telHref, viberHref } from "@/lib/phone";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/najam-autobusa">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "rental" });
  return pageMeta(locale, "/najam-autobusa", t("title"), t("intro"));
}

export default async function RentalPage({ params }: PageProps<"/[locale]/najam-autobusa">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("rental");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("common");
  const [fleet, offices] = await Promise.all([getFleet(locale), getOffices(locale)]);
  const rentalOffice = offices.find((o) => o.handles.includes("rental")) ?? offices[0];
  const why = t.raw("why") as string[];

  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} crumbs={[{ label: tn("rental") }]} locale={locale}>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:max-w-3xl">
          {why.map((w) => (
            <li key={w} className="flex gap-2 text-navy-800">
              <Check className="mt-0.5 size-5 shrink-0 text-ok-700" aria-hidden="true" />
              {w}
            </li>
          ))}
        </ul>
      </PageHeader>

      <section aria-labelledby="fleet" className="container-page py-10 sm:py-14">
        <SectionHeading id="fleet" title={t("fleetTitle")} text={t("fleetText")} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {fleet.map((b) => (
            <li key={b.id} className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-border/60">
              <div className="relative aspect-[4/3] bg-muted">
                <Image src={b.image.src} alt={b.image.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold">{b.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-navy-800">
                  <Users className="size-4 text-navy-600" aria-hidden="true" />
                  {t("seats", { count: b.seats })} · {b.count}×
                </p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {b.features.map((f) => (
                    <li key={f} className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-800">
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="upit" aria-labelledby="rental-form" className="scroll-mt-24 bg-white py-12 sm:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading id="rental-form" title={t("formTitle")} text={t("formIntro")} />
            <div className="rounded-2xl bg-navy-50 p-5">
              <p className="font-semibold text-navy-900">{t("preferCall", { city: rentalOffice.city })}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={telHref(rentalOffice.phones[0].number)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 font-semibold text-navy-900 ring-1 ring-border hover:ring-navy-700">
                  <Phone className="size-4" aria-hidden="true" />
                  {rentalOffice.phones[0].number}
                </a>
                <a href={viberHref(rentalOffice.viber)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 font-semibold text-navy-900 ring-1 ring-border hover:ring-navy-700">
                  <ViberIcon className="size-4 text-[#7360f2]" />
                  {tc("viber")}
                </a>
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-sand-50 p-5 ring-1 ring-border/60 sm:p-8">
            <BusRentalForm />
          </div>
        </div>
      </section>
    </>
  );
}
