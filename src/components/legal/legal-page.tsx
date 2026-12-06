import { getTranslations } from "next-intl/server";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { legal } from "@/content/legal";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/routing";
import type { ReactNode } from "react";

/** Zajednički raspored za Opšte uslove, Privatnost i Kolačiće. `extra[i]` se prikazuje ispod i-te sekcije. */
export async function LegalPage({
  doc,
  locale,
  extra = {},
}: {
  doc: keyof typeof legal;
  locale: Locale;
  extra?: Record<number, ReactNode>;
}) {
  const t = await getTranslations("legal");
  const { sections, updated } = legal[doc];
  const title = t(doc);
  return (
    <>
      <PageHeader title={title} crumbs={[{ label: title }]} locale={locale}>
        <p className="mt-2 text-sm text-muted-foreground">{t("updated", { date: formatDate(updated, locale) })}</p>
      </PageHeader>
      <div className="container-page max-w-3xl py-10 sm:py-14">
        <p className="mb-8 flex gap-2 rounded-xl bg-warn-100 p-4 text-sm font-medium text-warn-700">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {t("draft")} {locale !== "bs" && t("bsOnly")}
          </span>
        </p>
        <div lang="bs" className="space-y-8">
          {sections.map((s, i) => (
            <section key={s.heading}>
              <h2 className="mb-3 text-xl font-bold">{s.heading}</h2>
              <div className="space-y-3 leading-relaxed text-navy-800">
                {s.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {extra[i]}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
