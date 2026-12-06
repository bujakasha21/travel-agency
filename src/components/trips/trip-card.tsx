import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { TripDTO } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import { formatDateRange } from "@/lib/format";
import { Price } from "@/components/providers/currency-provider";
import { AvailabilityBadge, TripBadge } from "@/components/shared/availability-badge";
import { FavoriteButton } from "./favorite-button";
import { cn } from "@/lib/utils";

export function TripCard({ trip, priority = false, className }: { trip: TripDTO; priority?: boolean; className?: string }) {
  const t = useTranslations("common");
  const tt = useTranslations("trips");
  const tcat = useTranslations("categories");
  const locale = useLocale() as Locale;
  const href = trip.kind === "school" ? `/ekskurzije#${trip.slug}` : `/putovanja/${trip.slug}`;
  const dep = trip.nextDeparture;

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-border/60 transition hover:-translate-y-0.5 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={trip.images[0].src}
          alt={trip.images[0].alt}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {trip.category && (
            <span className="rounded-full bg-navy-950/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
              {tcat(trip.category)}
            </span>
          )}
          {trip.badges.map((b) => (
            <TripBadge key={b} badge={b} />
          ))}
        </div>
        {trip.kind === "trip" && <FavoriteButton slug={trip.slug} title={trip.title} className="absolute top-2.5 right-2.5 z-10" />}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="text-lg leading-snug font-bold">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {trip.title}
          </Link>
        </h3>
        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {trip.destinations.join(" · ")}
          </li>
          <li className="flex items-center gap-1.5">
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            {t("days", { count: trip.durationDays })}
            {trip.nights > 0 && <> · {t("nights", { count: trip.nights })}</>}
          </li>
          {trip.kind === "trip" && (
            <li className="flex items-center gap-1.5">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              {dep ? formatDateRange(dep.date, trip.durationDays, locale) : tt("noDepartures")}
              {trip.departures.length > 1 && <span className="text-xs">(+{trip.departures.length - 1})</span>}
            </li>
          )}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>{dep && trip.kind === "trip" && <AvailabilityBadge departure={dep} />}</div>
          <p className="text-right">
            {trip.priceOnRequest || trip.priceFrom === null ? (
              <span className="text-sm font-semibold text-navy-800">{tt("noDepartures")}</span>
            ) : (
              <>
                <span className="block text-xs text-muted-foreground">{t("from")}</span>
                <Price km={trip.priceFrom} className="font-heading text-xl font-extrabold text-navy-900" />
              </>
            )}
          </p>
        </div>
      </div>
    </article>
  );
}
