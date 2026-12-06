"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/providers/currency-provider";
import { cn } from "@/lib/utils";

/** Mobilna traka na dnu: cijena + "Rezerviši". Sakriva se kad je forma za rezervaciju na ekranu. */
export function StickyBookingBar({ priceFrom, targetId = "rezervacija" }: { priceFrom: number | null; targetId?: string }) {
  const t = useTranslations("trip");
  const tc = useTranslations("common");
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), { rootMargin: "0px 0px -20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [targetId]);

  // AI dugme (dolje desno) se podiže iznad trake dok je traka vidljiva
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--sticky-bar", hidden ? "0px" : "4.75rem");
    return () => {
      root.style.removeProperty("--sticky-bar");
    };
  }, [hidden]);

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgb(15_30_61/0.08)] backdrop-blur transition-transform lg:hidden",
        hidden && "translate-y-full",
      )}
      aria-hidden={hidden}
    >
      <div className="flex items-center justify-between gap-3">
        {priceFrom !== null && (
          <p className="leading-tight">
            <span className="block text-xs text-muted-foreground">{t("priceFromLabel")}</span>
            <Price km={priceFrom} className="font-heading text-xl font-extrabold" />
          </p>
        )}
        <Button asChild size="lg" className="flex-1 sm:flex-none" tabIndex={hidden ? -1 : undefined}>
          <a href={`#${targetId}`}>{tc("book")}</a>
        </Button>
      </div>
    </div>
  );
}
