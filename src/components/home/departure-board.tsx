import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { LineDTO } from "@/lib/data";
import { WEEK_ORDER } from "@/lib/schedule";
import { Price } from "@/components/providers/currency-provider";
import { cn } from "@/lib/utils";

/**
 * Redovni polasci: lijevo panel s fotografijom Biss autobusa noću (naslov, brojke, CTA),
 * desno pregledan red vožnje — vrijeme, odredište, dani, cijena. Sedmični red (ne "danas"), pa ne zastari.
 */
export function DepartureBoard({
  lines,
  totalLines,
  countries,
  title,
  text,
  id,
}: {
  lines: LineDTO[];
  totalLines: number;
  countries: number;
  title: string;
  text: string;
  id: string;
}) {
  const t = useTranslations("home.board");
  const tw = useTranslations("weekdays");
  const tl = useTranslations("line");
  const tc = useTranslations("common");
  const rows = [...lines].sort((a, b) => a.outbound.departureTime.localeCompare(b.outbound.departureTime));

  return (
    <div className="grid overflow-hidden bg-white ring-1 ring-border lg:grid-cols-[minmax(0,5fr)_minmax(0,11fr)]">
      {/* Panel s fotografijom */}
      <div className="relative isolate flex min-h-72 flex-col justify-end p-6 text-white sm:p-8">
        <Image src="/images/biss/bus-noc.jpg" alt={t("photoAlt")} fill sizes="(min-width: 1024px) 32vw, 100vw" className="-z-20 object-cover object-[35%_center]" />
        <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/10" aria-hidden="true" />
        <p className="text-xs font-semibold tracking-[0.14em] text-white/85 uppercase">{t("eyebrow")}</p>
        <h2 id={id} className="mt-2 text-3xl text-white sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 text-white/85">{text}</p>
        <dl className="mt-6 grid grid-cols-2 gap-px bg-white/15">
          <div className="bg-navy-950/60 p-3">
            <dt className="text-xs text-white/75">{t("statLines")}</dt>
            <dd className="font-heading text-2xl font-extrabold">{totalLines}</dd>
          </div>
          <div className="bg-navy-950/60 p-3">
            <dt className="text-xs text-white/75">{t("statCountries")}</dt>
            <dd className="font-heading text-2xl font-extrabold">{countries}</dd>
          </div>
        </dl>
        <Link
          href="/linije"
          className="kos mt-6 inline-flex min-h-12 items-center justify-center gap-2 bg-biss-600 px-6 font-semibold text-white transition-colors hover:bg-biss-700"
        >
          {t("allLines")} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Red vožnje */}
      <div>
        <div className="hidden grid-cols-[5rem_minmax(0,1fr)_auto_7rem_2.5rem] gap-4 border-b px-6 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase sm:grid">
          <span>{t("time")}</span>
          <span>{t("route")}</span>
          <span>{t("days")}</span>
          <span className="text-right">{t("price")}</span>
          <span />
        </div>
        <ul>
          {rows.map((line) => {
            const days = line.outbound.days;
            const daysLabel = days.length === 7 ? tw("daily") : WEEK_ORDER.filter((d) => days.includes(d)).map((d) => tw(`${d}Long`)).join(", ");
            return (
              <li key={line.slug} className="border-b last:border-b-0">
                <Link
                  href={`/linije/${line.slug}`}
                  className="group relative grid grid-cols-[4.25rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-4 transition-colors before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-biss-600 before:opacity-0 before:transition-opacity hover:bg-sand-50 hover:before:opacity-100 sm:grid-cols-[5rem_minmax(0,1fr)_auto_7rem_2.5rem] sm:px-6"
                >
                  <span className="font-heading text-xl font-extrabold tabular text-navy-900 sm:text-2xl">{line.outbound.departureTime}</span>

                  <span className="min-w-0">
                    <span className="block truncate font-heading text-lg font-bold text-navy-900">{line.to}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {line.from} – {line.to} · {tl("durationApprox", { hours: line.durationHours })}
                    </span>
                  </span>

                  <span className="col-span-3 row-start-2 flex gap-0.5 sm:col-span-1 sm:row-start-auto" aria-hidden="true">
                    {WEEK_ORDER.map((d) => (
                      <span
                        key={d}
                        className={cn(
                          "kos inline-flex h-6 w-7 items-center justify-center text-[0.65rem] font-bold uppercase",
                          days.includes(d) ? "bg-navy-900 text-white" : "bg-sand-100 text-navy-600/45",
                        )}
                      >
                        {tw(d).slice(0, 2)}
                      </span>
                    ))}
                  </span>
                  <span className="sr-only">{daysLabel}</span>

                  <span className="col-start-3 row-start-1 text-right sm:col-start-auto sm:row-start-auto">
                    <span className="block text-xs text-muted-foreground">{tc("from")}</span>
                    <Price km={line.prices.oneWay} className="font-heading text-lg font-extrabold tabular whitespace-nowrap text-navy-900" />
                  </span>

                  <span className="kos hidden size-10 items-center justify-center bg-navy-900 text-white transition-colors group-hover:bg-biss-600 sm:inline-flex">
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
