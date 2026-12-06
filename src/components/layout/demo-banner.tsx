import { getTranslations } from "next-intl/server";
import { Info } from "lucide-react";
import { site } from "@/lib/site";

export async function DemoBanner() {
  if (!site.demoData) return null;
  const t = await getTranslations("demo");
  return (
    <div role="note" className="bg-navy-900 px-4 py-1.5 text-center text-xs text-white/90">
      <Info className="mr-1.5 inline size-3.5 -translate-y-px" aria-hidden="true" />
      {t("banner")}
    </div>
  );
}
