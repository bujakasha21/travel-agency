import { useTranslations } from "next-intl";
import { CheckCircle2, Flame, Sparkles, Users, XCircle } from "lucide-react";
import type { Departure } from "@/lib/schemas";
import { cn } from "@/lib/utils";

/** Ispod ovog broja slobodnih mjesta prikazujemo "Još X mjesta" (narandžasto). */
export const LOW_SEATS = 10;

export function AvailabilityBadge({ departure, className }: { departure: Departure; className?: string }) {
  const t = useTranslations("availability");
  if (departure.status === "soldout" || departure.seatsLeft === 0) {
    return (
      <span className={cn("inline-flex items-center gap-1 rounded-full bg-sold-100 px-2.5 py-1 text-xs font-semibold text-sold-700", className)}>
        <XCircle className="size-3.5" aria-hidden="true" />
        {t("soldout")}
      </span>
    );
  }
  if (departure.seatsLeft <= LOW_SEATS) {
    return (
      <span className={cn("inline-flex items-center gap-1 rounded-full bg-warn-100 px-2.5 py-1 text-xs font-semibold text-warn-700", className)}>
        <Users className="size-3.5" aria-hidden="true" />
        {t("seatsLeft", { count: departure.seatsLeft })}
      </span>
    );
  }
  if (departure.status === "confirmed") {
    return (
      <span className={cn("inline-flex items-center gap-1 rounded-full bg-ok-100 px-2.5 py-1 text-xs font-semibold text-ok-700", className)}>
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        {t("confirmed")}
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-700", className)}>
      {t("open")}
    </span>
  );
}

export function TripBadge({ badge }: { badge: "hot" | "novo" | "posljednja-mjesta" }) {
  const t = useTranslations("availability");
  const Icon = badge === "hot" ? Flame : badge === "novo" ? Sparkles : Users;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm",
        badge === "posljednja-mjesta" ? "bg-warn-700 text-white" : badge === "hot" ? "bg-biss-600 text-white" : "bg-white text-navy-900",
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {t(badge)}
    </span>
  );
}
