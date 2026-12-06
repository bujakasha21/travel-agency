"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/routing";
import { useCurrency } from "@/components/providers/currency-provider";
import { cn } from "@/lib/utils";

const LABELS: Record<Locale, string> = { bs: "BS", en: "EN", de: "DE" };
const NAMES: Record<Locale, string> = { bs: "Bosanski", en: "English", de: "Deutsch" };

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  render,
  title,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  render: (v: T) => string;
  title?: (v: T) => string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-md bg-navy-50 p-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          title={title?.(o)}
          lang={title ? o : undefined}
          onClick={() => onChange(o)}
          className={cn(
            "min-h-9 min-w-10 rounded-lg px-2 text-xs font-semibold transition-colors",
            value === o ? "bg-white text-navy-900 shadow-sm" : "text-navy-600 hover:text-navy-900",
          )}
        >
          {render(o)}
        </button>
      ))}
    </div>
  );
}

export function LanguageSwitcher() {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [, startTransition] = useTransition();
  return (
    <Segmented
      label={t("language")}
      value={locale}
      options={locales}
      render={(l) => LABELS[l]}
      title={(l) => NAMES[l]}
      onChange={(l) => startTransition(() => router.replace(pathname, { locale: l, scroll: false }))}
    />
  );
}

export function CurrencySwitcher() {
  const t = useTranslations("common");
  const { currency, setCurrency } = useCurrency();
  return (
    <Segmented
      label={t("currency")}
      value={currency}
      options={["KM", "EUR"] as const}
      render={(c) => c}
      onChange={setCurrency}
    />
  );
}
