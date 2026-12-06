import type { Metadata } from "next";
import { locales } from "@/i18n/routing";
import { site } from "./site";

/** Puni URL za jezik: bs bez prefiksa, en/de s prefiksom. */
export function localizedUrl(locale: string, path: string) {
  const clean = path === "/" ? "" : path;
  return `${site.url}${locale === "bs" ? "" : `/${locale}`}${clean}` || site.url;
}

/** canonical + hreflang (bs, en, de, x-default) za stranicu. */
export function alternates(locale: string, path: string): Metadata["alternates"] {
  return {
    canonical: localizedUrl(locale, path),
    languages: {
      ...Object.fromEntries(locales.map((l) => [l === "bs" ? "bs-BA" : l, localizedUrl(l, path)])),
      "x-default": localizedUrl("bs", path),
    },
  };
}

/** Zajednički metadata blok za podstranice. */
export function pageMeta(locale: string, path: string, title: string, description: string, image?: string): Metadata {
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: { title, description, url: localizedUrl(locale, path), images: image ? [{ url: image, width: 1200, height: 630 }] : undefined },
  };
}
