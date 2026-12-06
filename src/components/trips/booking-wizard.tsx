"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { TripDTO } from "@/lib/data";
import { tripBookingSchema, type TripBookingInput } from "@/lib/inquiry-schemas";
import { formatDateRange } from "@/lib/format";
import type { Locale } from "@/i18n/routing";
import { usePriceFormatter } from "@/components/providers/currency-provider";
import { AvailabilityBadge } from "@/components/shared/availability-badge";
import { useInquirySubmit } from "@/hooks/use-inquiry-submit";
import { Counter, Field } from "@/components/forms/field";
import { ContactFields, useErrorText } from "@/components/forms/contact-fields";
import { InquirySuccess } from "@/components/forms/inquiry-success";
import { cn } from "@/lib/utils";

export const SELECT_DEPARTURE_EVENT = "bt:select-departure";

/** Rezervacija u 3 koraka: termin i ukrcaj → putnici → kontakt, sa sažetkom cijene. */
export function BookingWizard({ trip }: { trip: TripDTO }) {
  const t = useTranslations("wizard");
  const tt = useTranslations("trip");
  const tc = useTranslations("common");
  const tf = useTranslations("forms");
  const locale = useLocale() as Locale;
  const format = usePriceFormatter();
  const err = useErrorText();
  const [step, setStep] = useState(1);

  const firstOpen = trip.departures.find((d) => d.status !== "soldout" && d.seatsLeft > 0);
  const form = useForm<TripBookingInput>({
    resolver: zodResolver(tripBookingSchema),
    defaultValues: {
      tripSlug: trip.slug,
      departureDate: firstOpen?.date ?? "",
      pickup: trip.pickupPoints[0]?.city ?? "",
      passengers: Object.fromEntries(trip.prices.map((p) => [p.key, p.key === "adult" ? 2 : 0])),
      note: "",
      name: "",
      phone: "",
      email: "",
      website: "",
    },
  });
  const { control, register, handleSubmit, trigger, setValue, formState, setError } = form;
  const { submit, successId, formError, reset } = useInquirySubmit<TripBookingInput>("trip", setError);
  const [departureDate, pickup, passengers] = useWatch({ control, name: ["departureDate", "pickup", "passengers"] });

  // Klik na "Rezerviši" u listi termina bira termin i vraća na prvi korak
  useEffect(() => {
    const onSelect = (e: Event) => {
      const date = (e as CustomEvent<string>).detail;
      setValue("departureDate", date, { shouldValidate: true });
      setStep(1);
    };
    window.addEventListener(SELECT_DEPARTURE_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_DEPARTURE_EVENT, onSelect);
  }, [setValue]);

  const departure = trip.departures.find((d) => d.date === departureDate);
  const people = Object.entries(passengers ?? {})
    .filter(([k]) => k !== "single")
    .reduce((s, [, n]) => s + (Number(n) || 0), 0);
  const lines = useMemo(
    () =>
      trip.prices
        .map((p) => ({ ...p, n: Number(passengers?.[p.key] ?? 0), sum: p.amount * Number(passengers?.[p.key] ?? 0) }))
        .filter((r) => r.n > 0),
    [passengers, trip.prices],
  );
  const total = lines.reduce((s, r) => s + r.sum, 0);
  const deposit = Math.round(total * (trip.depositPercent / 100));
  const overCapacity = departure ? people > departure.seatsLeft : false;

  const next = async () => {
    const ok =
      step === 1 ? await trigger(["departureDate", "pickup"]) : step === 2 ? await trigger(["passengers"]) && !overCapacity : true;
    if (ok) setStep((s) => Math.min(3, s + 1));
  };

  if (!trip.departures.length || !firstOpen) {
    return <p className="rounded-2xl bg-sand-100 p-4 text-navy-800">{tt("selectDeparture")}: —</p>;
  }
  if (successId) return <InquirySuccess id={successId} onReset={() => (reset(), form.reset(), setStep(1))} />;

  const steps = [t("step1"), t("step2"), t("step3")];

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative">
      {/* Indikator koraka */}
      <ol className="mb-6 grid grid-cols-3 gap-2" aria-label={t("stepOf", { step, total: 3 })}>
        {steps.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          return (
            <li key={label} aria-current={n === step ? "step" : undefined}>
              <button
                type="button"
                disabled={n > step}
                onClick={() => n < step && setStep(n)}
                className="flex w-full flex-col items-start gap-1.5 text-left disabled:cursor-default"
              >
                <span className={cn("h-1.5 w-full rounded-full", n <= step ? "bg-biss-600" : "bg-navy-100")} />
                <span className={cn("flex items-center gap-1 text-xs font-semibold sm:text-sm", n === step ? "text-navy-900" : "text-muted-foreground")}>
                  {done && <Check className="size-3.5 text-ok-700" aria-hidden="true" />}
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="sr-only" aria-live="polite">
        {t("stepOf", { step, total: 3 })}: {steps[step - 1]}
      </p>

      {step === 1 && (
        <div className="grid gap-6">
          <Controller
            control={control}
            name="departureDate"
            render={({ field }) => (
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">{t("departure")}</legend>
                <div className="grid gap-2" role="radiogroup">
                  {trip.departures.map((d) => {
                    const disabled = d.status === "soldout" || d.seatsLeft === 0;
                    const checked = field.value === d.date;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        disabled={disabled}
                        onClick={() => field.onChange(d.date)}
                        className={cn(
                          "flex min-h-14 items-center justify-between gap-3 rounded-xl border-2 bg-white px-4 py-2 text-left transition",
                          checked ? "border-navy-900 shadow-sm" : "border-border hover:border-navy-600",
                          disabled && "cursor-not-allowed opacity-55 hover:border-border",
                        )}
                      >
                        <span className="font-semibold text-navy-900">{formatDateRange(d.date, trip.durationDays, locale)}</span>
                        <AvailabilityBadge departure={d} />
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          />
          <Controller
            control={control}
            name="pickup"
            render={({ field }) => (
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">{t("pickup")}</legend>
                <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
                  {trip.pickupPoints.map((p) => (
                    <button
                      key={p.city}
                      type="button"
                      role="radio"
                      aria-checked={field.value === p.city}
                      onClick={() => field.onChange(p.city)}
                      className={cn(
                        "flex min-h-12 items-center gap-3 rounded-xl border-2 bg-white px-3 py-2 text-left",
                        field.value === p.city ? "border-navy-900" : "border-border hover:border-navy-600",
                      )}
                    >
                      <MapPin className="size-4 shrink-0 text-biss-600" aria-hidden="true" />
                      <span className="flex-1">
                        <span className="block font-semibold text-navy-900">{p.city}</span>
                        {p.place && <span className="block text-xs text-muted-foreground">{p.place}</span>}
                      </span>
                      <span className="font-heading font-bold tabular-nums">{p.time}</span>
                    </button>
                  ))}
                </div>
                {formState.errors.pickup && <p className="mt-1 text-sm text-destructive">{err(formState.errors.pickup.message)}</p>}
              </fieldset>
            )}
          />
        </div>
      )}

      {step === 2 && (
        <fieldset className="rounded-2xl border p-4">
          <legend className="px-1 text-sm font-semibold">{tc("perPerson")}</legend>
          <div className="divide-y">
            {trip.prices.map((p) => (
              <Controller
                key={p.key}
                control={control}
                name={`passengers.${p.key}`}
                render={({ field }) => (
                  <Counter
                    id={`bw-${p.key}`}
                    label={p.label}
                    sublabel={format(p.amount)}
                    value={Number(field.value ?? 0)}
                    onChange={field.onChange}
                    max={p.key === "single" ? 10 : Math.min(40, departure?.seatsLeft ?? 40)}
                  />
                )}
              />
            ))}
          </div>
          {(formState.errors.passengers || people === 0) && formState.isSubmitted && (
            <p role="alert" className="mt-2 text-sm font-medium text-destructive">{t("atLeastOne")}</p>
          )}
          {overCapacity && departure && (
            <p role="alert" className="mt-2 text-sm font-medium text-warn-700">
              {t("overCapacity", { count: departure.seatsLeft })}
            </p>
          )}
        </fieldset>
      )}

      {step === 3 && (
        <div className="grid gap-5">
          <ContactFields register={register} control={control} errors={formState.errors} idPrefix="bw" />
          <Field id="bw-note" label={t("note")}>
            <Textarea rows={3} placeholder={t("notePlaceholder")} {...register("note")} />
          </Field>
        </div>
      )}

      {/* Sažetak cijene */}
      <div className="mt-6 rounded-2xl bg-navy-50 p-4" aria-live="polite">
        <h3 className="text-sm font-semibold">{t("summary")}</h3>
        <p className="mt-1 text-sm text-navy-800">
          {departure ? formatDateRange(departure.date, trip.durationDays, locale) : "—"}
          {pickup && <> · {pickup} {trip.pickupPoints.find((p) => p.city === pickup)?.time}</>}
        </p>
        <ul className="mt-2 space-y-1 text-sm">
          {lines.map((r) => (
            <li key={r.key} className="flex justify-between gap-2">
              <span>
                {r.n} × {r.label}
              </span>
              <span className="tabular-nums">{format(r.sum)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 flex items-baseline justify-between border-t border-navy-100 pt-2">
          <span className="font-semibold">{t("total")}</span>
          <span className="font-heading text-2xl font-extrabold tabular-nums">{format(total)}</span>
        </p>
        <p className="flex justify-between text-sm text-muted-foreground">
          <span>{t("deposit", { percent: trip.depositPercent })}</span>
          <span className="tabular-nums">{format(deposit)}</span>
        </p>
      </div>

      {formError && (
        <p role="alert" className="mt-4 rounded-xl bg-biss-50 p-3 text-sm font-medium text-biss-700">
          {formError}
        </p>
      )}

      <div className="mt-5 flex gap-2">
        {step > 1 && (
          <Button type="button" variant="outline" size="lg" onClick={() => setStep((s) => s - 1)}>
            <ChevronLeft className="size-4" aria-hidden="true" />
            {tc("back")}
          </Button>
        )}
        {step < 3 ? (
          <Button type="button" size="lg" className="flex-1" onClick={next}>
            {tc("next")}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" size="lg" className="flex-1" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? tf("sending") : t("submit")}
          </Button>
        )}
      </div>
    </form>
  );
}
