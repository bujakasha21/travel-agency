"use client";

import { useTranslations } from "next-intl";
import type { FieldErrors, UseFormRegister, FieldValues, Path, Control } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Link } from "@/i18n/navigation";
import { Field } from "./field";

type ContactValues = { name: string; phone: string; email?: string; website?: string; consent: true };

export function useErrorText() {
  const t = useTranslations("forms.errors");
  return (msg?: string) => {
    if (!msg) return undefined;
    return ["required", "email", "phone", "min", "max", "date", "consent", "dateAfter", "passengers", "tooShort"].includes(msg)
      ? t(msg as "required")
      : t("required");
  };
}

/** Ime, telefon, e-mail, saglasnost i skriveno honeypot polje — isto u svim formama. */
export function ContactFields<T extends FieldValues & ContactValues>({
  register,
  control,
  errors,
  idPrefix,
}: {
  register: UseFormRegister<T>;
  control: Control<T>;
  errors: FieldErrors<T>;
  idPrefix: string;
}) {
  const t = useTranslations("forms");
  const tn = useTranslations("nav");
  const err = useErrorText();
  const e = errors as FieldErrors<ContactValues>;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id={`${idPrefix}-name`} label={t("name")} error={err(e.name?.message)} required>
        <Input autoComplete="name" {...register("name" as Path<T>)} />
      </Field>
      <Field id={`${idPrefix}-phone`} label={t("phone")} error={err(e.phone?.message)} hint={t("phoneHint")} required>
        <Input type="tel" inputMode="tel" autoComplete="tel" placeholder="061 234 567" {...register("phone" as Path<T>)} />
      </Field>
      <Field id={`${idPrefix}-email`} label={t("email")} error={err(e.email?.message)} className="sm:col-span-2">
        <Input type="email" autoComplete="email" {...register("email" as Path<T>)} />
      </Field>
      {/* Honeypot: sakriveno od ljudi i čitača ekrana */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${idPrefix}-website`}>{t("honeypot")}</label>
        <input id={`${idPrefix}-website`} tabIndex={-1} autoComplete="off" {...register("website" as Path<T>)} />
      </div>
      <div className="sm:col-span-2">
        <div className="flex items-start gap-3">
          <Controller
            control={control}
            name={"consent" as Path<T>}
            render={({ field }) => (
              <Checkbox
                id={`${idPrefix}-consent`}
                checked={field.value === true}
                onCheckedChange={(v) => field.onChange(v === true ? true : undefined)}
                aria-invalid={e.consent ? true : undefined}
                aria-describedby={e.consent ? `${idPrefix}-consent-error` : undefined}
                className="mt-0.5 size-5"
              />
            )}
          />
          <Label htmlFor={`${idPrefix}-consent`} className="text-sm leading-snug font-normal text-navy-800">
            <span>
              {t("consent")}{" "}
              <Link href="/privatnost" className="underline underline-offset-2">
                {tn("privacy")}
              </Link>
            </span>
          </Label>
        </div>
        {e.consent && (
          <p id={`${idPrefix}-consent-error`} className="mt-1 text-sm font-medium text-destructive">
            {err("consent")}
          </p>
        )}
      </div>
    </div>
  );
}
