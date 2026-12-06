"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpDown, Search } from "lucide-react";
import { todayISO } from "@/lib/schedule";
import { cn } from "@/lib/utils";

export type RouteQuery = { from: string; to: string; date: string; returnDate: string; passengers: number };

export function routeQueryToParams(v: RouteQuery) {
  const q = new URLSearchParams();
  if (v.from.trim()) q.set("od", v.from.trim());
  if (v.to.trim()) q.set("do", v.to.trim());
  if (v.date) q.set("datum", v.date);
  if (v.returnDate) q.set("povratak", v.returnDate);
  if (v.passengers > 1) q.set("putnika", String(v.passengers));
  return q;
}

/** Jedna ćelija "karte": sitna oznaka gore, veliko polje ispod, bez vlastitog okvira. */
function Cell({ label, htmlFor, hint, className, children }: { label: string; htmlFor: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("relative flex min-w-0 flex-col justify-center px-4 py-2.5 focus-within:bg-sand-50", className)}>
      <label htmlFor={htmlFor} className="font-mono text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
        {hint && <span className="ml-1 normal-case tracking-normal">· {hint}</span>}
      </label>
      {children}
    </div>
  );
}

const field =
  "h-9 w-full min-w-0 bg-transparent text-base font-semibold sm:text-lg text-navy-900 outline-none placeholder:font-normal placeholder:text-navy-600/70 [&::-webkit-calendar-picker-indicator]:opacity-60";

// Chrome crta strelicu za <datalist> kao calendar-picker-indicator; na tekstualnim poljima je skrivamo (prijedlozi i dalje rade)
const noListArrow = "[&::-webkit-calendar-picker-indicator]:hidden!";

/**
 * Pretraga relacije kao karta: Odakle ⇅ Dokle | Polazak | Povratak | Putnici | Traži.
 * Desktop: jedan red podijeljen linijama; telefon: Odakle/Dokle jedno ispod drugog s dugmetom za zamjenu, pa datumi u dva stupca.
 */
export function RouteForm({
  places,
  initial,
  onSearch,
  submitLabel,
  className,
}: {
  places: string[];
  initial?: Partial<RouteQuery>;
  onSearch: (v: RouteQuery) => void;
  submitLabel?: string;
  className?: string;
}) {
  const t = useTranslations("search");
  const id = useId();
  const [from, setFrom] = useState(initial?.from ?? "");
  const [to, setTo] = useState(initial?.to ?? "");
  const [date, setDate] = useState(initial?.date ?? "");
  const [returnDate, setReturnDate] = useState(initial?.returnDate ?? "");
  const [passengers, setPassengers] = useState(initial?.passengers ?? 1);
  const today = todayISO();

  return (
    <form
      role="search"
      aria-label={t("searchLabel")}
      onSubmit={(e) => {
        e.preventDefault();
        onSearch({ from, to, date, returnDate: returnDate && date && returnDate <= date ? "" : returnDate, passengers });
      }}
      className={cn(
        "grid overflow-hidden rounded-lg bg-white text-navy-900 ring-1 ring-navy-950/10",
        "grid-cols-2 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)_7.5rem_auto]",
        "divide-sand-200 max-lg:[&>*]:border-b max-lg:[&>*]:border-sand-200 lg:divide-x",
        className,
      )}
    >
      <datalist id={`${id}-places`}>
        {places.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>

      <Cell label={t("from")} htmlFor={`${id}-from`} className="col-span-2 pr-16 lg:col-span-1 lg:pr-4">
        <input id={`${id}-from`} list={`${id}-places`} value={from} onChange={(e) => setFrom(e.target.value)} placeholder={t("fromPlaceholder")} autoComplete="off" className={cn(field, noListArrow)} />
      </Cell>

      <Cell label={t("to")} htmlFor={`${id}-to`} className="col-span-2 pr-16 lg:col-span-1 lg:pl-8">
        <input id={`${id}-to`} list={`${id}-places`} value={to} onChange={(e) => setTo(e.target.value)} placeholder={t("toPlaceholder")} autoComplete="off" className={cn(field, noListArrow)} />
        {/* Zamjena: na telefonu desno između dva polja, na desktopu na granici Odakle|Dokle */}
        <button
          type="button"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          aria-label={t("swap")}
          className="absolute top-0 right-4 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-md bg-white text-navy-900 ring-1 ring-sand-200 hover:ring-navy-900 lg:top-1/2 lg:right-auto lg:-left-[22px] lg:size-10 lg:-translate-y-1/2 lg:-rotate-90"
        >
          <ArrowUpDown className="size-4" aria-hidden="true" />
        </button>
      </Cell>

      <Cell label={t("date")} htmlFor={`${id}-date`} className="max-lg:border-r">
        <input
          id={`${id}-date`}
          type="date"
          min={today}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            if (returnDate && e.target.value && returnDate <= e.target.value) setReturnDate("");
          }}
          className={field}
        />
      </Cell>

      <Cell label={t("returnDate")} hint={t("optional")} htmlFor={`${id}-return`}>
        <input id={`${id}-return`} type="date" min={date || today} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className={field} />
      </Cell>

      <Cell label={t("passengers")} htmlFor={`${id}-pax`} className="col-span-2 lg:col-span-1">
        <select id={`${id}-pax`} value={passengers} onChange={(e) => setPassengers(Number(e.target.value))} className={cn(field, "appearance-none")}>
          {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </Cell>

      <div className="col-span-2 border-b-0! p-2 lg:col-span-1">
        <button
          type="submit"
          className="inline-flex h-full min-h-12 w-full items-center justify-center gap-2 rounded-md bg-navy-950 px-6 text-base font-semibold text-white transition-colors hover:bg-navy-800"
        >
          <Search className="size-4" aria-hidden="true" />
          {submitLabel ?? t("findTicket")}
        </button>
      </div>
    </form>
  );
}
