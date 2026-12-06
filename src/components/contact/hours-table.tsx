"use client";

import { useTranslations } from "next-intl";
import type { Weekday } from "@/lib/schemas";
import { WEEK_ORDER } from "@/lib/schedule";
import { cn } from "@/lib/utils";
import { useTodayKey } from "./office-status";

export function HoursTable({ hours, caption }: { hours: Partial<Record<Weekday, { open: string; close: string } | null>>; caption: string }) {
  const tw = useTranslations("weekdays");
  const tc = useTranslations("contact");
  const today = useTodayKey();
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {WEEK_ORDER.map((d) => {
          const h = hours[d];
          return (
            <tr key={d} className={cn(d === today && "font-semibold text-navy-900")}>
              <th scope="row" className="py-1 pr-4 text-left font-normal capitalize">
                {tw(`${d}Long`)}
                {d === today && <span className="sr-only"> ({tc("today")})</span>}
              </th>
              <td className="py-1 text-right tabular-nums">{h ? `${h.open}–${h.close}` : tc("closed")}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
