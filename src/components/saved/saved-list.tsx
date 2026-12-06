"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Heart } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSavedTrips } from "@/hooks/use-saved-trips";
import { readStorage, writeStorage } from "@/lib/storage";

const noop = () => () => {};
/** Da li preglednik dozvoljava localStorage (privatni režim, blokirani kolačići…). */
let works: boolean | null = null;
function storageWorks() {
  if (works !== null) return works;
  const probe = "bt-probe";
  const ok = writeStorage(probe, 1) && readStorage<number>(probe, 0) === 1;
  try {
    localStorage.removeItem(probe);
  } catch {}
  return (works = ok);
}

/**
 * Lista sačuvanih putovanja. Kartice renderuje server (sve kartice, `cards` po slugu),
 * a ovdje samo biramo koje su sačuvane — tako ostaju serverske komponente bez dupliranja.
 */
export function SavedList({ cards }: { cards: Record<string, ReactNode> }) {
  const t = useTranslations("saved");
  const { saved } = useSavedTrips();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const canStore = useSyncExternalStore(noop, storageWorks, () => true);

  if (!mounted)
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="aspect-[4/5] rounded-2xl" />
        ))}
      </div>
    );

  const items = saved.filter((s) => cards[s]);
  return (
    <>
      {!canStore && (
        <p role="alert" className="mb-6 rounded-xl bg-warn-100 p-4 text-sm font-medium text-warn-700">
          {t("storageError")}
        </p>
      )}
      {items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((s) => (
            <div key={s}>{cards[s]}</div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-border">
          <Heart className="mx-auto size-10 text-navy-600" aria-hidden="true" />
          <p className="mt-3 text-lg font-semibold text-navy-900">{t("empty")}</p>
          <p className="mt-1 text-muted-foreground">{t("emptyHint")}</p>
          <Button asChild className="mt-5">
            <Link href="/putovanja">{t("emptyCta")}</Link>
          </Button>
        </div>
      )}
    </>
  );
}
