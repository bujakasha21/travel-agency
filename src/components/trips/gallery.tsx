"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Img = { src: string; alt: string };

/** Galerija: velika slika + sličice, klik otvara lightbox (strelice, tastatura, swipe). */
export function Gallery({ images, title }: { images: Img[]; title: string }) {
  const t = useTranslations("trip");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);
  const count = images.length;
  const go = useCallback((d: number) => setIndex((i) => (i + d + count) % count), [count]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  const openAt = (i: number) => {
    setIndex(i);
    setOpen(true);
  };

  return (
    <>
      <div className={cn("grid gap-2 overflow-hidden rounded-3xl", count > 1 ? "sm:grid-cols-[2fr_1fr] sm:grid-rows-2" : "")}>
        {images.slice(0, 3).map((img, i) => (
          <button
            key={img.src}
            type="button"
            onClick={() => openAt(i)}
            className={cn(
              "group relative overflow-hidden bg-muted",
              i === 0 ? "aspect-[16/10] sm:row-span-2 sm:aspect-auto sm:min-h-[26rem]" : "hidden aspect-[16/10] sm:block sm:aspect-auto",
            )}
          >
            <span className="sr-only">{`${t("openGallery")}: ${t("photo", { index: i + 1, total: count })} — ${img.alt}`}</span>
            <Image
              src={img.src}
              alt=""
              fill
              priority={i === 0}
              sizes={i === 0 ? "(min-width: 640px) 66vw, 100vw" : "33vw"}
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
            />
            {i === 0 && count > 1 && (
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-navy-950/75 px-3 py-1.5 text-sm font-medium text-white backdrop-blur sm:hidden">
                <Images className="size-4" aria-hidden="true" /> 1/{count}
              </span>
            )}
          </button>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[min(96vw,72rem)] gap-0 border-0 bg-navy-950 p-0 text-white sm:max-w-[min(96vw,72rem)]" closeLabel={tc("close")}>
          <DialogTitle className="sr-only">
            {title} — {t("gallery")}
          </DialogTitle>
          <DialogDescription className="sr-only">{t("photo", { index: index + 1, total: count })}</DialogDescription>
          <div
            className="relative aspect-[3/2] w-full"
            onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX === null) return;
              const dx = e.changedTouches[0].clientX - touchX;
              if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
              setTouchX(null);
            }}
          >
            <Image src={images[index].src} alt={images[index].alt} fill sizes="96vw" className="object-contain" />
          </div>
          <div className="flex items-center justify-between gap-3 p-3">
            <button type="button" onClick={() => go(-1)} className="inline-flex size-11 items-center justify-center rounded-xl hover:bg-white/10" aria-label={t("prevPhoto")}>
              <ChevronLeft className="size-6" aria-hidden="true" />
            </button>
            <p className="text-center text-sm text-white/80" aria-live="polite">
              {images[index].alt} · {index + 1}/{count}
            </p>
            <button type="button" onClick={() => go(1)} className="inline-flex size-11 items-center justify-center rounded-xl hover:bg-white/10" aria-label={t("nextPhoto")}>
              <ChevronRight className="size-6" aria-hidden="true" />
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
