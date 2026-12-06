import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getPolicy } from "@/lib/data";
import { LegalPage } from "@/components/legal/legal-page";
import { CancellationTable } from "@/components/trips/cancellation-table";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/uslovi">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal" });
  return pageMeta(locale, "/uslovi", t("terms"), t("termsDescription"));
}

export default async function TermsPage({ params }: PageProps<"/[locale]/uslovi">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const policy = await getPolicy();
  return (
    <LegalPage
      doc="terms"
      locale={locale as Locale}
      extra={{ 3: <div className="mt-4"><CancellationTable rules={policy.cancellation} /></div> }}
    />
  );
}
