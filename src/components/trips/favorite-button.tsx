"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useSavedTrips } from "@/hooks/use-saved-trips";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  slug,
  title,
  variant = "icon",
  className,
}: {
  slug: string;
  title: string;
  variant?: "icon" | "button";
  className?: string;
}) {
  const t = useTranslations("saved");
  const tc = useTranslations("common");
  const { isSaved, toggle } = useSavedTrips();
  const saved = isSaved(slug);

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggle(slug);
    if (!res.persisted) toast.warning(t("storageError"));
  };

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn(
          "inline-flex min-h-11 items-center gap-2 rounded-md border bg-white px-4 text-sm font-semibold text-navy-900 hover:bg-navy-50",
          className,
        )}
      >
        <Heart className={cn("size-4", saved && "fill-biss-600 text-biss-600")} aria-hidden="true" />
        {saved ? tc("saved") : tc("save")}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={`${saved ? t("remove") : t("add")}: ${title}`}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-full bg-white/95 text-navy-900 shadow-sm backdrop-blur transition hover:scale-105",
        className,
      )}
    >
      <Heart className={cn("size-5", saved && "fill-biss-600 text-biss-600")} aria-hidden="true" />
    </button>
  );
}
