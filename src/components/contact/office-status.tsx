"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import type { Weekday } from "@/lib/schemas";
import { cn } from "@/lib/utils";

type Hours = Partial<Record<Weekday, { open: string; close: string } | null>>;
const DAYS: Weekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** Trenutni dan i vrijeme u Sarajevu (ne po vremenskoj zoni posjetioca). */
function sarajevoNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Sarajevo",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = DAYS[["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"))];
  return { day, time: `${get("hour")}:${get("minute")}` };
}

export function isOpenNow(hours: Hours) {
  const { day, time } = sarajevoNow();
  const h = hours[day];
  return !!h && time >= h.open && time < h.close;
}

// Osvježava se svake minute; na serveru nema statusa (izbjegava pogrešan keširan HTML).
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
};

export function OfficeStatus({ hours, className }: { hours: Hours; className?: string }) {
  const t = useTranslations("contact");
  const open = useSyncExternalStore(
    subscribe,
    () => (isOpenNow(hours) ? "open" : "closed"),
    () => null,
  );
  if (!open) return <span className={cn("inline-block h-7 w-28 animate-pulse rounded-full bg-muted", className)} aria-hidden="true" />;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold",
        open === "open" ? "bg-ok-100 text-ok-700" : "bg-sold-100 text-sold-700",
        className,
      )}
    >
      <span className={cn("size-2 rounded-full", open === "open" ? "bg-ok-700" : "bg-sold-700")} aria-hidden="true" />
      {open === "open" ? t("openNow") : t("closedNow")}
    </span>
  );
}

/** Ističe današnji dan u tabeli radnog vremena. */
export function useTodayKey() {
  return useSyncExternalStore(
    subscribe,
    () => sarajevoNow().day,
    () => null,
  );
}
