"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Bus, Compass, Search } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { usePriceFormatter } from "@/components/providers/currency-provider";
import { RouteForm, routeQueryToParams } from "@/components/search/route-form";
import { cn } from "@/lib/utils";

/**
 * Pretraga na vrhu početne, kao šalter: jezičci "Autobuska karta" / "Putovanje" zakačeni za bijelu kartu.
 * Karta → /linije?od=&do=&datum=&povratak=&putnika=, Putovanje → /putovanja?q=&mjesec=&max=
 */
export function SearchTabs({ places, months, className }: { places: string[]; months: number[]; className?: string }) {
  const t = useTranslations("search");
  const tm = useTranslations("months");
  const router = useRouter();
  const formatPrice = usePriceFormatter();
  const id = useId();
  const [tab, setTab] = useState<"ticket" | "trip">("ticket");

  const tabs = [
    { key: "ticket" as const, label: t("tabTicket"), Icon: Bus },
    { key: "trip" as const, label: t("tabTrip"), Icon: Compass },
  ];

  const submitTrip = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const q = new URLSearchParams();
    for (const [k, v] of fd.entries()) if (typeof v === "string" && v.trim()) q.set(k, v.trim());
    router.push(`/putovanja?${q}`);
  };

  const cell = "relative flex min-w-0 flex-col justify-center px-4 py-2.5 focus-within:bg-sand-50";
  const label = "text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase";
  const field = "h-9 w-full min-w-0 appearance-none bg-transparent text-lg font-semibold text-navy-900 outline-none placeholder:font-normal placeholder:text-navy-600/70";

  return (
    <div className={className}>
      <div role="tablist" aria-label={t("searchLabel")} className="flex gap-1">
        {tabs.map(({ key, label: l, Icon }) => (
          <button
            key={key}
            id={`${id}-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={tab === key}
            aria-controls={`${id}-panel-${key}`}
            onClick={() => setTab(key)}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-t-md px-4 text-sm font-semibold transition-colors",
              tab === key ? "bg-navy-900 text-white" : "bg-white text-navy-900 hover:bg-sand-100",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {l}
          </button>
        ))}
      </div>

      <div id={`${id}-panel-ticket`} role="tabpanel" aria-labelledby={`${id}-tab-ticket`} hidden={tab !== "ticket"}>
        <RouteForm
          places={places}
          initial={{ from: "Sarajevo" }}
          onSearch={(v) => router.push(`/linije?${routeQueryToParams(v)}#rezultati`)}
          className="rounded-tl-none shadow-lift"
        />
      </div>

      <div id={`${id}-panel-trip`} role="tabpanel" aria-labelledby={`${id}-tab-trip`} hidden={tab !== "trip"}>
        <form
          role="search"
          onSubmit={submitTrip}
          className="grid grid-cols-2 divide-sand-200 overflow-hidden rounded-lg rounded-tl-none bg-white shadow-lift ring-1 ring-navy-950/10 max-lg:[&>*]:border-b max-lg:[&>*]:border-sand-200 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:divide-x"
        >
          <div className={cn(cell, "col-span-2 lg:col-span-1")}>
            <label htmlFor={`${id}-q`} className={label}>
              {t("destination")}
            </label>
            <input id={`${id}-q`} name="q" placeholder={t("destinationPlaceholder")} className={field} />
          </div>
          <div className={cn(cell, "max-lg:border-r")}>
            <label htmlFor={`${id}-month`} className={label}>
              {t("month")}
            </label>
            <select id={`${id}-month`} name="mjesec" defaultValue="" className={field}>
              <option value="">{t("anyMonth")}</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {tm(String(m))}
                </option>
              ))}
            </select>
          </div>
          <div className={cell}>
            <label htmlFor={`${id}-budget`} className={label}>
              {t("budget")}
            </label>
            <select id={`${id}-budget`} name="max" defaultValue="" className={field}>
              <option value="">{t("anyBudget")}</option>
              {[100, 200, 300, 500, 800].map((b) => (
                <option key={b} value={b}>
                  {t("budgetUpTo", { price: formatPrice(b) })}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2 border-b-0! p-2 lg:col-span-1">
            <button
              type="submit"
              className="inline-flex h-full min-h-12 w-full items-center justify-center gap-2 rounded-md bg-navy-950 px-6 text-base font-semibold text-white transition-colors hover:bg-navy-800"
            >
              <Search className="size-4" aria-hidden="true" />
              {t("findTrip")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
