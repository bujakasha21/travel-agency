"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Menu, Phone, Heart, Newspaper, Info } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link } from "@/i18n/navigation";
import { telHref, viberHref } from "@/lib/phone";
import { mainNav } from "./nav-items";
import { NavLink } from "./nav-link";
import { CurrencySwitcher, LanguageSwitcher } from "./locale-currency";
import { Logo } from "./logo";
import { ViberIcon } from "@/components/shared/icons";

type OfficeContact = { city: string; phone: string; viber: string };

export function MobileNav({ offices }: { offices: OfficeContact[] }) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="inline-flex size-11 items-center justify-center rounded-xl text-navy-900 hover:bg-navy-50 lg:hidden"
        aria-label={t("openMenu")}
      >
        <Menu className="size-6" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="flex w-[88vw] max-w-sm flex-col gap-0 overflow-y-auto p-0">
        <SheetHeader className="border-b p-4">
          <SheetTitle>
            <Logo />
          </SheetTitle>
          <SheetDescription className="sr-only">{t("menu")}</SheetDescription>
        </SheetHeader>
        <nav
          aria-label={t("mainNav")}
          className="p-3"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
        >
          <ul className="flex flex-col">
            {mainNav.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className="w-full text-lg">
                  {t(item.key)}
                </NavLink>
              </li>
            ))}
          </ul>
          <ul className="mt-2 flex flex-col border-t pt-2">
            {[
              { href: "/o-nama", label: t("about"), Icon: Info },
              { href: "/novosti", label: t("news"), Icon: Newspaper },
              { href: "/sacuvano", label: t("saved"), Icon: Heart },
            ].map(({ href, label, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-navy-800 hover:bg-navy-50"
                >
                  <Icon className="size-4 text-navy-600" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-3 border-t p-4">
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitcher />
            <CurrencySwitcher />
          </div>
        </div>
        <div className="mt-auto space-y-2 bg-sand-100 p-4">
          {offices.map((o) => (
            <div key={o.city} className="flex items-center gap-2">
              <span className="w-20 text-sm font-semibold text-navy-900">{o.city}</span>
              <a
                href={telHref(o.phone)}
                className="inline-flex min-h-11 flex-1 items-center gap-2 rounded-xl bg-white px-3 text-sm font-medium shadow-sm"
              >
                <Phone className="size-4 text-biss-600" aria-hidden="true" />
                {o.phone}
              </a>
              <a
                href={viberHref(o.viber)}
                className="inline-flex size-11 items-center justify-center rounded-xl bg-white text-[#7360f2] shadow-sm"
                aria-label={`${tc("viber")} ${o.city}`}
              >
                <ViberIcon className="size-5" />
              </a>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
