"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Departure } from "@/lib/schemas";
import { formatDateRange } from "@/lib/format";
import type { Locale } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { AvailabilityBadge } from "@/components/shared/availability-badge";
import { SELECT_DEPARTURE_EVENT } from "./booking-wizard";

export function DepartureList({ departures, durationDays }: { departures: Departure[]; durationDays: number }) {
  const locale = useLocale() as Locale;
  const tc = useTranslations("common");
  const tw = useTranslations("wizard");
  const tt = useTranslations("trips");
  if (!departures.length) return <p className="text-muted-foreground">{tt("noDepartures")}</p>;
  return (
    <ul className="divide-y overflow-hidden rounded-2xl bg-white ring-1 ring-border">
      {departures.map((d) => {
        const soldout = d.status === "soldout" || d.seatsLeft === 0;
        return (
          <li key={d.date} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
              <span className="font-heading font-bold text-navy-900">{formatDateRange(d.date, durationDays, locale)}</span>
              <AvailabilityBadge departure={d} />
            </div>
            <Button
              variant={soldout ? "outline" : "default"}
              size="sm"
              disabled={soldout}
              onClick={() => {
                window.dispatchEvent(new CustomEvent(SELECT_DEPARTURE_EVENT, { detail: d.date }));
                document.getElementById("rezervacija")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              {soldout ? tw("soldout") : tc("book")}
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
