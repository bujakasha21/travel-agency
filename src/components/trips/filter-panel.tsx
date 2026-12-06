"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NativeSelect } from "@/components/forms/native-select";
import { usePriceFormatter } from "@/components/providers/currency-provider";
import type { TripCategory } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export type TripFilterState = {
  q: string;
  month: string;
  categories: TripCategory[];
  min: number;
  max: number;
  duration: string;
  pickup: string;
  sort: string;
};

type Facets = { minPrice: number; maxPrice: number; pickups: string[]; months: number[] };

const CATEGORIES: TripCategory[] = ["advent", "nova-godina", "shopping", "vikend", "visednevno", "ljeto"];

/** Stanje filtera → URL (dijeljivi linkovi). Podrazumijevane vrijednosti se ne pišu u URL. */
export function filtersToQuery(f: TripFilterState, facets: Facets) {
  const q = new URLSearchParams();
  if (f.q) q.set("q", f.q);
  if (f.month) q.set("mjesec", f.month);
  if (f.categories.length) q.set("vrsta", f.categories.join(","));
  if (f.min > facets.minPrice) q.set("min", String(f.min));
  if (f.max < facets.maxPrice) q.set("max", String(f.max));
  if (f.duration) q.set("trajanje", f.duration);
  if (f.pickup) q.set("polazak", f.pickup);
  if (f.sort && f.sort !== "date") q.set("sort", f.sort);
  return q;
}

function Chip({ active, onClick, children, role = "checkbox" }: { active: boolean; onClick: () => void; children: React.ReactNode; role?: "checkbox" | "radio" }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "min-h-10 rounded-full px-3.5 text-sm font-medium ring-1 transition-colors",
        active ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-800 ring-border hover:ring-navy-700",
      )}
    >
      {children}
    </button>
  );
}

function PriceFilter({ min, max, facets, update }: { min: number; max: number; facets: Facets; update: (p: Partial<TripFilterState>) => void }) {
  const t = useTranslations("trips");
  const format = usePriceFormatter();
  // slider mijenja lokalno, URL tek kad korisnik pusti
  const [range, setRange] = useState<[number, number]>([min, max]);
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-semibold text-navy-900">{t("price")}</legend>
      <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
        {t("priceRange", { min: format(range[0]), max: format(range[1]) })}
      </p>
      <Slider
        min={facets.minPrice}
        max={facets.maxPrice}
        step={10}
        value={range}
        onValueChange={(v) => setRange([v[0], v[1]])}
        onValueCommit={(v) => update({ min: v[0], max: v[1] })}
        aria-label={t("price")}
        className="py-2"
      />
    </fieldset>
  );
}

function Filters({ state, facets, update }: { state: TripFilterState; facets: Facets; update: (p: Partial<TripFilterState>) => void }) {
  const t = useTranslations("trips");
  const tm = useTranslations("months");
  const tcat = useTranslations("categories");

  return (
    <div className="grid gap-7">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy-900">{t("month")}</legend>
        <div role="radiogroup" aria-label={t("month")} className="flex flex-wrap gap-2">
          <Chip role="radio" active={!state.month} onClick={() => update({ month: "" })}>
            {t("durationAny")}
          </Chip>
          {facets.months.map((m) => (
            <Chip key={m} role="radio" active={state.month === String(m)} onClick={() => update({ month: state.month === String(m) ? "" : String(m) })}>
              {tm(String(m))}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy-900">{t("category")}</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const active = state.categories.includes(c);
            return (
              <Chip key={c} active={active} onClick={() => update({ categories: active ? state.categories.filter((x) => x !== c) : [...state.categories, c] })}>
                {tcat(c)}
              </Chip>
            );
          })}
        </div>
      </fieldset>

      {/* key: kad se URL promijeni (npr. "Očisti filtere"), slider kreće od nove vrijednosti */}
      <PriceFilter key={`${state.min}-${state.max}`} min={state.min} max={state.max} facets={facets} update={update} />

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy-900">{t("duration")}</legend>
        <div role="radiogroup" aria-label={t("duration")} className="flex flex-wrap gap-2">
          {[
            { v: "", l: t("durationAny") },
            { v: "1", l: t("duration1") },
            { v: "2-3", l: t("duration2") },
            { v: "4+", l: t("duration4") },
          ].map((o) => (
            <Chip key={o.v} role="radio" active={state.duration === o.v} onClick={() => update({ duration: o.v })}>
              {o.l}
            </Chip>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-1.5">
        <label htmlFor="flt-pickup" className="text-sm font-semibold text-navy-900">
          {t("pickup")}
        </label>
        <NativeSelect id="flt-pickup" value={state.pickup} onChange={(e) => update({ pickup: e.target.value })}>
          <option value="">{t("pickupAny")}</option>
          {facets.pickups.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </NativeSelect>
      </div>
    </div>
  );
}

export function FilterPanel({ state, facets, resultCount }: { state: TripFilterState; facets: Facets; resultCount: number }) {
  const t = useTranslations("trips");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  const update = (patch: Partial<TripFilterState>) => {
    const q = filtersToQuery({ ...state, ...patch }, facets);
    start(() => router.replace(`${pathname}${q.size ? `?${q}` : ""}`, { scroll: false }));
  };
  const clear = () => start(() => router.replace(pathname, { scroll: false }));
  const activeCount =
    (state.month ? 1 : 0) +
    state.categories.length +
    (state.min > facets.minPrice || state.max < facets.maxPrice ? 1 : 0) +
    (state.duration ? 1 : 0) +
    (state.pickup ? 1 : 0) +
    (state.q ? 1 : 0);

  return (
    <>
      {/* Desktop: bočna kolona */}
      <aside aria-label={t("filters")} className={cn("hidden lg:row-span-2 lg:block", pending && "opacity-70")}>
        <div className="sticky top-24 rounded-2xl bg-white p-5 shadow-card ring-1 ring-border/60">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold">{t("filters")}</h2>
            {activeCount > 0 && (
              <button type="button" onClick={clear} className="min-h-9 text-sm font-medium text-navy-700 underline underline-offset-2">
                {t("clearFilters")}
              </button>
            )}
          </div>
          <Filters state={state} facets={facets} update={update} />
        </div>
      </aside>

      {/* Toolbar: mobilni filteri (bottom sheet) + sortiranje */}
      <div className="flex items-center gap-2 lg:col-start-2">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="lg:hidden">
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              {t("showFilters")}
              {activeCount > 0 && <span className="rounded-full bg-biss-600 px-1.5 text-xs text-white">{activeCount}</span>}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[88dvh] gap-0 rounded-t-3xl p-0">
            <SheetHeader className="border-b p-4">
              <SheetTitle>{t("filters")}</SheetTitle>
              <SheetDescription className="sr-only">{t("intro")}</SheetDescription>
            </SheetHeader>
            <div className={cn("overflow-y-auto p-4", pending && "opacity-70")}>
              <Filters state={state} facets={facets} update={update} />
            </div>
            <SheetFooter className="flex-row gap-2 border-t p-4">
              <Button variant="outline" onClick={clear} disabled={!activeCount}>
                <X className="size-4" aria-hidden="true" />
                {t("clearFilters")}
              </Button>
              <Button className="flex-1" onClick={() => setOpen(false)}>
                {t("applyFilters", { count: resultCount })}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        <p className="text-sm text-muted-foreground max-sm:hidden" aria-live="polite">
          {t("results", { count: resultCount })}
        </p>
        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="flt-sort" className="text-sm font-medium text-navy-800 max-sm:sr-only">
            {t("sort")}
          </label>
          <NativeSelect id="flt-sort" value={state.sort || "date"} onChange={(e) => update({ sort: e.target.value })} className="w-auto">
            <option value="date">{t("sortDate")}</option>
            <option value="price-asc">{t("sortPriceAsc")}</option>
            <option value="price-desc">{t("sortPriceDesc")}</option>
          </NativeSelect>
        </div>
      </div>
    </>
  );
}
