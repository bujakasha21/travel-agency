import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Award, BadgeCheck, Building2, Car, Hotel, Play, Shirt } from "lucide-react";
import { getLines, getOffices } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import { PageHeader, SectionHeading } from "@/components/shared/page-header";
import { Gallery } from "@/components/trips/gallery";
import { img } from "@/content/images";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/o-nama">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return pageMeta(locale, "/o-nama", t("title"), t("intro"));
}

const GALLERY = [img.busDusk, img.busFront, img.busDoubleDecker, img.groupHikers, img.vienna, img.alpineValley];

export default async function AboutPage({ params }: PageProps<"/[locale]/o-nama">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("contact");
  const [lines, offices] = await Promise.all([getLines(locale), getOffices(locale)]);
  const history = t.raw("history") as { year: string; text: string }[];
  const numbers = [
    { value: String(new Date().getFullYear() - site.founded), label: t("numbers.years") },
    { value: String(site.buses), label: t("numbers.buses") },
    { value: String(lines.length), label: t("numbers.lines") },
    { value: "50.000+", label: t("numbers.passengers") }, // TODO: potvrditi s Biss — broj putnika godišnje
  ];
  const group = [
    { key: "hotel", Icon: Hotel },
    { key: "cleaning", Icon: Shirt },
    { key: "service", Icon: Car },
  ] as const;
  const gallery = GALLERY.map((i) => ({ src: i.src, alt: i.alt[locale] ?? i.alt.bs }));

  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} crumbs={[{ label: tn("about") }]} locale={locale} />

      <section aria-labelledby="numbers" className="container-page py-10 sm:py-14">
        <h2 id="numbers" className="sr-only">
          {t("numbersTitle")}
        </h2>
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {numbers.map((n) => (
            <div key={n.label} className="rounded-2xl bg-white p-5 text-center shadow-card ring-1 ring-border/60">
              <dt className="order-2 mt-1 text-sm text-muted-foreground">{n.label}</dt>
              <dd className="font-heading text-4xl font-extrabold text-navy-900">{n.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="history" className="bg-white py-12 sm:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading id="history" title={t("historyTitle")} />
            <ol className="relative ml-3 border-l-2 border-navy-100">
              {history.map((h) => (
                <li key={h.year} className="relative pb-6 pl-6 last:pb-0">
                  <span className="absolute top-1 -left-[9px] size-4 rounded-full border-2 border-white bg-biss-600" aria-hidden="true" />
                  <p className="font-heading text-lg font-bold text-navy-900">{h.year}</p>
                  <p className="text-navy-800">{h.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid content-start gap-8">
            <div>
              <h2 className="mb-4 text-2xl font-bold">{t("licensesTitle")}</h2>
              <ul className="grid gap-3">
                <li className="flex gap-3 rounded-xl bg-sand-50 p-4">
                  <Award className="size-6 shrink-0 text-navy-700" aria-hidden="true" />
                  <span>
                    <span className="block font-semibold">ISO 9001:2015</span>
                    <span className="text-sm text-muted-foreground">{t("isoText")}</span>
                  </span>
                </li>
                <li className="flex gap-3 rounded-xl bg-sand-50 p-4">
                  <BadgeCheck className="size-6 shrink-0 text-navy-700" aria-hidden="true" />
                  <span>
                    <span className="block font-semibold">UTA</span>
                    <span className="text-sm text-muted-foreground">{t("utaText")}</span>
                  </span>
                </li>
                {offices.map((o) => (
                  <li key={o.id} className="flex gap-3 rounded-xl bg-sand-50 p-4">
                    <Building2 className="size-6 shrink-0 text-navy-700" aria-hidden="true" />
                    <span>
                      <span className="block font-semibold">Biss Tours {o.city}</span>
                      <span className="text-sm text-muted-foreground">{tc("license", { no: o.licenseNo })}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-4 text-2xl font-bold">{t("videoTitle")}</h2>
              {/* Bez ugrađenog YouTube iframea: nema kolačića trećih strana dok korisnik sam ne otvori video. */}
              {/* TODO: potvrditi s Biss — ID promotivnog videa */}
              <a
                href={site.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-video overflow-hidden rounded-2xl bg-navy-900"
              >
                <Image src={img.busDoubleDecker.src} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover opacity-60 transition group-hover:opacity-70" />
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
                  <span className="inline-flex size-16 items-center justify-center rounded-full bg-biss-600 shadow-lift">
                    <Play className="size-7 fill-current" aria-hidden="true" />
                  </span>
                  <span className="font-semibold">{t("videoCta")}</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="galerija" aria-labelledby="gallery" className="container-page scroll-mt-24 py-12 sm:py-16">
        <SectionHeading id="gallery" title={t("galleryTitle")} />
        <Gallery images={gallery} title={t("galleryTitle")} />
      </section>

      <section id="biss-grupa" aria-labelledby="group" className="scroll-mt-24 bg-navy-900 py-12 text-white sm:py-16">
        <div className="container-page">
          <h2 id="group" className="text-3xl font-bold text-white">
            {t("groupTitle")}
          </h2>
          <p className="mt-2 max-w-2xl text-white/80">{t("groupText")}</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {group.map(({ key, Icon }) => (
              <li key={key} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                <Icon className="size-7 text-biss-100" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold text-white">{t(`group.${key}.name`)}</h3>
                <p className="mt-1 text-white/75">{t(`group.${key}.text`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
