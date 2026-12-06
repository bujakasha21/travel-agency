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
  compact?: boolean;
};

export function LineCard({ line, match, date, compact = false }: Props) {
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
  const href = `/linije/${line.slug}?${query}`;

  return (
    <article className="group relative flex flex-col rounded-2xl bg-card p-4 shadow-card ring-1 ring-border/60 transition hover:shadow-lift sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="mb-1 flex items-center gap-1 text-base" aria-label={tl("countries")}>
            {line.countries.map((c) => (
              <Flag key={c} country={c} />
            ))}
          </p>
          <h3 className="flex flex-wrap items-center gap-x-2 text-lg leading-tight font-bold">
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
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
            line.type === "international" ? "bg-navy-50 text-navy-800" : "bg-sand-100 text-navy-800",
          )}
        >
          {line.type === "international" ? t("international") : t("domestic")}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-4" aria-hidden="true" />
          <span className="font-semibold text-navy-900">{match?.departureTime ?? dir.departureTime}</span>
          {match?.arrivalTime && <>→ {match.arrivalTime}</>}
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

      <div className="mt-auto flex items-end justify-between pt-4">
        <span className="text-sm text-muted-foreground">{tc("oneWay")}</span>
        <span>
          <span className="mr-1 text-xs text-muted-foreground">{tc("from")}</span>
          <Price km={line.prices.oneWay} className="font-heading text-xl font-extrabold text-navy-900" />
        </span>
      </div>
    </article>
  );
}
