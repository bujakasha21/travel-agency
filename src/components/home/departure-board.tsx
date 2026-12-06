import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { LineDTO } from "@/lib/data";
import { WEEK_ORDER } from "@/lib/schedule";
import { Price } from "@/components/providers/currency-provider";
import { cn } from "@/lib/utils";

/**
 * "Peronska tabla" redovnih polazaka: vrijeme, relacija, dani, cijena.
 * Sedmični red vožnje (ne "danas"), pa statična stranica nikad ne zastari.
 */
export function DepartureBoard({ lines, title, id }: { lines: LineDTO[]; title: string; id: string }) {
  const t = useTranslations("home.board");
  const tw = useTranslations("weekdays");
  const tc = useTranslations("common");
  const rows = lines
    .map((l) => ({ line: l, time: l.outbound.departureTime, days: l.outbound.days }))
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="overflow-hidden rounded-lg bg-board-900 text-white ring-1 ring-board-950">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
        <h2 id={id} className="text-2xl text-white uppercase sm:text-3xl">
          {title}
        </h2>
        <Link href="/linije" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-amber-400 underline-offset-4 hover:underline">
          {t("allLines")} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <table className="w-full border-collapse text-left">
        <thead className="font-mono text-[0.7rem] tracking-wide text-white/60 uppercase">
          <tr>
            <th scope="col" className="py-2 pl-4 font-medium sm:pl-6">{t("time")}</th>
            <th scope="col" className="px-3 py-2 font-medium">{t("route")}</th>
            <th scope="col" className="hidden px-3 py-2 font-medium md:table-cell">{t("days")}</th>
            <th scope="col" className="py-2 pr-4 text-right font-medium sm:pr-6">{t("price")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ line, time, days }) => (
            <tr key={line.slug} className="group relative border-t border-white/10 hover:bg-white/[0.04]">
              <td className="py-3 pl-4 align-top font-mono text-xl font-semibold tabular text-amber-400 sm:pl-6 sm:text-2xl">{time}</td>
              <td className="px-3 py-3 align-top">
                <Link href={`/linije/${line.slug}`} className="condensed text-base font-bold uppercase after:absolute after:inset-0 focus-visible:outline-none sm:text-xl">
                  {line.from}
                  <span className="text-white/50" aria-hidden="true"> → </span>
                  <span className="sr-only"> – </span>
                  {line.to}
                </Link>
                {/* Na telefonu dani ispod relacije */}
                <p className="mt-0.5 font-mono text-xs text-white/70 md:hidden">
                  {days.length === 7 ? tw("daily") : WEEK_ORDER.filter((d) => days.includes(d)).map((d) => tw(d)).join(" · ")}
                </p>
              </td>
              <td className="hidden px-3 py-3 align-top md:table-cell">
                <span className="sr-only">{days.length === 7 ? tw("daily") : WEEK_ORDER.filter((d) => days.includes(d)).map((d) => tw(`${d}Long`)).join(", ")}</span>
                <span className="inline-flex gap-1 font-mono text-xs uppercase" aria-hidden="true">
                  {WEEK_ORDER.map((d) => (
                    <span key={d} className={cn("w-8 rounded-sm py-1 text-center", days.includes(d) ? "bg-amber-400 font-semibold text-board-950" : "text-white/35")}>
                      {tw(d)}
                    </span>
                  ))}
                </span>
              </td>
              <td className="py-3 pr-4 text-right align-top whitespace-nowrap sm:pr-6">
                <span className="mr-1.5 font-mono text-[0.7rem] text-white/60 uppercase">{tc("from")}</span>
                <Price km={line.prices.oneWay} className="font-mono text-lg font-semibold tabular whitespace-nowrap" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
