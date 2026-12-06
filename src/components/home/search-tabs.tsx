"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeftRight, Bus, Compass, Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useRouter } from "@/i18n/navigation";
import { NativeSelect } from "@/components/forms/native-select";
import { todayISO } from "@/lib/schedule";
import { usePriceFormatter } from "@/components/providers/currency-provider";
import { cn } from "@/lib/utils";

/**
 * Pretraga na početnoj: "Autobuska karta" → /linije?od=&do=&datum=, "Putovanje" → /putovanja?q=&mjesec=&max=
 * Polja Od/Do imaju prijedloge (datalist) iz svih stanica.
 */
export function SearchTabs({ places, months, className }: { places: string[]; months: number[]; className?: string }) {
  const t = useTranslations("search");
  const tm = useTranslations("months");
  const router = useRouter();
  const formatPrice = usePriceFormatter();
  const id = useId();
  const [from, setFrom] = useState("Sarajevo");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [returnTrip, setReturnTrip] = useState(false);

  const submitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (from.trim()) q.set("od", from.trim());
    if (to.trim()) q.set("do", to.trim());
    if (date) q.set("datum", date);
    if (returnTrip) q.set("povratna", "1");
    router.push(`/linije?${q}#rezultati`);
  };

  const submitTrip = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const q = new URLSearchParams();
    for (const [k, v] of fd.entries()) if (typeof v === "string" && v.trim()) q.set(k, v.trim());
    router.push(`/putovanja?${q}`);
  };

  return (
    <div className={cn("rounded-2xl bg-white p-2 shadow-lift ring-1 ring-black/5 sm:p-3", className)}>
      <Tabs defaultValue="ticket">
        <TabsList className="w-full sm:w-auto" aria-label={t("searchLabel")}>
          <TabsTrigger value="ticket" className="gap-2 px-4">
            <Bus className="size-4" aria-hidden="true" />
            {t("tabTicket")}
          </TabsTrigger>
          <TabsTrigger value="trip" className="gap-2 px-4">
            <Compass className="size-4" aria-hidden="true" />
            {t("tabTrip")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ticket" className="p-2 sm:p-3">
          <form onSubmit={submitTicket} className="grid gap-3 md:grid-cols-[1fr_auto_1fr_11rem_auto] md:items-end">
            <datalist id={`${id}-places`}>
              {places.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-from`}>{t("from")}</Label>
              <Input id={`${id}-from`} list={`${id}-places`} value={from} onChange={(e) => setFrom(e.target.value)} placeholder={t("fromPlaceholder")} autoComplete="off" />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="justify-self-center max-md:-my-2 max-md:rotate-90"
              onClick={() => {
                setFrom(to);
                setTo(from);
              }}
              aria-label={t("swap")}
            >
              <ArrowLeftRight className="size-4" aria-hidden="true" />
            </Button>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-to`}>{t("to")}</Label>
              <Input id={`${id}-to`} list={`${id}-places`} value={to} onChange={(e) => setTo(e.target.value)} placeholder={t("toPlaceholder")} autoComplete="off" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-date`}>{t("date")}</Label>
              <Input id={`${id}-date`} type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <Button type="submit" size="lg" className="w-full md:w-auto">
              <Search className="size-4" aria-hidden="true" />
              {t("findTicket")}
            </Button>
            <div className="flex items-center gap-2 md:col-span-5">
              <Checkbox id={`${id}-return`} checked={returnTrip} onCheckedChange={(v) => setReturnTrip(v === true)} className="size-5" />
              <Label htmlFor={`${id}-return`} className="min-h-11 font-normal">
                {t("returnTrip")}
              </Label>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="trip" className="p-2 sm:p-3">
          <form onSubmit={submitTrip} className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end">
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-q`}>{t("destination")}</Label>
              <Input id={`${id}-q`} name="q" placeholder={t("destinationPlaceholder")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-month`}>{t("month")}</Label>
              <NativeSelect id={`${id}-month`} name="mjesec" defaultValue="">
                <option value="">{t("anyMonth")}</option>
                {months.map((m) => (
                  <option key={m} value={m}>
                    {tm(String(m))}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-budget`}>{t("budget")}</Label>
              <NativeSelect id={`${id}-budget`} name="max" defaultValue="">
                <option value="">{t("anyBudget")}</option>
                {[100, 200, 300, 500, 800].map((b) => (
                  <option key={b} value={b}>
                    {t("budgetUpTo", { price: formatPrice(b) })}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <Button type="submit" size="lg" className="w-full md:w-auto">
              <Search className="size-4" aria-hidden="true" />
              {t("findTrip")}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
