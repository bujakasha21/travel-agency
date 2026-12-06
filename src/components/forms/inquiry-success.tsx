"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Potvrda nakon slanja: broj upita i šta se dalje dešava. Fokus ide na naslov (čitači ekrana). */
export function InquirySuccess({ id, onReset }: { id: string; onReset?: () => void }) {
  const t = useTranslations("forms");
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div role="status" className="rounded-2xl bg-ok-100 p-6 text-center ring-1 ring-ok-700/20">
      <CheckCircle2 className="mx-auto size-10 text-ok-700" aria-hidden="true" />
      <h3 ref={ref} tabIndex={-1} className="mt-3 text-xl font-bold outline-none">
        {t("successTitle")}
      </h3>
      <p className="mt-2 font-heading text-lg font-bold text-navy-900">{t("successNumber", { id })}</p>
      <p className="mx-auto mt-2 max-w-md text-navy-800">{t("successNext")}</p>
      {onReset && (
        <Button variant="outline" className="mt-4" onClick={onReset}>
          {t("newInquiry")}
        </Button>
      )}
    </div>
  );
}
