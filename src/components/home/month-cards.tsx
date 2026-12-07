import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { TripDTO } from "@/lib/data";
import { Price } from "@/components/providers/currency-provider";
import { todayISO } from "@/lib/schedule";
import { cn } from "@/lib/utils";

/**
 * "Kalendar putovanja": po jedna kartica za svaki mjesec s polascima —
 * fotografija prvog putovanja tog mjeseca, broj putovanja, destinacije i najniža cijena.
 * Prva kartica (najbliži mjesec) je duplo šira na desktopu.
 */
export function MonthCards({ months, trips }: { months: number[]; trips: TripDTO[] }) {
  const tm = useTranslations("months");
  const t = useTranslations("home");
  const tc = useTranslations("common");

  // Od tekućeg mjeseca naprijed (decembar → januar → …); statična stranica se osvježi pri svakom buildu
  const now = Number(todayISO().slice(5, 7));
  const ordered = [...months].sort((a, b) => ((a - now + 12) % 12) - ((b - now + 12) % 12));
  const used = new Set<string>();
  const all = ordered
    .map((m) => {
      const list = trips.filter((x) => x.kind === "trip" && x.departures.length && x.months.includes(m));
      const prices = list.map((x) => x.priceFrom).filter((p): p is number => p !== null);
      const places = [...new Set(list.flatMap((x) => x.destinations))].slice(0, 3);
      // naslovna slika: prva koja još nije iskorištena na drugoj kartici
      const cover = list.flatMap((x) => x.images).find((img) => !used.has(img.src)) ?? list[0]?.images[0];
      if (cover) used.add(cover.src);
      return { m, list, cover, min: prices.length ? Math.min(...prices) : null, places };
    })
    .filter((c) => c.list.length && c.cover);
  // Velika kartica + 4 male popune dva reda; ostali mjeseci kao linkovi ispod
  const cards = all.slice(0, 5);
  const rest = all.slice(5);

  return (
    <>
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {cards.map(({ m, list, cover, min, places }, i) => (
          <li
            key={m}
            className={cn("w-[78%] shrink-0 snap-start sm:w-auto", i === 0 && "lg:col-span-2 lg:row-span-2")}
          >
            <Link
              href={`/putovanja?mjesec=${m}`}
              className={cn(
                "group relative isolate flex h-full min-h-64 flex-col justify-end overflow-hidden rounded-2xl p-5 text-white",
                i === 0 && "lg:min-h-[33rem] lg:p-7",
              )}
            >
              <Image
                src={cover!.src}
                alt=""
                fill
                sizes={i === 0 ? "(min-width: 1024px) 50vw, 80vw" : "(min-width: 1024px) 25vw, 80vw"}
                className="-z-20 object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span
                className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950/90 via-navy-950/35 to-navy-950/0"
                aria-hidden="true"
              />
              <span
                className="absolute top-4 right-4 inline-flex size-10 items-center justify-center rounded-full bg-white/90 text-navy-900 transition-transform group-hover:rotate-45"
                aria-hidden="true"
              >
                <ArrowUpRight className="size-5" />
              </span>

              <span className="text-xs font-semibold tracking-[0.14em] text-white/85 uppercase">
                {t("byMonthCount", { count: list.length })}
              </span>
              <span
                className={cn(
                  "mt-1 font-heading text-3xl leading-none font-extrabold text-white",
                  i === 0 && "lg:text-5xl",
                )}
              >
                {tm(String(m))}
              </span>
              <span className="mt-2 line-clamp-1 text-sm text-white/90">{places.join(" · ")}</span>
              {min !== null && (
                <span className="mt-3 inline-flex w-fit items-baseline gap-1 rounded-full bg-biss-600 px-3 py-1 text-sm font-semibold">
                  {tc("from")} <Price km={min} className="font-heading font-extrabold tabular" />
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {rest.length > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="font-semibold text-navy-900">{t("byMonthMore")}</span>
          {rest.map(({ m, list }) => (
            <Link
              key={m}
              href={`/putovanja?mjesec=${m}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 font-semibold text-navy-900 ring-1 ring-border hover:ring-navy-900"
            >
              {tm(String(m))} <span className="text-xs font-medium text-muted-foreground">{list.length}</span>
            </Link>
          ))}
        </p>
      )}
    </>
  );
}
