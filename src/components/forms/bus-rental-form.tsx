"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { rentalSchema, type RentalInput } from "@/lib/inquiry-schemas";
import { todayISO } from "@/lib/schedule";
import { useInquirySubmit } from "@/hooks/use-inquiry-submit";
import { NativeSelect } from "./native-select";
import { Field } from "./field";
import { ContactFields, useErrorText } from "./contact-fields";
import { InquirySuccess } from "./inquiry-success";

const TYPES = ["oneway", "return", "multiday", "airport", "event"] as const;

export function BusRentalForm() {
  const t = useTranslations("rental");
  const tf = useTranslations("forms");
  const tc = useTranslations("common");
  const err = useErrorText();
  const form = useForm<RentalInput>({
    resolver: zodResolver(rentalSchema),
    defaultValues: {
      origin: "",
      destination: "",
      date: "",
      returnDate: "",
      passengers: 30,
      type: "return",
      note: "",
      name: "",
      phone: "",
      email: "",
      website: "",
    },
  });
  const { register, control, handleSubmit, formState, setError } = form;
  const e = formState.errors;
  const { submit, successId, formError, reset } = useInquirySubmit<RentalInput>("rental", setError);
  const today = todayISO();

  if (successId) return <InquirySuccess id={successId} onReset={() => (reset(), form.reset())} />;

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="rn-type" label={t("type")} required className="sm:col-span-2">
          <NativeSelect {...register("type")}>
            {TYPES.map((v) => (
              <option key={v} value={v}>
                {t(`types.${v}`)}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field id="rn-origin" label={t("origin")} required error={err(e.origin?.message)}>
          <Input placeholder="Zenica" {...register("origin")} />
        </Field>
        <Field id="rn-destination" label={t("destination")} required error={err(e.destination?.message)}>
          <Input placeholder="Mostar" {...register("destination")} />
        </Field>
        <Field id="rn-date" label={t("date")} required error={err(e.date?.message)}>
          <Input type="date" min={today} {...register("date")} />
        </Field>
        <Field id="rn-return" label={t("returnDate")} hint={tc("optional")} error={err(e.returnDate?.message)}>
          <Input type="date" min={today} {...register("returnDate")} />
        </Field>
        <Field id="rn-pax" label={t("passengers")} required error={err(e.passengers?.message)}>
          <Input type="number" inputMode="numeric" min={1} max={300} {...register("passengers")} />
        </Field>
      </div>
      <ContactFields register={register} control={control} errors={e} idPrefix="rn" />
      <Field id="rn-note" label={tf("message")}>
        <Textarea rows={3} {...register("note")} />
      </Field>
      {formError && (
        <p role="alert" className="rounded-xl bg-biss-50 p-3 text-sm font-medium text-biss-700">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? tf("sending") : tf("send")}
      </Button>
    </form>
  );
}
