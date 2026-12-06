"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { formatPrice, type Currency } from "@/lib/format";
import { readStorage, writeStorage } from "@/lib/storage";
import type { Locale } from "@/i18n/routing";

const KEY = "bt-currency";
const CurrencyContext = createContext<{ currency: Currency; setCurrency: (c: Currency) => void }>({
  currency: "KM",
  setCurrency: () => {},
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setState] = useState<Currency>("KM");

  useEffect(() => {
    const saved = readStorage<Currency>(KEY, "KM");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- čitanje iz localStorage tek nakon hidracije
    if (saved === "EUR") setState("EUR");
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setState(c);
    writeStorage(KEY, c);
  }, []);

  return <CurrencyContext.Provider value={{ currency, setCurrency }}>{children}</CurrencyContext.Provider>;
}

export const useCurrency = () => useContext(CurrencyContext);

/** Formatira iznos u KM u izabranu valutu. Cijene u podacima su uvijek u KM. */
export function usePriceFormatter() {
  const { currency } = useCurrency();
  const locale = useLocale() as Locale;
  return useCallback((km: number) => formatPrice(km, currency, locale), [currency, locale]);
}

export function Price({ km, className }: { km: number; className?: string }) {
  const format = usePriceFormatter();
  return (
    <span className={className} suppressHydrationWarning>
      {format(km)}
    </span>
  );
}
