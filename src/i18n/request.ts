import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";
import bs from "../../messages/bs.json";

type Messages = Record<string, unknown>;

/** Ako prijevod nekog ključa fali, koristi se bosanski. */
function mergeDeep(base: Messages, override: Messages): Messages {
  const out: Messages = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const baseValue = base[key];
    out[key] =
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      baseValue &&
      typeof baseValue === "object"
        ? mergeDeep(baseValue as Messages, value as Messages)
        : value;
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const own = locale === "bs" ? bs : (await import(`../../messages/${locale}.json`)).default;
  return {
    locale,
    messages: locale === "bs" ? bs : mergeDeep(bs, own),
    timeZone: "Europe/Sarajevo",
  };
});
