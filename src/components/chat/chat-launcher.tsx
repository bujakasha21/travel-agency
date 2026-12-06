"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";

// Panel (AI SDK, markdown, kartice) se učitava tek na prvi klik — ne opterećuje prvo učitavanje stranice.
const ChatPanel = dynamic(() => import("./chat-panel"), { ssr: false });

/** Plutajuće dugme asistenta na svim stranicama; stoji iznad mobilne trake za rezervaciju (--sticky-bar). */
export function ChatLauncher() {
  const t = useTranslations("chat");
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      {loaded && (
        <div hidden={!open}>
          <ChatPanel onClose={() => setOpen(false)} />
        </div>
      )}
      {!open && (
        <button
          type="button"
          onClick={() => (setLoaded(true), setOpen(true))}
          onPointerEnter={() => import("./chat-panel")}
          aria-label={t("open")}
          aria-haspopup="dialog"
          className="fixed right-4 bottom-[calc(1rem+var(--sticky-bar,0px))] z-40 inline-flex h-14 items-center gap-2 rounded-full bg-navy-900 pr-5 pl-4 font-semibold text-white shadow-lift transition hover:bg-navy-800 print:hidden"
        >
          <MessageCircle className="size-6" aria-hidden="true" />
          <span className="max-sm:sr-only">{t("title")}</span>
        </button>
      )}
    </>
  );
}
