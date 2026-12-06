import "server-only";
import { z } from "zod";
import { lines as rawLines } from "@/content/lines";
import { trips as rawTrips } from "@/content/trips";
import { schoolTrips as rawSchoolTrips } from "@/content/school-trips";
import { offices as rawOffices } from "@/content/offices";
import {
  faq as rawFaq,
  news as rawNews,
  reviews as rawReviews,
  fleet as rawFleet,
  googleRating,
} from "@/content/misc";
import {
  busLineSchema,
  busTypeSchema,
  faqSchema,
  newsSchema,
  officeSchema,
  reviewSchema,
  schoolTripSchema,
  tripSchema,
  type BusLine,
  type Departure,
  type L10n,
  type L10nList,
  type Office,
  type SchoolTrip,
  type Trip,
  type TripCategory,
} from "./schemas";
import type { Locale } from "@/i18n/routing";
import { lineRunsOn, normalize, todayISO, upcomingLineDates, type Direction } from "./schedule";

export { lineRunsOn, normalize, todayISO, upcomingLineDates, weekdayOf, type Direction } from "./schedule";

/*
 * JEDINI ulaz u podatke. Komponente nikad ne uvoze src/content direktno.
 * Kad dođe Payload CMS, mijenja se samo implementacija ovih funkcija (potpisi ostaju).
 * Sve funkcije su async da bi zamjena za CMS/bazu bila bez diranja UI-ja.
 */

/* ------------------------------ Validacija pri učitavanju ------------------------------ */

const lines = z.array(busLineSchema).parse(rawLines);
const trips = z.array(tripSchema).parse(rawTrips);
const schoolTrips = z.array(schoolTripSchema).parse(rawSchoolTrips);
const offices = z.array(officeSchema).parse(rawOffices);
const faq = z.array(faqSchema).parse(rawFaq);
const news = z.array(newsSchema).parse(rawNews);
const reviews = z.array(reviewSchema).parse(rawReviews);
const fleet = z.array(busTypeSchema).parse(rawFleet);

/* ---------------------------------- Lokalizacija ---------------------------------- */

export const tr = (v: L10n, locale: Locale) => v[locale] || v.bs;
export const trList = (v: L10nList, locale: Locale) => (v[locale]?.length ? v[locale]! : v.bs);

/* ---------------------------------- Poslovnice ---------------------------------- */

export type OfficeDTO = Omit<Office, "phones"> & { phones: { label: string; number: string }[] };

export async function getOffices(locale: Locale): Promise<OfficeDTO[]> {
  return offices.map((o) => ({
    ...o,
    phones: o.phones.map((p) => ({ label: tr(p.label, locale), number: p.number })),
  }));
}

/* ---------------------------------- Linije ---------------------------------- */

export type LineDTO = Omit<BusLine, "discounts" | "baggage" | "faq"> & {
  discounts: {
    label: string;
    percent: number;
    condition: string;
    appliesTo: "oneWay" | "return" | "both";
    passenger?: "children" | "seniors" | "students";
  }[];
  baggage: string[];
  faq: { q: string; a: string }[];
};

function localizeLine(l: BusLine, locale: Locale): LineDTO {
  return {
    ...l,
    discounts: l.discounts.map((d) => ({
      ...d,
      label: tr(d.label, locale),
      condition: tr(d.condition, locale),
    })),
    baggage: trList(l.baggage, locale),
    faq: l.faq.map((f) => ({ q: tr(f.q, locale), a: tr(f.a, locale) })),
  };
}

export async function getLines(locale: Locale, type?: "domestic" | "international"): Promise<LineDTO[]> {
  return lines.filter((l) => !type || l.type === type).map((l) => localizeLine(l, locale));
}

export async function getLine(slug: string, locale: Locale): Promise<LineDTO | null> {
  const l = lines.find((x) => x.slug === slug);
  return l ? localizeLine(l, locale) : null;
}

export type LineMatch = {
  line: LineDTO;
  direction: Direction;
  fromStop: string;
  toStop: string;
  /** Vrijeme polaska sa stanice ukrcaja */
  departureTime: string | null;
  arrivalTime: string | null;
  /** Ako je zadan datum: vozi li tog dana */
  runsOnDate?: boolean;
  nextDates: string[];
};

function stopMatches(stopName: string, q: string, line: BusLine) {
  const n = normalize(stopName);
  const nq = normalize(q);
  if (!nq) return false;
  if (n.includes(nq) || nq === n.split(" (")[0]) return true;
  // aliasi (npr. "Wien" → Beč, "Njemačka" → Frankfurt) važe samo za krajnju destinaciju linije
  return normalize(stopName) === normalize(line.to) && line.aliases.some((a) => normalize(a).includes(nq));
}

/**
 * Pretraga linija: od / do (bilo koja stanica, i u povratnom smjeru) i opciono datum.
 * Prazno "od" ili "do" = sve linije koje odgovaraju drugom polju.
 */
export async function searchLines(
  from: string | undefined,
  to: string | undefined,
  date: string | undefined,
  locale: Locale,
): Promise<LineMatch[]> {
  const results: LineMatch[] = [];
  const f = from?.trim() ?? "";
  const t = to?.trim() ?? "";

  for (const line of lines) {
    for (const direction of ["outbound", "inbound"] as const) {
      const ordered = direction === "outbound" ? line.stops : [...line.stops].reverse();
      const timeKey = direction === "outbound" ? "timeOutbound" : "timeInbound";
      const served = ordered.filter((s) => s[timeKey] !== null && !s.isBorder);
      const last = served.length - 1;
      const fromIdx = f ? served.findIndex((s, i) => i < last && stopMatches(s.name, f, line)) : 0;
      if (fromIdx < 0) continue;
      const toIdx = t
        ? served.findIndex((s, i) => i > fromIdx && stopMatches(s.name, t, line))
        : last;
      if (toIdx < 0) continue;
      // Bez "od" a sa "do": samo smjer u kojem je "do" iza polazne stanice — već osigurano.
      // Bez oba polja: samo polazni smjer, da lista ne bude duplirana.
      if (!f && !t && direction === "inbound") continue;
      const fromStop = served[fromIdx];
      const toStop = served[toIdx];
      const localized = localizeLine(line, locale);
      results.push({
        line: localized,
        direction,
        fromStop: fromStop.name,
        toStop: toStop.name,
        departureTime: fromStop[timeKey],
        arrivalTime: toStop[timeKey],
        runsOnDate: date ? lineRunsOn(line, direction, date) : undefined,
        nextDates: upcomingLineDates(line, direction, 5, date && date > todayISO() ? date : todayISO()),
      });
    }
  }
  // Linije koje voze na traženi datum prve, pa popularne
  return results.sort(
    (a, b) =>
      Number(b.runsOnDate ?? 0) - Number(a.runsOnDate ?? 0) ||
      Number(b.line.popular) - Number(a.line.popular),
  );
}

/** Sva mjesta (stanice + aliasi) za autocomplete u pretrazi. */
export async function getPlaces(): Promise<string[]> {
  const set = new Set<string>();
  for (const l of lines) for (const s of l.stops) if (!s.isBorder) set.add(s.name);
  return [...set].sort((a, b) => a.localeCompare(b, "bs"));
}

/* ---------------------------------- Putovanja ---------------------------------- */

type TripLike = Trip | SchoolTrip;

export type TripDTO = {
  slug: string;
  kind: "trip" | "school";
  category?: TripCategory;
  level?: "osnovna" | "srednja";
  grades?: string;
  priceOnRequest: boolean;
  title: string;
  summary: string;
  description?: string;
  months: number[];
  destinations: string[];
  durationDays: number;
  nights: number;
  /** Samo budući termini, sortirani */
  departures: Departure[];
  nextDeparture: Departure | null;
  pickupPoints: Trip["pickupPoints"];
  priceFrom: number | null;
  prices: { key: string; label: string; amount: number }[];
  included: string[];
  excluded: string[];
  program: { day: number; title: string; description: string }[];
  documents: string;
  minPassengers: number;
  depositPercent: number;
  balanceDaysBefore: number;
  cancellation: Trip["cancellation"];
  images: { src: string; alt: string }[];
  badges: Trip["badges"];
  featured: boolean;
  safetyNotes?: string[];
};

function localizeTrip(t: TripLike, locale: Locale, today = todayISO()): TripDTO {
  const departures = t.departures.filter((d) => d.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const isSchool = "level" in t;
  const minPrice = t.prices.length
    ? Math.min(...t.prices.filter((p) => p.key !== "single").map((p) => p.amount))
    : null;
  return {
    slug: t.slug,
    kind: isSchool ? "school" : "trip",
    category: isSchool ? undefined : t.category,
    level: isSchool ? t.level : undefined,
    grades: isSchool ? t.grades : undefined,
    priceOnRequest: isSchool ? t.priceOnRequest : false,
    title: tr(t.title, locale),
    summary: tr(t.summary, locale),
    description: t.description ? tr(t.description, locale) : undefined,
    months: t.months,
    destinations: t.destinations,
    durationDays: t.durationDays,
    nights: t.nights,
    departures,
    nextDeparture: departures.find((d) => d.status !== "soldout") ?? departures[0] ?? null,
    pickupPoints: t.pickupPoints,
    priceFrom: t.priceFrom ?? minPrice,
    prices: t.prices.map((p) => ({ key: p.key, label: tr(p.label, locale), amount: p.amount })),
    included: trList(t.included, locale),
    excluded: trList(t.excluded, locale),
    program: [...t.program]
      .sort((a, b) => a.day - b.day)
      .map((p) => ({ day: p.day, title: tr(p.title, locale), description: tr(p.description, locale) })),
    documents: tr(t.documents, locale),
    minPassengers: t.minPassengers,
    depositPercent: t.depositPercent,
    balanceDaysBefore: t.balanceDaysBefore,
    cancellation: [...t.cancellation].sort((a, b) => b.daysBefore - a.daysBefore),
    images: t.images.map((i) => ({ src: i.src, alt: tr(i.alt, locale) })),
    badges: t.badges,
    featured: t.featured,
    safetyNotes: isSchool ? trList(t.safetyNotes, locale) : undefined,
  };
}

export async function getTrips(locale: Locale): Promise<TripDTO[]> {
  return trips.map((t) => localizeTrip(t, locale));
}

export async function getTrip(slug: string, locale: Locale): Promise<TripDTO | null> {
  const t = trips.find((x) => x.slug === slug);
  return t ? localizeTrip(t, locale) : null;
}

export const tripFiltersSchema = z.object({
  q: z.string().optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  category: z.array(z.string()).optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  duration: z.enum(["1", "2-3", "4+"]).optional(),
  pickup: z.string().optional(),
  sort: z.enum(["date", "price-asc", "price-desc"]).optional(),
});
export type TripFilters = z.infer<typeof tripFiltersSchema>;

export async function searchTrips(filters: TripFilters, locale: Locale): Promise<TripDTO[]> {
  const all = await getTrips(locale);
  const q = filters.q ? normalize(filters.q) : "";
  const result = all.filter((t) => {
    if (q) {
      const hay = normalize(
        [
          t.title,
          t.summary,
          t.destinations.join(" "),
          t.category ?? "",
          t.category === "nova-godina" ? "nova godina docek" : "",
        ].join(" "),
      );
      // svaka riječ upita mora se pojaviti (npr. "advent zagreb")
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    if (filters.month && !t.months.includes(filters.month)) return false;
    if (filters.category?.length && (!t.category || !filters.category.includes(t.category))) return false;
    if (filters.minPrice !== undefined && (t.priceFrom ?? 0) < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && (t.priceFrom ?? Infinity) > filters.maxPrice) return false;
    if (filters.duration === "1" && t.durationDays !== 1) return false;
    if (filters.duration === "2-3" && (t.durationDays < 2 || t.durationDays > 3)) return false;
    if (filters.duration === "4+" && t.durationDays < 4) return false;
    if (filters.pickup && !t.pickupPoints.some((p) => normalize(p.city) === normalize(filters.pickup!)))
      return false;
    return true;
  });
  const sort = filters.sort ?? "date";
  return result.sort((a, b) => {
    if (sort === "price-asc") return (a.priceFrom ?? 0) - (b.priceFrom ?? 0);
    if (sort === "price-desc") return (b.priceFrom ?? 0) - (a.priceFrom ?? 0);
    const da = a.nextDeparture?.date ?? "9999";
    const db = b.nextDeparture?.date ?? "9999";
    return da.localeCompare(db);
  });
}

/** Za filtere: raspon cijena i polazni gradovi. */
export async function getTripFacets() {
  const prices = trips.map((t) => t.priceFrom ?? Math.min(...t.prices.map((p) => p.amount)));
  const pickups = new Set<string>();
  for (const t of trips) for (const p of t.pickupPoints) pickups.add(p.city);
  return {
    minPrice: Math.floor(Math.min(...prices) / 10) * 10,
    maxPrice: Math.ceil(Math.max(...prices) / 50) * 50,
    pickups: [...pickups],
    months: [...new Set(trips.flatMap((t) => t.months))].sort((a, b) => a - b),
  };
}

export async function getSimilarTrips(slug: string, locale: Locale, limit = 3): Promise<TripDTO[]> {
  const all = await getTrips(locale);
  const current = all.find((t) => t.slug === slug);
  if (!current) return [];
  return all
    .filter((t) => t.slug !== slug)
    .map((t) => ({
      t,
      score:
        (t.category === current.category ? 3 : 0) +
        t.months.filter((m) => current.months.includes(m)).length +
        t.destinations.filter((d) => current.destinations.includes(d)).length * 2,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.t);
}

/* ---------------------------------- Ekskurzije ---------------------------------- */

export async function getSchoolTrips(locale: Locale, level?: "osnovna" | "srednja"): Promise<TripDTO[]> {
  return schoolTrips.filter((s) => !level || s.level === level).map((s) => localizeTrip(s, locale));
}

/* ---------------------------------- Ostalo ---------------------------------- */

export async function getFaq(locale: Locale, topic?: string) {
  return faq
    .filter((f) => !topic || f.topic === topic)
    .map((f) => ({ id: f.id, topic: f.topic, q: tr(f.q, locale), a: tr(f.a, locale) }));
}

export type NewsDTO = {
  slug: string;
  date: string;
  category: "linije" | "ponude" | "firma";
  title: string;
  excerpt: string;
  body: string[];
  image: { src: string; alt: string };
};

export async function getNews(locale: Locale, category?: string): Promise<NewsDTO[]> {
  return news
    .filter((n) => !category || n.category === category)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((n) => ({
      slug: n.slug,
      date: n.date,
      category: n.category,
      title: tr(n.title, locale),
      excerpt: tr(n.excerpt, locale),
      body: trList(n.body, locale),
      image: { src: n.image.src, alt: tr(n.image.alt, locale) },
    }));
}

export async function getNewsPost(slug: string, locale: Locale) {
  return (await getNews(locale)).find((n) => n.slug === slug) ?? null;
}

export async function getReviews() {
  return { reviews: [...reviews].sort((a, b) => b.date.localeCompare(a.date)), ...googleRating };
}

export async function getFleet(locale: Locale) {
  return fleet.map((b) => ({ ...b, image: { src: b.image.src, alt: tr(b.image.alt, locale) } }));
}

/** Opšti uslovi plaćanja i otkaza (za pravne stranice i AI asistenta). */
export async function getPolicy() {
  const t = trips[0];
  return {
    depositPercent: t.depositPercent,
    balanceDaysBefore: t.balanceDaysBefore,
    minPassengers: t.minPassengers,
    cancellation: [...t.cancellation].sort((a, b) => b.daysBefore - a.daysBefore),
    insurancePerDayKM: 2,
  };
}
