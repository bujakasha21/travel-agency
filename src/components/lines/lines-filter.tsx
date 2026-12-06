"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeftRight, Search, X } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { todayISO } from "@/lib/schedule";
import { cn } from "@/lib/utils";

type Props = { places: string[]; type: string; from: string; to: string; date: string };

/** Filter domaće/međunarodne + pretraga Od/Do/Datum. Stanje je u URL-u (dijeljivi linkovi). */
export function LinesFilter({ places, type, from: initFrom, to: initTo, date: initDate }: Props) {
  const t = useTranslations("lines");
  const ts = useTranslations("search");
  const tc = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [from, setFrom] = useState(initFrom);
  const [to, setTo] = useState(initTo);
  const [date, setDate] = useState(initDate);

  const push = (next: Partial<Props>) => {
    const values = { type, from, to, date, ...next };
    const q = new URLSearchParams();
    if (values.type && values.type !== "all") q.set("vrsta", values.type);
    if (values.from) q.set("od", values.from);
    if (values.to) q.set("do", values.to);
    if (values.date) q.set("datum", values.date);
    start(() => router.replace(`${pathname}${q.size ? `?${q}` : ""}`, { scroll: false }));
  };

  const types = [
    { value: "all", label: t("filterAll") },
    { value: "domestic", label: t("filterDomestic") },
    { value: "international", label: t("filterInternational") },
  ];

  return (
    <div className={cn("space-y-4 transition-opacity", pending && "opacity-70")} aria-busy={pending}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          push({});
        }}
        className="grid gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-border/60 md:grid-cols-[1fr_auto_1fr_11rem_auto] md:items-end"
      >
        <datalist id="lines-places">
          {places.map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
        <div className="grid gap-1.5">
          <Label htmlFor="lf-from">{t("searchFrom")}</Label>
          <Input id="lf-from" list="lines-places" value={from} onChange={(e) => setFrom(e.target.value)} placeholder={ts("fromPlaceholder")} autoComplete="off" />
        </div>
        <Button type="button" variant="ghost" size="icon" className="justify-self-center max-md:-my-2 max-md:rotate-90" onClick={() => { setFrom(to); setTo(from); }} aria-label={ts("swap")}>
          <ArrowLeftRight className="size-4" aria-hidden="true" />
        </Button>
        <div className="grid gap-1.5">
          <Label htmlFor="lf-to">{t("searchTo")}</Label>
          <Input id="lf-to" list="lines-places" value={to} onChange={(e) => setTo(e.target.value)} placeholder={ts("toPlaceholder")} autoComplete="off" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="lf-date">{ts("date")}</Label>
          <Input id="lf-date" type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <Button type="submit" size="lg" className="flex-1">
            <Search className="size-4" aria-hidden="true" />
            {tc("search")}
          </Button>
          {(from || to || date) && (
            <Button type="button" size="lg" variant="outline" aria-label={t("filterAll")} onClick={() => { setFrom(""); setTo(""); setDate(""); push({ from: "", to: "", date: "" }); }}>
              <X className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </form>

      <div role="radiogroup" aria-label={t("title")} className="flex flex-wrap gap-2">
        {types.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={type === o.value}
            onClick={() => push({ type: o.value })}
            className={cn(
              "min-h-11 rounded-full px-4 text-sm font-semibold ring-1 transition-colors",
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
