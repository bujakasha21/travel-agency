import type { BusLine, Weekday } from "./schemas";
import { parseISODate, toISODate } from "./format";

/* Čiste funkcije bez pristupa sadržaju — smiju se koristiti i u klijentskim komponentama. */

/** Uklanja dijakritike i mala slova: "Štokholm" → "stokholm", "Göteborg" → "goteborg". */
export function normalize(s: string) {
  return s.toLowerCase().replace(/đ/g, "dj").normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

const WEEKDAYS: Weekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
export const WEEK_ORDER: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const weekdayOf = (iso: string): Weekday => WEEKDAYS[parseISODate(iso).getDay()];

/** "Danas" po sarajevskom vremenu kao YYYY-MM-DD. */
export function todayISO() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Sarajevo" }).format(new Date());
}

export type Direction = "outbound" | "inbound";
type Schedule = Pick<BusLine, "outbound" | "inbound" | "bookingWindowDays">;

/** Da li linija vozi tog datuma u tom smjeru (datum = dan polaska s početne stanice smjera). */
export function lineRunsOn(line: Pick<BusLine, "outbound" | "inbound">, direction: Direction, iso: string) {
  return line[direction].days.includes(weekdayOf(iso));
}

/** Datumi polaska unutar prozora prodaje karata. */
export function upcomingLineDates(line: Schedule, direction: Direction, limit = 60, fromISO = todayISO()) {
  const out: string[] = [];
  const d = parseISODate(fromISO);
  for (let i = 0; i <= line.bookingWindowDays && out.length < limit; i++) {
    const iso = toISODate(d);
    if (lineRunsOn(line, direction, iso)) out.push(iso);
    d.setDate(d.getDate() + 1);
  }
  return out;
}
