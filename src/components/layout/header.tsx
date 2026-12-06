import { getLocale, getTranslations } from "next-intl/server";
import { Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getOffices } from "@/lib/data";
import { telHref, viberHref } from "@/lib/phone";
import type { Locale } from "@/i18n/routing";
import { Logo } from "./logo";
import { mainNav } from "./nav-items";
import { NavLink } from "./nav-link";
import { MobileNav } from "./mobile-nav";
import { CurrencySwitcher, LanguageSwitcher } from "./locale-currency";
import { ViberIcon } from "@/components/shared/icons";

export async function Header() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("nav");
  const tcm = await getTranslations("common");
  const th = await getTranslations("header");
  const offices = await getOffices(locale);
  const main = offices.find((o) => o.id === "sarajevo") ?? offices[0];

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-white/90 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
      <div className="container-page flex h-16 items-center gap-4 lg:h-[4.5rem]">
        <Link href="/" className="-m-1 rounded-xl p-1">
          <Logo />
          <span className="sr-only"> — {tcm("home")}</span>
        </Link>

        <nav aria-label={t("mainNav")} className="ml-6 hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href}>{t(item.key)}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto hidden items-center gap-2 xl:flex">
          <LanguageSwitcher />
          <CurrencySwitcher />
        </div>

        <div className="ml-auto flex items-center gap-1 xl:ml-2">
          <a
            href={telHref(main.phones[0].number)}
            className="hidden min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-navy-900 hover:bg-navy-50 md:inline-flex"
          >
            <Phone className="size-4 text-biss-600" aria-hidden="true" />
            <span className="sr-only">{th("callUs")}: </span>
            {main.phones[0].number}
          </a>
          <a
            href={viberHref(main.viber)}
            className="inline-flex size-11 items-center justify-center rounded-xl text-[#7360f2] hover:bg-navy-50"
            aria-label={`${th("viberUs")} ${main.viber}`}
          >
            <ViberIcon className="size-5" />
          </a>
          <a
            href={telHref(main.phones[0].number)}
            className="inline-flex size-11 items-center justify-center rounded-xl text-navy-900 hover:bg-navy-50 md:hidden"
            aria-label={`${th("callUs")} ${main.phones[0].number}`}
          >
            <Phone className="size-5" aria-hidden="true" />
          </a>
          <MobileNav
            offices={offices.map((o) => ({ city: o.city, phone: o.phones[0].number, viber: o.viber }))}
          />
        </div>
      </div>
    </header>
  );
}
