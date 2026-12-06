"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { SCHOOL_OFFER_EVENT } from "@/components/forms/school-inquiry-form";

/** Skrola do forme i u nju upisuje destinaciju ovog programa. */
export function RequestOfferButton({ destination, level }: { destination: string; level: "osnovna" | "srednja" }) {
  const t = useTranslations("school");
  return (
    <Button
      asChild
      onClick={() => window.dispatchEvent(new CustomEvent(SCHOOL_OFFER_EVENT, { detail: { destination, level } }))}
    >
      <a href="#ponuda">{t("requestOffer")}</a>
    </Button>
  );
}
