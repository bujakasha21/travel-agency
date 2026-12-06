import { useTranslations } from "next-intl";
import type { Weekday } from "@/lib/schemas";
import { WEEK_ORDER } from "@/lib/schedule";
import { cn } from "@/lib/utils";

/** Sedam kružića pon–ned, aktivni dani istaknuti (+ tekst za čitače ekrana). */
export function WeekdayDots({ days, className }: { days: Weekday[]; className?: string }) {
  const t = useTranslations("weekdays");
  const daily = days.length === 7;
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span className="sr-only">{daily ? t("daily") : WEEK_ORDER.filter((d) => days.includes(d)).map((d) => t(`${d}Long`)).join(", ")}</span>
      {WEEK_ORDER.map((d) => (
        <span
          key={d}
          aria-hidden="true"
          className={cn(
            "inline-flex h-6 min-w-7 items-center justify-center rounded-sm px-1 font-mono text-[0.7rem] font-medium uppercase",
            days.includes(d) ? "bg-navy-900 text-white" : "text-navy-600/60 ring-1 ring-inset ring-sand-200",
          )}
        >
          {t(d)}
        </span>
      ))}
    </span>
  );
}

export function weekdayList(days: Weekday[], t: (k: string) => string) {
  if (days.length === 7) return t("daily");
  return WEEK_ORDER.filter((d) => days.includes(d))
    .map((d) => t(d))
    .join(", ");
}
