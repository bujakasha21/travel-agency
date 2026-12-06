import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Clock, CalendarCheck, CalendarX } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { LineDTO } from "@/lib/data";
import type { Direction } from "@/lib/schedule";
import type { Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/format";
import { Price } from "@/components/providers/currency-provider";
import { Flag } from "./flag";
import { WeekdayDots } from "./weekdays";
import { cn } from "@/lib/utils";

type Props = {
  line: LineDTO;
  /** Ako dolazi iz pretrage: konkretne stanice i smjer */
  match?: {
    direction: Direction;
    fromStop: string;
    toStop: string;
    departureTime: string | null;
    arrivalTime: string | null;
    runsOnDate?: boolean;
    nextDates: string[];
  };
  date?: string;
  /** Iz pretrage: datum povratka i broj putnika idu dalje u formu za kartu */
  returnDate?: string;
  passengers?: number;
  compact?: boolean;
};

export function LineCard({ line, match, date, returnDate, passengers, compact = false }: Props) {
  const t = useTranslations("lines");
  const tl = useTranslations("line");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const direction = match?.direction ?? "outbound";
  const dir = line[direction];
  const from = match?.fromStop ?? dir.from;
  const to = match?.toStop ?? (direction === "outbound" ? line.to : line.from);
  const query = new URLSearchParams({ smjer: direction === "inbound" ? "povratak" : "polazak" });
  if (date) query.set("datum", date);
  if (returnDate) query.set("povratak", returnDate);
  if (passengers && passengers > 1) query.set("putnika", String(passengers));
  const href = `/linije/${line.slug}?${query}`;

  return (
    <article className="group relative grid grid-cols-[minmax(0,1fr)_auto] rounded-lg bg-card ring-1 ring-border transition-colors hover:ring-navy-900">
      <div className="flex min-w-0 flex-col p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <p className="flex items-center gap-1 text-base" aria-label={tl("countries")}>
            {line.countries.map((c) => (
              <Flag key={c} country={c} />
            ))}
          </p>
          <span className="font-mono text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
            {line.type === "international" ? t("international") : t("domestic")}
          </span>
        </div>
        <h3 className="mt-1.5 text-xl leading-tight">
          <Link href={href} className="after:absolute after:inset-0">
            {from}
            <ArrowRight className="mx-1.5 inline size-4 text-biss-600" aria-hidden="true" />
            <span className="sr-only"> – </span>
            {to}
          </Link>
        </h3>
        {match && (match.fromStop !== dir.from || match.toStop !== (direction === "outbound" ? line.to : line.from)) && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {tl("route")}: {line.from} – {line.to}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden="true" />
            <span className="font-mono font-semibold tabular text-navy-900">{match?.departureTime ?? dir.departureTime}</span>
            {match?.arrivalTime && <span className="font-mono tabular">→ {match.arrivalTime}</span>}
            {!match && <span>· {tl("durationApprox", { hours: line.durationHours })}</span>}
          </span>
          {!compact && <WeekdayDots days={dir.days} />}
        </div>

        {match?.runsOnDate !== undefined && date && (
          <p className={cn("mt-2 inline-flex items-center gap-1.5 text-sm font-medium", match.runsOnDate ? "text-ok-700" : "text-warn-700")}>
            {match.runsOnDate ? <CalendarCheck className="size-4" aria-hidden="true" /> : <CalendarX className="size-4" aria-hidden="true" />}
            {match.runsOnDate ? t("runsOnDate") : t("notOnDate")}
            {!match.runsOnDate && match.nextDates[0] && <> · {formatDate(match.nextDates[0], locale, "weekday")}</>}
          </p>
        )}
      </div>

      {/* Kupon karte: cijena odvojena perforacijom */}
      <div className="ticket-perf flex w-28 flex-col items-end justify-between p-4 text-right sm:w-32 sm:p-5">
        <span className="text-xs text-muted-foreground">{tc("oneWay")}</span>
        <span>
          <span className="block text-xs text-muted-foreground">{tc("from")}</span>
          <Price km={line.prices.oneWay} className="font-mono text-xl font-semibold tabular text-navy-900" />
        </span>
      </div>
    </article>
  );
}
