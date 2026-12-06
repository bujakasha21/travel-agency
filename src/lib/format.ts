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

const DATE_PATTERNS = {
  long: { bs: "d. MMMM yyyy.", en: "d MMMM yyyy", de: "d. MMMM yyyy" },
  short: { bs: "d. M. yyyy.", en: "d MMM yyyy", de: "dd.MM.yyyy" },
  weekday: { bs: "EEE, d. MMM", en: "EEE d MMM", de: "EEE, d. MMM" },
  weekdayLong: { bs: "EEEE, d. MMMM yyyy.", en: "EEEE d MMMM yyyy", de: "EEEE, d. MMMM yyyy" },
  dayMonth: { bs: "d. MMM", en: "d MMM", de: "d. MMM" },
} as const;
export type DateStyle = keyof typeof DATE_PATTERNS;

export function formatDate(iso: string, locale: Locale, style: DateStyle = "long") {
  return dfFormat(parseISODate(iso), DATE_PATTERNS[style][locale], { locale: dateLocales[locale] });
}

/** Raspon datuma putovanja: bs "11.–12. dec 2026.", en "11–12 Dec 2026", de "11.–12. Dez. 2026". */
export function formatDateRange(startISO: string, days: number, locale: Locale) {
  const loc = dateLocales[locale];
  const start = parseISODate(startISO);
  const yearSuffix = locale === "bs" ? "." : "";
  if (days <= 1) return `${formatDate(startISO, locale, "weekday")} ${start.getFullYear()}${yearSuffix}`;
  const end = new Date(start);
  end.setDate(end.getDate() + days - 1);
  const dot = locale === "en" ? "" : ".";
  const endStr = `${dfFormat(end, locale === "en" ? "d MMM yyyy" : "d. MMM yyyy", { locale: loc })}${yearSuffix}`;
  if (start.getMonth() === end.getMonth()) return `${start.getDate()}${dot}–${endStr}`;
  return `${dfFormat(start, locale === "en" ? "d MMM" : "d. MMM", { locale: loc })} – ${endStr}`;
}
