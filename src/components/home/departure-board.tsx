import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { LineDTO } from "@/lib/data";
import { WEEK_ORDER } from "@/lib/schedule";
import { Price } from "@/components/providers/currency-provider";
import { cn } from "@/lib/utils";

/**
 * Redovni polasci: svaka linija kao red s vremenom, "trasom" (polazište ●——trajanje——● odredište),
 * danima u sedmici i cijenom. Sedmični red vožnje (ne "danas"), pa statična stranica ne zastari.
 */
export function DepartureBoard({ lines, title, text, id }: { lines: LineDTO[]; title: string; text: string; id: string }) {
  const t = useTranslations("home.board");
  const tw = useTranslations("weekdays");
  const tl = useTranslations("line");
  const tc = useTranslations("common");
  const rows = [...lines].sort((a, b) => a.outbound.departureTime.localeCompare(b.outbound.departureTime));

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-2">{t("eyebrow")}</p>
          <h2 id={id} className="text-3xl sm:text-4xl">
            {title}
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">{text}</p>
        </div>
        <Link
          href="/linije"
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-navy-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 sm:self-auto"
        >
          {t("allLines")} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <ul className="grid gap-3 lg:grid-cols-2">
        {rows.map((line) => {
          const days = line.outbound.days;
          const daysLabel = days.length === 7 ? tw("daily") : WEEK_ORDER.filter((d) => days.includes(d)).map((d) => tw(`${d}Long`)).join(", ");
          return (
            <li key={line.slug}>
              <Link
                href={`/linije/${line.slug}`}
                className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-3 rounded-2xl bg-white p-4 ring-1 ring-border transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-18px_rgb(15_30_61/0.45)] hover:ring-navy-900/30 sm:p-5"
              >
                {/* Vrijeme polaska */}
                <span className="row-span-2 flex min-w-[4.75rem] flex-col items-center justify-center rounded-xl bg-biss-50 px-3 py-3 text-biss-700">
                  <span className="font-heading text-2xl leading-none font-extrabold tabular">{line.outbound.departureTime}</span>
                  <span className="mt-1 text-[0.68rem] font-semibold tracking-wide uppercase">{t("time")}</span>
                </span>

                {/* Trasa */}
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-base font-bold text-navy-900 sm:text-lg">
                    <span className="shrink-0">{line.from}</span>
                    <span className="text-biss-600 sm:hidden" aria-hidden="true">→</span>
                    <span className="relative mx-1 hidden h-5 min-w-10 flex-1 items-center sm:flex" aria-hidden="true">
                      <span className="size-2 shrink-0 rounded-full bg-navy-900" />
                      <span className="flex-1 border-t-2 border-dotted border-navy-600/40" />
                      <span className="rounded-full bg-sand-100 px-2 py-0.5 text-[0.7rem] font-semibold whitespace-nowrap text-navy-700 max-sm:hidden">
                        {tl("durationApprox", { hours: line.durationHours })}
                      </span>
                      <span className="flex-1 border-t-2 border-dotted border-navy-600/40" />
                      <span className="size-2 shrink-0 rounded-full bg-biss-600" />
                    </span>
                    <span className="sr-only"> – </span>
                    <span className="truncate">{line.to}</span>
                  </span>
                </span>

                {/* Dani + cijena */}
                <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <span className="flex items-center gap-2">
                    <span className="sr-only">{daysLabel}</span>
                    <span className="flex gap-1" aria-hidden="true">
                      {WEEK_ORDER.map((d) => (
                        <span
                          key={d}
                          className={cn(
                            "inline-flex size-6 items-center justify-center rounded-full text-[0.62rem] font-bold uppercase",
                            days.includes(d) ? "bg-navy-900 text-white" : "bg-sand-100 text-navy-600/50",
                          )}
                        >
                          {tw(d).slice(0, 1)}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-right leading-tight">
                      <span className="mr-1 text-xs text-muted-foreground">{tc("from")}</span>
                      <Price km={line.prices.oneWay} className="font-heading text-lg font-extrabold tabular whitespace-nowrap text-navy-900" />
                    </span>
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-biss-600 text-white transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
