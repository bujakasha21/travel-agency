import { defineRouting } from "next-intl/routing";

export const locales = ["bs", "en", "de"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "bs",
  // Bosanski bez prefiksa (/linije), ostali s prefiksom (/en/linije, /de/linije)
  localePrefix: "as-needed",
  // Jezik se bira samo URL-om; automatsko prebacivanje po browseru zbunjuje posjetioce iz dijaspore
  localeDetection: false,
});
