import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { LegalPage } from "@/components/legal/legal-page";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/kolacici">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal" });
  return pageMeta(locale, "/kolacici", t("cookies"), t("cookiesDescription"));
}

export default async function CookiesPage({ params }: PageProps<"/[locale]/kolacici">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalPage doc="cookies" locale={locale as Locale} />;
}
