import "server-only";
import { tool } from "ai";
import { z } from "zod";
import {
  getFaq,
  getLine,
  getOffices,
  getPolicy,
  getSchoolTrips,
  getTrip,
  searchLines,
  searchTrips,
  type LineDTO,
  type TripDTO,
} from "@/lib/data";
import { chatInquirySchema } from "@/lib/inquiry-schemas";
import { saveInquiry } from "@/lib/inquiries";
import { site } from "@/lib/site";
import { viberHref, telHref } from "@/lib/phone";
import type { Locale } from "@/i18n/routing";

/*
 * Alati AI asistenta. Svi čitaju isključivo preko src/lib/data.ts i vraćaju
 * kompaktne podatke + relativne linkove na sajt (asistent uz svaku činjenicu daje link).
 * Isti alati se koriste i u demo režimu (bez API ključa), pa su kartice u UI-ju iste.
 */

export const pathFor = (locale: Locale, path: string) => (locale === "bs" ? path : `/${locale}${path === "/" ? "" : path}`);

export type TripCard = {
  slug: string;
  title: string;
  url: string;
  bookUrl: string;
  image: { src: string; alt: string };
  durationDays: number;
  priceFromKM: number | null;
  priceOnRequest: boolean;
  nextDeparture: { date: string; status: string; seatsLeft?: number } | null;
};

function tripCard(t: TripDTO, locale: Locale): TripCard {
  const url = pathFor(locale, t.kind === "school" ? `/ekskurzije#${t.slug}` : `/putovanja/${t.slug}`);
  return {
    slug: t.slug,
    title: t.title,
    url,
    bookUrl: t.kind === "school" ? pathFor(locale, "/ekskurzije#ponuda") : `${url}#rezervacija`,
    image: t.images[0],
    durationDays: t.durationDays,
    priceFromKM: t.priceFrom,
    priceOnRequest: t.priceOnRequest,
    nextDeparture: t.nextDeparture
      ? { date: t.nextDeparture.date, status: t.nextDeparture.status, seatsLeft: t.nextDeparture.seatsLeft }
      : null,
  };
}

export type LineCard = {
  slug: string;
  title: string;
  url: string;
  bookUrl: string;
  from: string;
  to: string;
  direction: "outbound" | "inbound";
  departureTime: string | null;
  arrivalTime: string | null;
  days: string[];
  priceOneWayKM: number;
  priceReturnKM: number;
  nextDates: string[];
  unverified: boolean;
};

function lineCard(line: LineDTO, locale: Locale, m?: { direction: "outbound" | "inbound"; fromStop: string; toStop: string; departureTime: string | null; arrivalTime: string | null; nextDates: string[] }): LineCard {
  const direction = m?.direction ?? "outbound";
  const url = pathFor(locale, `/linije/${line.slug}${direction === "inbound" ? "?smjer=povratak" : ""}`);
  return {
    slug: line.slug,
    title: `${line.from} – ${line.to}`,
    url,
    bookUrl: `${url}#rezervacija`,
    from: m?.fromStop ?? line.from,
    to: m?.toStop ?? line.to,
    direction,
    departureTime: m?.departureTime ?? line[direction].departureTime,
    arrivalTime: m?.arrivalTime ?? null,
    days: line[direction].days,
    priceOneWayKM: line.prices.oneWay,
    priceReturnKM: line.prices.return,
    nextDates: m?.nextDates ?? [],
    unverified: line.unverified,
  };
}

export function buildTools(locale: Locale) {
  return {
    searchTrips: tool({
      description:
        "Pretraga turističkih putovanja (advent, nova godina, shopping, vikend, višednevna, ljeto). Koristi za pitanja o putovanjima, cijenama i terminima putovanja.",
      inputSchema: z.object({
        query: z.string().max(60).optional().describe("Destinacija, npr. 'Beč', 'Budimpešta'. Za vrstu putovanja koristi category, ne query."),
        category: z
          .enum(["advent", "nova-godina", "shopping", "vikend", "visednevno", "ljeto"])
          .optional()
          .describe("Vrsta putovanja: advent, nova-godina (doček Nove godine), shopping, vikend, visednevno, ljeto"),
        month: z.number().int().min(1).max(12).optional().describe("Mjesec polaska 1–12"),
        maxPriceKM: z.number().positive().optional(),
      }),
      execute: async ({ query, category, month, maxPriceKM }) => {
        const trips = await searchTrips({ q: query, category: category ? [category] : undefined, month, maxPrice: maxPriceKM, sort: "date" }, locale);
        return { trips: trips.slice(0, 4).map((t) => tripCard(t, locale)), total: trips.length, catalogUrl: pathFor(locale, "/putovanja") };
      },
    }),
    getTrip: tool({
      description: "Detalji jednog putovanja po slugu: termini sa slobodnim mjestima, cijene, program, šta je uključeno, dokumenti, uslovi otkaza.",
      inputSchema: z.object({ slug: z.string() }),
      execute: async ({ slug }) => {
        const t = await getTrip(slug, locale);
        if (!t) return { error: "not_found" as const };
        return {
          ...tripCard(t, locale),
          summary: t.summary,
          departures: t.departures.map((d) => ({ date: d.date, status: d.status, seatsLeft: d.seatsLeft })),
          prices: t.prices.map((p) => ({ label: p.label, amountKM: p.amount })),
          pickupPoints: t.pickupPoints.map((p) => `${p.time} ${p.city}${p.place ? ` (${p.place})` : ""}`),
          program: t.program.map((p) => `${p.day}. dan: ${p.title}`),
          included: t.included,
          excluded: t.excluded,
          documents: t.documents,
          depositPercent: t.depositPercent,
          balanceDaysBefore: t.balanceDaysBefore,
          minPassengers: t.minPassengers,
        };
      },
    }),
    searchLines: tool({
      description:
        "Pretraga redovnih autobuskih linija po polaznoj i odredišnoj stanici (u oba smjera) i opciono datumu. Koristi za pitanja o kartama, polascima i cijenama linija.",
      inputSchema: z.object({
        from: z.string().max(60).optional().describe("Polazna stanica, npr. 'Zenica'"),
        to: z.string().max(60).optional().describe("Odredište, npr. 'Frankfurt' ili 'Wien'"),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Datum YYYY-MM-DD"),
      }),
      execute: async ({ from, to, date }) => {
        const matches = await searchLines(from, to, date, locale);
        return {
          lines: matches.slice(0, 4).map((m) => ({ ...lineCard(m.line, locale, m), runsOnDate: m.runsOnDate })),
          total: matches.length,
          allLinesUrl: pathFor(locale, "/linije"),
        };
      },
    }),
    getLineTimetable: tool({
      description: "Vozni red jedne linije u jednom smjeru: sve stanice s vremenima, dani polaska, cijene, popusti i prtljag.",
      inputSchema: z.object({ slug: z.string(), direction: z.enum(["outbound", "inbound"]).default("outbound") }),
      execute: async ({ slug, direction }) => {
        const line = await getLine(slug, locale);
        if (!line) return { error: "not_found" as const };
        const key = direction === "outbound" ? "timeOutbound" : "timeInbound";
        const dayKey = direction === "outbound" ? "dayOffsetOutbound" : "dayOffsetInbound";
        const ordered = direction === "outbound" ? line.stops : [...line.stops].reverse();
        return {
          ...lineCard(line, locale, { direction, fromStop: ordered[0].name, toStop: ordered.at(-1)!.name, departureTime: line[direction].departureTime, arrivalTime: null, nextDates: [] }),
          stops: ordered.filter((s) => s[key] !== null).map((s) => ({ name: s.name, time: s[key], nextDay: s[dayKey] > 0, border: s.isBorder })),
          discounts: line.discounts.map((d) => `${d.label}: −${d.percent}% (${d.condition})`),
          baggage: line.baggage,
          returnValidityDays: line.returnValidityDays,
        };
      },
    }),
    getSchoolTrips: tool({
      description: "Programi školskih ekskurzija za osnovne i srednje škole. Cijena je uvijek na upit.",
      inputSchema: z.object({ level: z.enum(["osnovna", "srednja"]).optional() }),
      execute: async ({ level }) => {
        const trips = await getSchoolTrips(locale, level);
        return {
          trips: trips.map((t) => ({ ...tripCard(t, locale), grades: t.grades, level: t.level })),
          offerUrl: pathFor(locale, "/ekskurzije#ponuda"),
        };
      },
    }),
    getFaq: tool({
      description: "Česta pitanja i odgovori (karte, putovanja, ekskurzije, plaćanje, prtljag, opšte).",
      inputSchema: z.object({ topic: z.enum(["karte", "putovanja", "ekskurzije", "placanje", "prtljag", "opste"]).optional() }),
      execute: async ({ topic }) => ({ items: (await getFaq(locale, topic)).map((f) => ({ q: f.q, a: f.a })), contactUrl: pathFor(locale, "/kontakt") }),
    }),
    getPolicy: tool({
      description: "Opšti uslovi: avans, rok za ostatak uplate, otkaz putovanja (troškovi po danima), minimalan broj putnika.",
      inputSchema: z.object({}),
      execute: async () => {
        const p = await getPolicy();
        return { ...p, termsUrl: pathFor(locale, "/uslovi"), note: "Tačni uslovi za pojedino putovanje su na stranici tog putovanja." };
      },
    }),
    getOffices: tool({
      description: "Poslovnice Biss Toursa: adrese, radno vrijeme, telefoni, Viber, e-mail i koja poslovnica vodi koju temu.",
      inputSchema: z.object({}),
      execute: async () => ({
        offices: (await getOffices(locale)).map((o) => ({
          city: o.city,
          address: `${o.address}, ${o.postalCode} ${o.city}`,
          hours: o.hours,
          phones: o.phones.map((p) => ({ label: p.label, number: p.number, href: telHref(p.number) })),
          viber: o.viber,
          viberHref: viberHref(o.viber),
          email: o.email,
          handles: o.handles,
        })),
        complaintsPhone: site.complaintsPhone,
        contactUrl: pathFor(locale, "/kontakt"),
      }),
    }),
    createInquiry: tool({
      description:
        "Šalje upit timu Biss Toursa. Pozovi TEK kada imaš ime i broj telefona korisnika i kada je korisnik potvrdio da želi poslati upit.",
      inputSchema: chatInquirySchema,
      execute: async (input) => {
        const parsed = chatInquirySchema.safeParse(input);
        if (!parsed.success) return { ok: false as const, error: "invalid_input" as const };
        const id = await saveInquiry("chat", parsed.data, locale);
        return { ok: true as const, id };
      },
    }),
  };
}

export type ChatTools = ReturnType<typeof buildTools>;
