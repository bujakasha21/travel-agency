"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { submitInquiry } from "@/app/actions/inquiry";
import type { InquiryKind } from "@/lib/inquiry-schemas";

/** Šalje formu na Server Action i greške sa servera vraća u polja forme. */
export function useInquirySubmit<T extends FieldValues>(kind: Exclude<InquiryKind, "chat">, setError: UseFormSetError<T>) {
  const t = useTranslations("forms");
  const [successId, setSuccessId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async (values: T) => {
    setFormError(null);
    try {
      const res = await submitInquiry(kind, values);
      if (res.ok) return setSuccessId(res.id);
      if (res.error === "rateLimit") return setFormError(t("errors.rateLimit"));
      if (res.error === "validation" && res.fieldErrors) {
        for (const [path, message] of Object.entries(res.fieldErrors)) setError(path as Path<T>, { message });
        return;
      }
      setFormError(t("errorGeneric"));
    } catch {
      setFormError(t("errorGeneric"));
    }
  };

  return { submit, successId, formError, reset: () => setSuccessId(null) };
}
