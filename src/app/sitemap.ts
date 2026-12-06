import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getLines, getNews, getTrips } from "@/lib/data";
import { localizedUrl } from "@/lib/seo";

const STATIC: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/linije", priority: 0.9, changeFrequency: "weekly" },
  { path: "/putovanja", priority: 0.9, changeFrequency: "daily" },
  { path: "/ekskurzije", priority: 0.8, changeFrequency: "monthly" },
  { path: "/najam-autobusa", priority: 0.7, changeFrequency: "monthly" },
  { path: "/kontakt", priority: 0.7, changeFrequency: "monthly" },
  { path: "/o-nama", priority: 0.5, changeFrequency: "yearly" },
  { path: "/novosti", priority: 0.6, changeFrequency: "weekly" },
  { path: "/uslovi", priority: 0.3, changeFrequency: "yearly" },
  { path: "/privatnost", priority: 0.2, changeFrequency: "yearly" },
  { path: "/kolacici", priority: 0.2, changeFrequency: "yearly" },
];

/** Jedan unos po stranici (bs URL) s hreflang alternativama za en/de. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [lines, trips, news] = await Promise.all([getLines("bs"), getTrips("bs"), getNews("bs")]);
  const entry = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"], lastModified?: string) => ({
    url: localizedUrl("bs", path),
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l === "bs" ? "bs-BA" : l, localizedUrl(l, path)])) },
  });
  return [
    ...STATIC.map((s) => entry(s.path, s.priority, s.changeFrequency)),
    ...lines.map((l) => entry(`/linije/${l.slug}`, 0.8, "weekly")),
    ...trips.filter((t) => t.departures.length).map((t) => entry(`/putovanja/${t.slug}`, 0.8, "weekly")),
    ...news.map((n) => entry(`/novosti/${n.slug}`, 0.5, "monthly", n.date)),
  ];
}
