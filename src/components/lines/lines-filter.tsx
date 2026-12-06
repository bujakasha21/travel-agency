"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { RouteForm, routeQueryToParams, type RouteQuery } from "@/components/search/route-form";
import { cn } from "@/lib/utils";

type Props = { places: string[]; type: string; from: string; to: string; date: string; returnDate: string; passengers: number };

/** Filter domaće/međunarodne + pretraga Od/Do/Datum. Stanje je u URL-u (dijeljivi linkovi). */
export function LinesFilter({ places, type, from: initFrom, to: initTo, date: initDate, returnDate: initReturn, passengers: initPax }: Props) {
  const t = useTranslations("lines");
  const tc = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();

  const push = (next: Partial<RouteQuery & { type: string }>) => {
    const values: RouteQuery & { type: string } = { type, from: initFrom, to: initTo, date: initDate, returnDate: initReturn, passengers: initPax, ...next };
    const q = routeQueryToParams(values);
    if (values.type && values.type !== "all") q.set("vrsta", values.type);
    start(() => router.replace(`${pathname}${q.size ? `?${q}` : ""}`, { scroll: false }));
  };

  const types = [
    { value: "all", label: t("filterAll") },
    { value: "domestic", label: t("filterDomestic") },
    { value: "international", label: t("filterInternational") },
  ];

  return (
    <div className={cn("space-y-4 transition-opacity", pending && "opacity-70")} aria-busy={pending}>
      <RouteForm
        key={`${initFrom}|${initTo}|${initDate}|${initReturn}|${initPax}`}
        places={places}
        initial={{ from: initFrom, to: initTo, date: initDate, returnDate: initReturn, passengers: initPax }}
        submitLabel={tc("search")}
        onSearch={(v) => push(v)}
      />
      {(initFrom || initTo || initDate) && (
        <button type="button" onClick={() => push({ from: "", to: "", date: "", returnDate: "", passengers: 1 })} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-navy-800 underline underline-offset-4">
          <X className="size-4" aria-hidden="true" />
          {t("clearSearch")}
        </button>
      )}

      <div role="radiogroup" aria-label={t("title")} className="flex flex-wrap gap-2">
        {types.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={type === o.value}
            onClick={() => push({ type: o.value })}
            className={cn(
              "min-h-11 rounded-sm px-4 text-sm font-semibold ring-1 transition-colors",
              type === o.value ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-800 ring-border hover:ring-navy-700",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
