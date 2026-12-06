import { z } from "zod";

/**
 * Zod sheme za sav sadržaj. Demo podaci u src/content/*.ts se validiraju pri učitavanju
 * (src/lib/data.ts), pa greška u podacima puca odmah pri buildu, a ne u produkciji.
 * Kad dođe Payload CMS, kolekcije se prave po ovim shemama.
 */

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Datum mora biti YYYY-MM-DD");
const time = z.string().regex(/^\d{2}:\d{2}$/, "Vrijeme mora biti HH:MM");

/** Tekst po jeziku. Bosanski je obavezan, ostalo pada na bosanski ako fali. */
export const l10n = z.object({ bs: z.string().min(1), en: z.string().optional(), de: z.string().optional() });
export type L10n = z.infer<typeof l10n>;

/** Lista po jeziku (npr. "uključeno"). */
export const l10nList = z.object({
  bs: z.array(z.string()).min(1),
  en: z.array(z.string()).optional(),
  de: z.array(z.string()).optional(),
});
export type L10nList = z.infer<typeof l10nList>;

export const weekday = z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
export type Weekday = z.infer<typeof weekday>;

export const coords = z.tuple([z.number(), z.number()]);

/* ---------------------------------- Poslovnice ---------------------------------- */

export const officeSchema = z.object({
  id: z.string(),
  city: z.string(),
  address: z.string(),
  postalCode: z.string(),
  hours: z.record(weekday, z.object({ open: time, close: time }).nullable()),
  phones: z.array(z.object({ label: l10n, number: z.string() })).min(1),
  viber: z.string(),
  whatsapp: z.string().optional(),
  email: z.email(),
  coords,
  licenseNo: z.string(),
  /** Za koje teme je ova poslovnica prva adresa ("koga zvati za šta"). */
  handles: z.array(z.enum(["ticket", "trip", "school", "rental", "complaint"])),
});
export type Office = z.infer<typeof officeSchema>;

/* ---------------------------------- Linije ---------------------------------- */

export const lineStopSchema = z.object({
  name: z.string(),
  country: z.string().length(2), // ISO 3166-1 alpha-2, npr. "BA", "DE"
  /** null = autobus ne staje u tom smjeru */
  timeOutbound: time.nullable(),
  timeInbound: time.nullable(),
  /** +1 ako je stanica sljedeći dan u odnosu na polazak */
  dayOffsetOutbound: z.number().int().min(0).default(0),
  dayOffsetInbound: z.number().int().min(0).default(0),
  isBorder: z.boolean().default(false),
  coords,
});

export const directionSchema = z.object({
  days: z.array(weekday).min(1),
  departureTime: time,
  /** Grad iz kojeg kreće ovaj smjer */
  from: z.string(),
});

export const busLineSchema = z.object({
  slug: z.string(),
  type: z.enum(["domestic", "international"]),
  from: z.string(),
  to: z.string(),
  /** Alternativni nazivi za pretragu (npr. "Goteborg", "Göteborg") */
  aliases: z.array(z.string()).default([]),
  countries: z.array(z.string().length(2)),
  outbound: directionSchema,
  inbound: directionSchema,
  stops: z.array(lineStopSchema).min(2),
  durationHours: z.number().positive(),
  prices: z.object({ oneWay: z.number().positive(), return: z.number().positive() }),
  discounts: z.array(
    z.object({
      label: l10n,
      percent: z.number().min(0).max(100),
      condition: l10n,
      /** Na šta se popust odnosi (za izračun ukupne cijene u formi) */
      appliesTo: z.enum(["oneWay", "return", "both"]),
      passenger: z.enum(["children", "seniors", "students"]).optional(),
    }),
  ),
  baggage: l10nList,
  returnValidityDays: z.number().int().positive(),
  bookingWindowDays: z.number().int().positive(),
  amenities: z.array(z.enum(["wifi", "wc", "ac", "usb", "tv", "reclining", "coffee", "luggage"])),
  partnerLinks: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
  faq: z.array(z.object({ q: l10n, a: l10n })).default([]),
  popular: z.boolean().default(false),
  /** true = vozni red i cijene još nisu potvrđeni s Bissom */
  unverified: z.boolean().default(true),
});
export type BusLine = z.infer<typeof busLineSchema>;
export type LineStop = z.infer<typeof lineStopSchema>;

/* ---------------------------------- Putovanja ---------------------------------- */

export const tripCategory = z.enum(["advent", "shopping", "nova-godina", "ljeto", "vikend", "visednevno"]);
export type TripCategory = z.infer<typeof tripCategory>;

export const departureSchema = z.object({
  date: isoDate,
  seatsTotal: z.number().int().positive(),
  seatsLeft: z.number().int().min(0),
  status: z.enum(["open", "confirmed", "soldout"]),
});
export type Departure = z.infer<typeof departureSchema>;

export const imageSchema = z.object({ src: z.url(), alt: l10n });

const tripBase = z.object({
  slug: z.string(),
  title: l10n,
  summary: l10n,
  description: l10n.optional(),
  months: z.array(z.number().int().min(1).max(12)).min(1),
  destinations: z.array(z.string()).min(1),
  durationDays: z.number().int().positive(),
  nights: z.number().int().min(0),
  departures: z.array(departureSchema),
  pickupPoints: z.array(z.object({ city: z.string(), time, place: z.string().optional() })),
  priceFrom: z.number().positive().optional(),
  prices: z.array(z.object({ label: l10n, amount: z.number().positive(), key: z.string() })),
  included: l10nList,
  excluded: l10nList,
  program: z.array(z.object({ day: z.number().int().positive(), title: l10n, description: l10n })).min(1),
  documents: l10n,
  minPassengers: z.number().int().positive().default(40),
  depositPercent: z.number().min(0).max(100).default(40),
  /** Ostatak se plaća najkasnije X dana prije polaska */
  balanceDaysBefore: z.number().int().default(7),
  cancellation: z.array(
    z.object({ daysBefore: z.number().int().min(0), percent: z.number().min(0).max(100) }),
  ),
  images: z.array(imageSchema).min(1),
  badges: z.array(z.enum(["hot", "novo", "posljednja-mjesta"])).default([]),
  featured: z.boolean().default(false),
});

export const tripSchema = tripBase.extend({ category: tripCategory });
export type Trip = z.infer<typeof tripSchema>;

export const schoolTripSchema = tripBase.extend({
  level: z.enum(["osnovna", "srednja"]),
  grades: z.string(),
  priceOnRequest: z.boolean().default(true),
  safetyNotes: l10nList,
});
export type SchoolTrip = z.infer<typeof schoolTripSchema>;

/* ---------------------------------- Ostalo ---------------------------------- */

export const faqSchema = z.object({
  id: z.string(),
  topic: z.enum(["karte", "putovanja", "ekskurzije", "placanje", "prtljag", "opste"]),
  q: l10n,
  a: l10n,
});
export type FaqItem = z.infer<typeof faqSchema>;

export const newsSchema = z.object({
  slug: z.string(),
  date: isoDate,
  category: z.enum(["linije", "ponude", "firma"]),
  title: l10n,
  excerpt: l10n,
  body: l10nList, // pasusi
  image: imageSchema,
});
export type NewsPost = z.infer<typeof newsSchema>;

export const reviewSchema = z.object({
  id: z.string(),
  name: z.string(),
  rating: z.number().int().min(1).max(5),
  text: z.string(),
  source: z.literal("google"),
  office: z.string(),
  date: isoDate,
});
export type Review = z.infer<typeof reviewSchema>;

export const busTypeSchema = z.object({
  id: z.string(),
  name: z.string(),
  seats: z.number().int().positive(),
  count: z.number().int().positive(),
  features: z.array(z.string()),
  image: imageSchema,
});
export type BusType = z.infer<typeof busTypeSchema>;
