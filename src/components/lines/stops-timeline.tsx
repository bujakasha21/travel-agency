import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";
import type { LineStop } from "@/lib/schemas";
import type { Direction } from "@/lib/schedule";
import { Flag } from "./flag";
import { cn } from "@/lib/utils";

/** Vertikalna vremenska linija stanica za JEDAN smjer (nikad oba u istoj koloni). */
export function StopsTimeline({ stops, direction }: { stops: LineStop[]; direction: Direction }) {
  const t = useTranslations("line");
  const ordered = (direction === "outbound" ? stops : [...stops].reverse()).filter(
    (s) => (direction === "outbound" ? s.timeOutbound : s.timeInbound) !== null,
  );
  return (
    <ol className="relative">
      {ordered.map((s, i) => {
        const time = direction === "outbound" ? s.timeOutbound : s.timeInbound;
        const offset = direction === "outbound" ? s.dayOffsetOutbound : s.dayOffsetInbound;
        const first = i === 0;
        const last = i === ordered.length - 1;
        return (
          <li key={s.name} className="relative flex gap-4 pb-1">
            <div className="w-14 shrink-0 pt-2.5 text-right">
              <time className={cn("font-heading text-base font-bold tabular-nums", s.isBorder ? "text-muted-foreground" : "text-navy-900")}>
                {time}
              </time>
              {offset > 0 && (
                <span className="block text-[0.7rem] font-semibold text-warn-700" title={`+${offset}`}>
                  {t("nextDay", { count: offset })}
                </span>
              )}
            </div>
            <div className="relative flex w-5 shrink-0 justify-center">
              {!last && <span className={cn("absolute top-5 -bottom-1 w-0.5", s.isBorder ? "bg-navy-100" : "bg-navy-100")} aria-hidden="true" />}
              <span
                className={cn(
                  "relative mt-3 rounded-full",
                  first || last ? "size-4 bg-biss-600 ring-4 ring-biss-100" : s.isBorder ? "size-3 border-2 border-dashed border-navy-600 bg-white" : "size-3 bg-navy-800",
                )}
                aria-hidden="true"
              />
            </div>
            <div className={cn("flex min-h-11 flex-1 flex-wrap items-center gap-x-2 gap-y-1 border-b border-border/60 py-2", last && "border-b-0")}>
              <Flag country={s.country} className="text-base" />
              <span className={cn(first || last ? "font-bold text-navy-900" : "font-medium text-navy-800", s.isBorder && "text-muted-foreground")}>
                {s.name}
              </span>
              {s.isBorder && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2 py-0.5 text-xs font-semibold text-navy-700">
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  {t("border")}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
