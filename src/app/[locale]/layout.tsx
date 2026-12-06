import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { site } from "@/lib/site";
import { ogImage } from "@/lib/seo";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DemoBanner } from "@/components/layout/demo-banner";
import { CookieBanner } from "@/components/layout/cookie-banner";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { CurrencyProvider } from "@/components/providers/currency-provider";
import { Toaster } from "@/components/ui/sonner";

// Archivo (varijabilna širina): tijelo normalno, naslovi suženi kao natpisi na stanicama.
const archivo = Archivo({ subsets: ["latin", "latin-ext"], variable: "--font-archivo", axes: ["wdth"], display: "swap" });
// Vremena polazaka i cijene: monospace, kao na karti i peronskoj tabli.
const plexMono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-plex-mono", weight: ["400", "500", "600"], display: "swap" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: "#c41e26", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(site.url),
    title: { default: `${t("siteName")} — ${t("tagline")}`, template: `%s | ${t("siteName")}` },
    description: t("defaultDescription"),
    applicationName: site.name,
    openGraph: { siteName: site.name, type: "website", locale, images: [{ url: ogImage(t("siteName")), width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
    robots: site.demoData ? { index: false, follow: false } : undefined,
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });

  return (
    <html lang={locale} className={`${archivo.variable} ${plexMono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <CurrencyProvider>
            <a
              href="#main"
              className="sr-only z-[60] rounded-md bg-navy-900 px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
            >
              {t("skipToContent")}
            </a>
            <DemoBanner />
            <Header />
            <main id="main" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <Footer />
            <ChatLauncher />
            <CookieBanner />
            <Toaster position="top-center" />
          </CurrencyProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
