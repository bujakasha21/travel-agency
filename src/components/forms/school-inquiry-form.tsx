"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { schoolSchema, type SchoolInput } from "@/lib/inquiry-schemas";
import { useInquirySubmit } from "@/hooks/use-inquiry-submit";
import { NativeSelect } from "./native-select";
import { Field } from "./field";
import { ContactFields, useErrorText } from "./contact-fields";
import { InquirySuccess } from "./inquiry-success";

const MONTHS = [9, 10, 11, 3, 4, 5, 6];
export const SCHOOL_OFFER_EVENT = "bt:school-offer";

export function SchoolInquiryForm({
  destinations,
  defaultDestination = "",
  defaultLevel = "osnovna",
}: {
  destinations: string[];
  defaultDestination?: string;
  defaultLevel?: "osnovna" | "srednja";
}) {
  const t = useTranslations("school");
  const tf = useTranslations("forms");
  const tm = useTranslations("months");
  const err = useErrorText();
  const form = useForm<SchoolInput>({
    resolver: zodResolver(schoolSchema),
    defaultValues: {
      school: "",
      city: "",
      level: defaultLevel,
      grade: "",
      students: 40,
      teachers: 3,
      month: "",
      destination: defaultDestination,
      durationDays: 2,
      note: "",
      name: "",
      phone: "",
      email: "",
      website: "",
    },
  });
  const { register, control, handleSubmit, formState, setError, setValue } = form;

  // "Zatraži ponudu" na kartici programa unaprijed bira destinaciju i vrstu škole
  useEffect(() => {
    const onOffer = (ev: Event) => {
      const d = (ev as CustomEvent<{ destination: string; level: "osnovna" | "srednja" }>).detail;
      setValue("destination", d.destination);
      setValue("level", d.level);
    };
    window.addEventListener(SCHOOL_OFFER_EVENT, onOffer);
    return () => window.removeEventListener(SCHOOL_OFFER_EVENT, onOffer);
  }, [setValue]);
  const e = formState.errors;
  const { submit, successId, formError, reset } = useInquirySubmit<SchoolInput>("school", setError);

  if (successId) return <InquirySuccess id={successId} onReset={() => (reset(), form.reset())} />;

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="sc-school" label={t("schoolName")} required error={err(e.school?.message)}>
          <Input autoComplete="organization" {...register("school")} />
        </Field>
        <Field id="sc-city" label={t("city")} required error={err(e.city?.message)}>
          <Input autoComplete="address-level2" {...register("city")} />
        </Field>
        <Field id="sc-level" label={t("level")} required>
          <NativeSelect {...register("level")}>
            <option value="osnovna">{t("tabPrimary")}</option>
            <option value="srednja">{t("tabSecondary")}</option>
          </NativeSelect>
        </Field>
        <Field id="sc-grade" label={t("grade")} required error={err(e.grade?.message)}>
          <Input placeholder="npr. VIII" {...register("grade")} />
        </Field>
        <Field id="sc-students" label={t("students")} required error={err(e.students?.message)}>
          <Input type="number" inputMode="numeric" min={1} max={400} {...register("students")} />
        </Field>
        <Field id="sc-teachers" label={t("teachers")} required error={err(e.teachers?.message)}>
          <Input type="number" inputMode="numeric" min={1} max={40} {...register("teachers")} />
        </Field>
        <Field id="sc-month" label={t("preferredMonth")} required error={err(e.month?.message)}>
          <NativeSelect {...register("month")}>
            <option value="">—</option>
            {MONTHS.map((m) => (
              <option key={m} value={String(m)}>
                {tm(String(m))}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field id="sc-duration" label={t("durationDays")} required error={err(e.durationDays?.message)}>
          <Input type="number" inputMode="numeric" min={1} max={10} {...register("durationDays")} />
        </Field>
        <Field id="sc-destination" label={t("destination")} className="sm:col-span-2">
          <NativeSelect {...register("destination")}>
            <option value="">{t("destinationSuggest")}</option>
            {destinations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      <ContactFields register={register} control={control} errors={e} idPrefix="sc" />
      <Field id="sc-note" label={tf("message")}>
        <Textarea rows={3} {...register("note")} />
      </Field>
      {formError && (
        <p role="alert" className="rounded-md bg-biss-50 p-3 text-sm font-medium text-biss-700">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? tf("sending") : t("requestOffer")}
      </Button>
    </form>
  );
}
