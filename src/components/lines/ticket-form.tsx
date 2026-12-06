"use client";

import { useEffect, useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { LineDTO } from "@/lib/data";
import { ticketSchema, type TicketInput } from "@/lib/inquiry-schemas";
import { upcomingLineDates, type Direction } from "@/lib/schedule";
import { formatDate, parseISODate, toISODate } from "@/lib/format";
import type { Locale } from "@/i18n/routing";
import { usePriceFormatter } from "@/components/providers/currency-provider";
import { useInquirySubmit } from "@/hooks/use-inquiry-submit";
import { NativeSelect } from "@/components/forms/native-select";
import { Counter, Field } from "@/components/forms/field";
import { ContactFields, useErrorText } from "@/components/forms/contact-fields";
import { InquirySuccess } from "@/components/forms/inquiry-success";
import { cn } from "@/lib/utils";

type PassengerKey = "adults" | "children" | "seniors" | "students";

/** Cijena po putniku za tip karte, s popustom ako postoji za tu kategoriju putnika. */
export function ticketTotal(line: LineDTO, tripType: "oneWay" | "return", counts: Record<PassengerKey, number>) {
  const base = line.prices[tripType];
  const rows = (Object.keys(counts) as PassengerKey[]).map((key) => {
    const n = counts[key] || 0;
    const discount =
      key === "adults"
        ? undefined
        : line.discounts.find((d) => d.passenger === key && (d.appliesTo === tripType || d.appliesTo === "both"));
    const unit = discount ? Math.round(base * (1 - discount.percent / 100) * 100) / 100 : base;
    return { key, n, unit, discount: discount?.percent ?? 0, sum: unit * n };
  });
  return { rows: rows.filter((r) => r.n > 0), total: rows.reduce((s, r) => s + r.sum, 0) };
}

export function TicketForm({ line }: { line: LineDTO }) {
  const t = useTranslations("ticket");
  const tc = useTranslations("common");
  const tf = useTranslations("forms");
  const locale = useLocale() as Locale;
  const err = useErrorText();
  const format = usePriceFormatter();

  const outboundDates = useMemo(() => upcomingLineDates(line, "outbound"), [line]);

  const form = useForm<TicketInput>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      lineSlug: line.slug,
      direction: "outbound",
      tripType: "oneWay",
      date: outboundDates[0] ?? "",
      returnDate: "",
      fromStop: "",
      toStop: "",
      adults: 1,
      children: 0,
      seniors: 0,
      students: 0,
      note: "",
      name: "",
      phone: "",
      email: "",
      website: "",
    },
  });
  const { register, control, handleSubmit, setValue, formState, setError } = form;
  const { submit, successId, formError, reset } = useInquirySubmit<TicketInput>("ticket", setError);

  const [direction, tripType, date, adults, children, seniors, students] = useWatch({
    control,
    name: ["direction", "tripType", "date", "adults", "children", "seniors", "students"],
  });

  // Stanice u izabranom smjeru (bez graničnih prelaza)
  const stops = useMemo(() => {
    const key = direction === "outbound" ? "timeOutbound" : "timeInbound";
    const ordered = direction === "outbound" ? line.stops : [...line.stops].reverse();
    return ordered.filter((s) => s[key] !== null && !s.isBorder).map((s) => s.name);
  }, [direction, line.stops]);

  const dates = useMemo(() => upcomingLineDates(line, direction as Direction), [line, direction]);
  const returnDir: Direction = direction === "outbound" ? "inbound" : "outbound";
  const returnDates = useMemo(() => {
    if (!date) return [];
    const next = parseISODate(date);
    next.setDate(next.getDate() + 1);
    // povratna karta važi returnValidityDays; nudimo datume u prozoru prodaje od dana nakon polaska
    return upcomingLineDates({ ...line, bookingWindowDays: Math.min(line.returnValidityDays, 90) }, returnDir, 40, toISODate(next));
  }, [date, line, returnDir]);

  // Kad se promijeni smjer: postavi prvi mogući datum i krajnje stanice
  useEffect(() => {
    setValue("date", dates[0] ?? "");
    setValue("fromStop", stops[0] ?? "");
    setValue("toStop", stops[stops.length - 1] ?? "");
    setValue("returnDate", "");
  }, [dates, stops, setValue]);

  // Preselect smjera iz URL-a (?smjer=povratak) i datuma (?datum=)
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const dir: Direction = sp.get("smjer") === "povratak" ? "inbound" : "outbound";
      if (dir === "inbound") setValue("direction", "inbound");
      const d = sp.get("datum");
      const r = sp.get("povratak");
      const pax = Number.parseInt(sp.get("putnika") ?? "", 10);
      if (pax > 1 && pax <= 9) setValue("adults", pax);
      if (sp.get("povratna") === "1" || r) setValue("tripType", "return");
      setTimeout(() => {
        const dates = upcomingLineDates(line, dir);
        const out = d && dates.includes(d) ? d : null;
        if (out) setValue("date", out);
        // Povratak: samo ako je u ponudi (dan nakon polaska, unutar važenja povratne karte)
        if (r && out && r > out) {
          const next = parseISODate(out);
          next.setDate(next.getDate() + 1);
          const back: Direction = dir === "outbound" ? "inbound" : "outbound";
          const ok = upcomingLineDates({ ...line, bookingWindowDays: Math.min(line.returnValidityDays, 90) }, back, 40, toISODate(next)).includes(r);
          if (ok) setTimeout(() => setValue("returnDate", r), 0);
        }
      }, 0);
    } catch {}
    // samo na mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { rows, total } = ticketTotal(line, tripType, { adults, children, seniors, students });
  const passengerLabel: Record<PassengerKey, string> = {
    adults: t("adults"),
    children: t("children"),
    seniors: t("seniors"),
    students: t("students"),
  };
  const discountFor = (key: PassengerKey) =>
    line.discounts.find((d) => d.passenger === key && (d.appliesTo === tripType || d.appliesTo === "both"));

  if (successId) return <InquirySuccess id={successId} onReset={() => (reset(), form.reset())} />;

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative grid gap-6">
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="sr-only">{t("direction")}</legend>
        <Field id="tk-direction" label={t("direction")} required>
          <NativeSelect {...register("direction")}>
            <option value="outbound">
              {line.outbound.from} → {line.to}
            </option>
            <option value="inbound">
              {line.inbound.from} → {line.from}
            </option>
          </NativeSelect>
        </Field>
        <Controller
          control={control}
          name="tripType"
          render={({ field }) => (
            <div className="grid gap-1.5">
              <span id="tk-type-label" className="text-sm font-medium">
                {t("ticketType")}
              </span>
              <div role="radiogroup" aria-labelledby="tk-type-label" className="grid grid-cols-2 gap-1 rounded-md bg-navy-50 p-1">
                {(["oneWay", "return"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={field.value === v}
                    onClick={() => field.onChange(v)}
                    className={cn(
                      "min-h-9 rounded-lg text-sm font-semibold",
                      field.value === v ? "bg-white text-navy-900 shadow-sm" : "text-navy-700",
                    )}
                  >
                    {v === "oneWay" ? t("outboundOnly") : t("returnTrip")}
                  </button>
                ))}
              </div>
            </div>
          )}
        />
        <Field id="tk-from" label={t("fromStop")} required error={err(formState.errors.fromStop?.message)}>
          <NativeSelect {...register("fromStop")}>
            {stops.slice(0, -1).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field id="tk-to" label={t("toStop")} required error={err(formState.errors.toStop?.message)}>
          <NativeSelect {...register("toStop")}>
            {stops.slice(1).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field id="tk-date" label={t("date")} required hint={t("dateHint")} error={err(formState.errors.date?.message)}>
          <NativeSelect {...register("date")} disabled={!dates.length}>
            {dates.length ? (
              dates.map((d) => (
                <option key={d} value={d}>
                  {formatDate(d, locale, "weekdayLong")}
                </option>
              ))
            ) : (
              <option value="">{t("noDates", { days: line.bookingWindowDays })}</option>
            )}
          </NativeSelect>
        </Field>
        {tripType === "return" && (
          <Field id="tk-return" label={t("returnDate")} error={err(formState.errors.returnDate?.message)} hint={tc("optional")}>
            <NativeSelect {...register("returnDate")}>
              <option value="">—</option>
              {returnDates.map((d) => (
                <option key={d} value={d}>
                  {formatDate(d, locale, "weekdayLong")}
                </option>
              ))}
            </NativeSelect>
          </Field>
        )}
      </fieldset>

      <fieldset className="rounded-lg border p-4">
        <legend className="px-1 text-sm font-semibold">{t("passengers")}</legend>
        <div className="divide-y">
          {(["adults", "children", "seniors", "students"] as const).map((key) => {
            const d = discountFor(key);
            return (
              <Controller
                key={key}
                control={control}
                name={key}
                render={({ field }) => (
                  <Counter
                    id={`tk-${key}`}
                    label={passengerLabel[key]}
                    sublabel={d ? `−${d.percent}% · ${d.label}` : undefined}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            );
          })}
        </div>
        {formState.errors.adults && (
          <p role="alert" className="mt-2 text-sm font-medium text-destructive">
            {err(formState.errors.adults.message)}
          </p>
        )}
      </fieldset>

      <ContactFields register={register} control={control} errors={formState.errors} idPrefix="tk" />

      <Field id="tk-note" label={tf("message")}>
        <Textarea rows={3} {...register("note")} />
      </Field>

      <div className="rounded-lg bg-navy-50 p-4" aria-live="polite">
        <ul className="space-y-1 text-sm">
          {rows.map((r) => (
            <li key={r.key} className="flex justify-between gap-2">
              <span>
                {r.n} × {passengerLabel[r.key]} {r.discount ? `(−${r.discount}%)` : ""}
              </span>
              <span className="tabular-nums">{format(r.sum)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 flex items-baseline justify-between border-t border-navy-100 pt-2">
          <span className="font-semibold">{t("total")}</span>
          <span className="font-heading text-2xl font-extrabold tabular-nums">{format(total)}</span>
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{t("totalNote")}</p>
      </div>

      {formError && (
        <p role="alert" className="rounded-md bg-biss-50 p-3 text-sm font-medium text-biss-700">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={formState.isSubmitting || !dates.length}>
        {formState.isSubmitting ? tf("sending") : t("submit")}
      </Button>
    </form>
  );
}
