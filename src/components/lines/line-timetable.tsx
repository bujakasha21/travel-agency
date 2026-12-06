"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Clock } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { LineDTO } from "@/lib/data";
import type { Direction } from "@/lib/schedule";
import { StopsTimeline } from "./stops-timeline";
import { WeekdayDots } from "./weekdays";
import { StopsMapLazy } from "./stops-map-lazy";

/** Tabovi "Polazak" / "Povratak". Smjer iz URL-a (?smjer=povratak) se čita na klijentu da stranica ostane statična. */
export function LineTimetable({ line }: { line: LineDTO }) {
  const t = useTranslations("line");
  const tc = useTranslations("common");
  const [dir, setDir] = useState<Direction>("outbound");

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- smjer iz URL-a tek poslije hidracije (statična stranica)
      if (new URLSearchParams(window.location.search).get("smjer") === "povratak") setDir("inbound");
    } catch {}
  }, []);

  const panel = (d: Direction) => {
    const info = line[d];
    const to = d === "outbound" ? line.to : line.from;
    return (
      <TabsContent value={d} className="mt-6">
        <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-navy-50 p-4">
          <p className="flex items-center gap-2 font-heading text-lg font-bold">
            {info.from} <ArrowRight className="size-4 text-biss-600" aria-hidden="true" /> {to}
          </p>
          <p className="flex items-center gap-2 text-sm">
            <Clock className="size-4 text-navy-700" aria-hidden="true" />
            {t("departureTime")} <strong className="text-base">{info.departureTime}</strong> {t("fromCity", { city: info.from })}
          </p>
          <div className="flex items-center gap-2 text-sm">
            <span className="sr-only sm:not-sr-only">{t("departureDays")}:</span>
            <WeekdayDots days={info.days} />
          </div>
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <h3 className="mb-3 text-lg font-bold">{d === "outbound" ? t("stopsOutbound") : t("stopsInbound")}</h3>
            <StopsTimeline stops={line.stops} direction={d} />
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h3 className="mb-3 text-lg font-bold">{t("map")}</h3>
            <StopsMapLazy stops={d === "outbound" ? line.stops : [...line.stops].reverse()} label={t("map")} />
          </div>
        </div>
      </TabsContent>
    );
  };

  return (
    <Tabs value={dir} onValueChange={(v) => setDir(v as Direction)}>
      <TabsList className="h-12 w-full sm:w-auto">
        <TabsTrigger value="outbound" className="px-6 text-base">
          {tc("outbound")}<span className="hidden font-normal sm:inline">: {line.outbound.from} → {line.to}</span>
        </TabsTrigger>
        <TabsTrigger value="inbound" className="px-6 text-base">
          {tc("inbound")}<span className="hidden font-normal sm:inline">: {line.inbound.from} → {line.from}</span>
        </TabsTrigger>
      </TabsList>
      {panel("outbound")}
      {panel("inbound")}
    </Tabs>
  );
}
