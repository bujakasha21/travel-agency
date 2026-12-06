import { format as dfFormat } from "date-fns";
import { bs as bsLocale, de as deLocale, enGB } from "date-fns/locale";
import { EUR_RATE } from "./site";
import type { Locale } from "@/i18n/routing";

export type Currency = "KM" | "EUR";

const numberLocale: Record<Locale, string> = { bs: "bs-BA", en: "en-GB", de: "de-DE" };
export const dateLocales = { bs: bsLocale, en: enGB, de: deLocale } as const;

export function toCurrency(amountKM: number, currency: Currency) {
  return currency === "EUR" ? amountKM / EUR_RATE : amountKM;
}

/** 69 → "69 KM", u EUR "35,28 €" (EUR uvijek s centima jer je preračunat). */
export function formatPrice(amountKM: number, currency: Currency, locale: Locale) {
  const value = toCurrency(amountKM, currency);
  const isWhole = Number.isInteger(value);
  const n = new Intl.NumberFormat(numberLocale[locale], {
    minimumFractionDigits: currency === "EUR" || !isWhole ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
  return currency === "EUR" ? `${n} €` : `${n} KM`;
}

export function formatNumber(n: number, locale: Locale) {
  return new Intl.NumberFormat(numberLocale[locale]).format(n);
}

/** Datum iz "YYYY-MM-DD" bez pomjeranja zbog vremenske zone. */
export function parseISODate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDate(iso: string, locale: Locale, pattern = "d. MMMM yyyy.") {
  const p =
    locale === "en" ? pattern.replace("d. MMMM yyyy.", "d MMMM yyyy").replace("d. MMM", "d MMM") : pattern;
  return dfFormat(parseISODate(iso), p, { locale: dateLocales[locale] });
}

/** "11.–12. 12. 2026." za višednevna putovanja. */
export function formatDateRange(startISO: string, days: number, locale: Locale) {
  const start = parseISODate(startISO);
  if (days <= 1) return formatDate(startISO, locale, "EEE, d. MMM yyyy.");
  const end = new Date(start);
  end.setDate(end.getDate() + days - 1);
  const loc = dateLocales[locale];
  if (locale === "en") {
    const sameMonth = start.getMonth() === end.getMonth();
    return sameMonth
      ? `${dfFormat(start, "d", { locale: loc })}–${dfFormat(end, "d MMM yyyy", { locale: loc })}`
      : `${dfFormat(start, "d MMM", { locale: loc })} – ${dfFormat(end, "d MMM yyyy", { locale: loc })}`;
  }
  const sameMonth = start.getMonth() === end.getMonth();
  return sameMonth
    ? `${dfFormat(start, "d.", { locale: loc })}–${dfFormat(end, "d. MMM yyyy.", { locale: loc })}`
    : `${dfFormat(start, "d. MMM", { locale: loc })} – ${dfFormat(end, "d. MMM yyyy.", { locale: loc })}`;
}
