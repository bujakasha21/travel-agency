"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, CheckCircle2, Clock, MapPin, Phone } from "lucide-react";
import type { LineCard, TripCard } from "@/lib/ai/tools";
import type { Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/format";
import { usePriceFormatter } from "@/components/providers/currency-provider";
import { ViberIcon } from "@/components/shared/icons";
import { cn } from "@/lib/utils";

const actionCls =
  "inline-flex min-h-9 items-center justify-center rounded-lg px-3 text-sm font-semibold ring-1 ring-border hover:ring-navy-700";

function Actions({ url, bookUrl, onNavigate }: { url: string; bookUrl: string; onNavigate?: () => void }) {
  const tc = useTranslations("common");
  return (
    <div className="mt-2 flex gap-2">
      <Link href={url} onClick={onNavigate} className={cn(actionCls, "bg-white text-navy-900")}>
        {tc("open")}
      </Link>
      <Link href={bookUrl} onClick={onNavigate} className={cn(actionCls, "bg-biss-600 text-white ring-biss-600 hover:bg-biss-700")}>
        {tc("book")}
      </Link>
    </div>
  );
}

function TripMini({ trip, onNavigate }: { trip: TripCard; onNavigate?: () => void }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const ts = useTranslations("school");
  const ta = useTranslations("availability");
  const format = usePriceFormatter();
  const dep = trip.nextDeparture;
  return (
    <li className="flex gap-3 rounded-xl bg-white p-2.5 ring-1 ring-border/70">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
        <Image src={trip.image.src} alt={trip.image.alt} fill sizes="64px" className="object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="leading-snug font-semibold text-navy-900">{trip.title}</p>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" aria-hidden="true" />
            {t("days", { count: trip.durationDays })}
          </span>
          {dep && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3" aria-hidden="true" />
              {formatDate(dep.date, locale, "short")}
              {dep.status === "confirmed" ? ` · ${ta("confirmed")}` : dep.seatsLeft !== undefined && dep.seatsLeft <= 10 && dep.status !== "soldout" ? ` · ${ta("seatsLeft", { count: dep.seatsLeft })}` : ""}
            </span>
          )}
        </p>
        <p className="mt-0.5 text-sm font-bold text-navy-900">
          {trip.priceOnRequest || trip.priceFromKM === null ? ts("priceOnRequest") : t("priceFrom", { price: format(trip.priceFromKM) })}
        </p>
        <Actions url={trip.url} bookUrl={trip.bookUrl} onNavigate={onNavigate} />
      </div>
    </li>
  );
}

function LineMini({ line, onNavigate }: { line: LineCard; onNavigate?: () => void }) {
  const locale = useLocale() as Locale;
  const tw = useTranslations("weekdays");
  const tc = useTranslations("common");
  const format = usePriceFormatter();
  return (
    <li className="rounded-xl bg-white p-3 ring-1 ring-border/70">
      <p className="font-semibold text-navy-900">
        {line.from} → {line.to}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {line.departureTime && `${line.departureTime} · `}
        {line.days.map((d) => tw(d)).join(", ")}
      </p>
      {line.nextDates.length > 0 && (
        <p className="mt-1 text-xs text-navy-800">{line.nextDates.slice(0, 3).map((d) => formatDate(d, locale, "weekday")).join(" · ")}</p>
      )}
      <p className="mt-1 text-sm">
        <span className="font-bold text-navy-900">{format(line.priceOneWayKM)}</span>{" "}
        <span className="text-muted-foreground">{tc("oneWay").toLowerCase()}</span> ·{" "}
        <span className="font-bold text-navy-900">{format(line.priceReturnKM)}</span>{" "}
        <span className="text-muted-foreground">{tc("return").toLowerCase()}</span>
      </p>
      <Actions url={line.url} bookUrl={line.bookUrl} onNavigate={onNavigate} />
    </li>
  );
}

type OfficeOut = { city: string; address: string; phones: { label: string; number: string; href: string }[]; viberHref: string; viber: string };

/** Kartice za rezultate alata. Nepoznat/neprikaziv rezultat ne renderuje ništa (model ga opisuje tekstom). */
export function ToolCards({ toolName, output, onNavigate }: { toolName: string; output: unknown; onNavigate?: () => void }) {
  const t = useTranslations("chat");
  const tc = useTranslations("common");
  if (!output || typeof output !== "object" || "error" in output) return null;
  const o = output as Record<string, unknown>;

  if ((toolName === "searchTrips" || toolName === "getSchoolTrips") && Array.isArray(o.trips) && o.trips.length)
    return (
      <ul className="grid gap-2">
        {(o.trips as TripCard[]).slice(0, 4).map((trip) => (
          <TripMini key={trip.slug} trip={trip} onNavigate={onNavigate} />
        ))}
      </ul>
    );
  if (toolName === "getTrip" && "slug" in o)
    return (
      <ul className="grid gap-2">
        <TripMini trip={o as unknown as TripCard} onNavigate={onNavigate} />
      </ul>
    );
  if (toolName === "searchLines" && Array.isArray(o.lines) && o.lines.length)
    return (
      <ul className="grid gap-2">
        {(o.lines as LineCard[]).map((line) => (
          <LineMini key={`${line.slug}-${line.direction}-${line.from}`} line={line} onNavigate={onNavigate} />
        ))}
      </ul>
    );
  if (toolName === "getLineTimetable" && "slug" in o)
    return (
      <ul className="grid gap-2">
        <LineMini line={o as unknown as LineCard} onNavigate={onNavigate} />
      </ul>
    );
  if (toolName === "getOffices" && Array.isArray(o.offices))
    return (
      <ul className="grid gap-2">
        {(o.offices as OfficeOut[]).map((of) => (
          <li key={of.city} className="rounded-xl bg-white p-3 ring-1 ring-border/70">
            <p className="font-semibold text-navy-900">Biss Tours {of.city}</p>
            <p className="flex items-start gap-1 text-xs text-muted-foreground">
              <MapPin className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
              {of.address}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <a href={of.phones[0].href} className={cn(actionCls, "gap-1.5 bg-white text-navy-900")}>
                <Phone className="size-3.5" aria-hidden="true" />
                {of.phones[0].number}
              </a>
              <a href={of.viberHref} className={cn(actionCls, "gap-1.5 bg-white text-navy-900")}>
                <ViberIcon className="size-3.5 text-[#7360f2]" />
                {tc("viber")}
              </a>
            </div>
          </li>
        ))}
      </ul>
    );
  if (toolName === "createInquiry" && o.ok === true && typeof o.id === "string")
    return (
      <p role="status" className="flex items-start gap-2 rounded-xl bg-ok-100 p-3 text-sm font-medium text-ok-700">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {t("inquirySent", { id: o.id })}
      </p>
    );
  return null;
}
