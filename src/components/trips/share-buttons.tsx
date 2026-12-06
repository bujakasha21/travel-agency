"use client";

import { useTranslations } from "next-intl";
import { Link2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { ViberIcon, WhatsAppIcon } from "@/components/shared/icons";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const t = useTranslations("share");
  const tc = useTranslations("common");
  const text = `${title} — ${url}`;
  const btn = "inline-flex size-11 items-center justify-center rounded-md border bg-white text-navy-900 hover:bg-navy-50";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(tc("linkCopied"));
    } catch {
      window.prompt(t("copy"), url);
    }
  };

  return (
    <div className="flex items-center gap-2" role="group" aria-label={t("title")}>
      <button
        type="button"
        className={`${btn} sm:hidden`}
        aria-label={t("title")}
        onClick={async () => {
          if (navigator.share) {
            try {
              await navigator.share({ title, url });
            } catch {}
          } else copy();
        }}
      >
        <Share2 className="size-5" aria-hidden="true" />
      </button>
      <a href={`viber://forward?text=${encodeURIComponent(text)}`} className={`${btn} text-[#7360f2]`} aria-label={t("viber")}>
        <ViberIcon className="size-5" />
      </a>
      <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={`${btn} text-[#1f9e4b]`} aria-label={t("whatsapp")}>
        <WhatsAppIcon className="size-5" />
      </a>
      <button type="button" onClick={copy} className={btn} aria-label={t("copy")}>
        <Link2 className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
