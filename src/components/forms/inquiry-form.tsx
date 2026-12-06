"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generalSchema, type GeneralInput } from "@/lib/inquiry-schemas";
import { useInquirySubmit } from "@/hooks/use-inquiry-submit";
import { NativeSelect } from "./native-select";
import { Field } from "./field";
import { ContactFields, useErrorText } from "./contact-fields";
import { InquirySuccess } from "./inquiry-success";

const TOPICS = ["ticket", "trip", "school", "rental", "complaint", "other"] as const;
type Topic = (typeof TOPICS)[number];

/** Opšta kontakt forma. `?tema=` u URL-u unaprijed bira temu (npr. iz "Koga zvati za šta"). */
export function InquiryForm({ offices }: { offices: { id: "sarajevo" | "zenica"; city: string }[] }) {
  const t = useTranslations("forms");
  const err = useErrorText();
  const form = useForm<GeneralInput>({
    resolver: zodResolver(generalSchema),
    defaultValues: { topic: "ticket", office: "zenica", message: "", name: "", phone: "", email: "", website: "" },
  });
  const { register, control, handleSubmit, formState, setError, setValue } = form;
  const e = formState.errors;
  const { submit, successId, formError, reset } = useInquirySubmit<GeneralInput>("general", setError);

  useEffect(() => {
    const read = () => {
      try {
        const tema = new URLSearchParams(window.location.search).get("tema");
        if (tema && TOPICS.includes(tema as Topic)) setValue("topic", tema as Topic);
      } catch {}
    };
    read();
    window.addEventListener("bt:topic", read);
    return () => window.removeEventListener("bt:topic", read);
  }, [setValue]);

  if (successId) return <InquirySuccess id={successId} onReset={() => (reset(), form.reset())} />;

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="ct-topic" label={t("topic")} required>
          <NativeSelect {...register("topic")}>
            {TOPICS.map((v) => (
              <option key={v} value={v}>
                {t(`topics.${v}`)}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field id="ct-office" label={t("office")} required>
          <NativeSelect {...register("office")}>
            {offices.map((o) => (
              <option key={o.id} value={o.id}>
                {o.city}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      <Field id="ct-message" label={t("message")} required error={err(e.message?.message)}>
        <Textarea rows={5} {...register("message")} />
      </Field>
      <ContactFields register={register} control={control} errors={e} idPrefix="ct" />
      {formError && (
        <p role="alert" className="rounded-md bg-biss-50 p-3 text-sm font-medium text-biss-700">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? t("sending") : t("send")}
      </Button>
    </form>
  );
}
