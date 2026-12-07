import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Kaushan_Script, Montserrat, Work_Sans } from "next/font/google";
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

// Work Sans za tekst, Montserrat za naslove, Kaushan Script samo za slogan "Putovanja koja se pamte"
const workSans = Work_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-work", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin", "latin-ext"], variable: "--font-montserrat", weight: ["600", "700", "800"], style: ["normal", "italic"], display: "swap" });
const script = Kaushan_Script({ subsets: ["latin", "latin-ext"], variable: "--font-kaushan", weight: "400", display: "swap" });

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
    <html lang={locale} className={`${workSans.variable} ${montserrat.variable} ${script.variable}`} suppressHydrationWarning>
      <head>
        {/* Probne varijante oblika (odluka 73): ?stil=oblo | ?stil=koso | ?stil=ostro, pamti se po tabu (sessionStorage) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=new URLSearchParams(location.search).get("stil");if(s)sessionStorage.setItem("stil",s);s=sessionStorage.getItem("stil");if(s&&s!=="ostro")document.documentElement.dataset.stil=s}catch(e){}`,
          }}
        />
      </head>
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
