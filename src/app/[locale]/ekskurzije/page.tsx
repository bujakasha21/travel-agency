import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Award, CheckCircle2, ShieldCheck, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getFaq, getOffices, getSchoolTrips } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import { PageHeader, SectionHeading } from "@/components/shared/page-header";
import { JsonLd } from "@/components/shared/json-ld";
import { SchoolTripCard } from "@/components/school/school-trip-card";
import { SchoolInquiryForm } from "@/components/forms/school-inquiry-form";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/ekskurzije">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "school" });
  return pageMeta(locale, "/ekskurzije", t("title"), t("intro"));
}

export default async function SchoolPage({ params }: PageProps<"/[locale]/ekskurzije">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("school");
  const tn = await getTranslations("nav");
  const tcm = await getTranslations("common");
  const tc = await getTranslations("contact");
  const [primary, secondary, faq, offices] = await Promise.all([
    getSchoolTrips(locale, "osnovna"),
    getSchoolTrips(locale, "srednja"),
    getFaq(locale, "ekskurzije"),
    getOffices(locale),
  ]);
  const safety = t.raw("safety") as string[];
  const parents = t.raw("parents") as string[];

  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} crumbs={[{ label: tn("school") }]} locale={locale} />

      <section aria-labelledby="programs" className="container-page py-10 sm:py-14">
        <h2 id="programs" className="sr-only">
          {t("title")}
        </h2>
        <Tabs defaultValue="osnovna">
          <TabsList className="mb-6 h-12 w-full max-w-md rounded-xl bg-navy-50 p-1">
            <TabsTrigger value="osnovna" className="h-10 rounded-lg text-base">
              {t("tabPrimary")}
            </TabsTrigger>
            <TabsTrigger value="srednja" className="h-10 rounded-lg text-base">
              {t("tabSecondary")}
            </TabsTrigger>
          </TabsList>
          {(
            [
              ["osnovna", primary],
              ["srednja", secondary],
            ] as const
          ).map(([key, list]) => (
            <TabsContent key={key} value={key} forceMount className="grid gap-6 data-[state=inactive]:hidden">
              {list.map((trip) => (
                <SchoolTripCard key={trip.slug} trip={trip} />
              ))}
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <section aria-labelledby="safety" className="bg-white py-12 sm:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading id="safety" title={t("safetyTitle")} />
            <ul className="grid gap-3">
              {safety.map((s) => (
                <li key={s} className="flex gap-3">
                  <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok-700" aria-hidden="true" />
                  <span className="text-navy-800">{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid content-start gap-8">
            <div>
              <h2 className="mb-4 text-2xl font-bold">{t("licensesTitle")}</h2>
              <ul className="grid gap-2 text-navy-800">
                <li className="flex gap-3">
                  <Award className="mt-0.5 size-5 shrink-0 text-navy-700" aria-hidden="true" />
                  ISO 9001:2015 · UTA
                </li>
                {offices.map((o) => (
                  <li key={o.id} className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-navy-700" aria-hidden="true" />
                    {o.city}: {tc("license", { no: o.licenseNo })}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-4 text-2xl font-bold">{t("parentsTitle")}</h2>
              <ul className="grid gap-3">
                {parents.map((s) => (
                  <li key={s} className="flex gap-3">
                    <Users className="mt-0.5 size-5 shrink-0 text-navy-700" aria-hidden="true" />
                    <span className="text-navy-800">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="ponuda" aria-labelledby="offer" className="container-page scroll-mt-24 py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading id="offer" title={t("formTitle")} text={t("formIntro")} />
            {faq.length > 0 && (
              <>
                <h3 className="mt-8 mb-2 text-lg font-bold">{tcm("faq")}</h3>
                <Accordion type="single" collapsible className="rounded-2xl bg-white px-4 ring-1 ring-border">
                  {faq.map((f) => (
                    <AccordionItem key={f.id} value={f.id}>
                      <AccordionTrigger className="min-h-12 items-center text-base">{f.q}</AccordionTrigger>
                      <AccordionContent className="text-base text-navy-800">{f.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
                <JsonLd
                  data={{
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
                  }}
                />
              </>
            )}
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-border/60 sm:p-8">
            <SchoolInquiryForm destinations={[...primary, ...secondary].map((x) => x.title)} />
          </div>
        </div>
      </section>
    </>
  );
}
