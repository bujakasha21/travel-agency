import { defineRouting } from "next-intl/routing";

export const locales = ["bs", "en"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "bs",
  // Bosanski bez prefiksa (/linije), engleski s prefiksom (/en/linije). Njemački izbačen na zahtjev (odluka 59).
  localePrefix: "as-needed",
  // Jezik se bira samo URL-om; automatsko prebacivanje po browseru zbunjuje posjetioce iz dijaspore
  localeDetection: false,
});
