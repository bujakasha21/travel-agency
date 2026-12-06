"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, getToolName, isToolUIPart } from "ai";
import { ArrowUp, Bot, Loader2, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ViberIcon } from "@/components/shared/icons";
import { RichText } from "./rich-text";
import { ToolCards } from "./tool-cards";
import { cn } from "@/lib/utils";

export default function ChatPanel({ onClose }: { onClose: () => void }) {
  const t = useTranslations("chat");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [input, setInput] = useState("");
  const [rateLimited, setRateLimited] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage, status, error, setMessages, stop, clearError } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: { locale },
      fetch: async (url, init) => {
        const res = await fetch(url, init);
        setRateLimited(res.status === 429);
        return res;
      },
    }),
  });
  const busy = status === "submitted" || status === "streaming";
  const suggestions = t.raw("suggestions") as string[];

  // Novi sadržaj → skrol na dno (bez animacije ako korisnik ne želi pokrete)
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);
  useEffect(() => inputRef.current?.focus(), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const send = (text: string) => {
    const value = text.trim();
    if (!value || busy) return;
    clearError();
    sendMessage({ text: value });
    setInput("");
  };

  // Na mobilnom: klik na link u kartici zatvara panel (preko cijelog ekrana je)
  const closeOnMobile = () => window.matchMedia("(max-width: 639px)").matches && onClose();

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="chat-title"
      className="fixed inset-0 z-50 flex flex-col bg-sand-50 sm:inset-auto sm:right-4 sm:bottom-[calc(1rem+var(--sticky-bar,0px))] sm:h-[min(40rem,calc(100dvh-6rem))] sm:w-[25rem] sm:overflow-hidden sm:rounded-3xl sm:shadow-lift sm:ring-1 sm:ring-border"
    >
      <header className="flex items-center gap-3 border-b bg-navy-900 px-4 py-3 text-white">
        <span className="inline-flex size-9 items-center justify-center rounded-full bg-white/10">
          <Bot className="size-5" aria-hidden="true" />
        </span>
        <div className="mr-auto">
          <h2 id="chat-title" className="text-base font-bold text-white">
            {t("title")}
          </h2>
          <p className="text-xs text-white/70">{t("subtitle")}</p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => (stop(), setMessages([]), clearError())}
            className="inline-flex size-11 items-center justify-center rounded-xl hover:bg-white/10"
            aria-label={t("reset")}
            title={t("reset")}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>
        )}
        <button type="button" onClick={onClose} className="inline-flex size-11 items-center justify-center rounded-xl hover:bg-white/10" aria-label={t("close")}>
          <X className="size-5" aria-hidden="true" />
        </button>
      </header>

      <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite" aria-busy={busy}>
        <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white p-3 text-sm text-navy-900 ring-1 ring-border/70">{t("welcome")}</div>

        {messages.length === 0 && (
          <div className="mt-4 grid gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="min-h-11 rounded-xl bg-white px-3 text-left text-sm font-medium text-navy-900 ring-1 ring-border hover:ring-navy-700"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <ul className="mt-4 grid gap-4">
          {messages.map((m) => (
            <li key={m.id} className={cn("grid gap-2", m.role === "user" && "justify-items-end")}>
              <span className="sr-only">{m.role === "user" ? "Vi:" : `${t("title")}:`}</span>
              {m.parts.map((part, i) => {
                if (part.type === "text" && part.text.trim())
                  return (
                    <div
                      key={i}
                      className={cn(
                        "max-w-[90%] rounded-2xl p-3 text-sm",
                        m.role === "user" ? "rounded-tr-sm bg-navy-900 text-white" : "rounded-tl-sm bg-white text-navy-900 ring-1 ring-border/70",
                      )}
                    >
                      {m.role === "user" ? part.text : <RichText text={part.text} />}
                    </div>
                  );
                if (isToolUIPart(part)) {
                  if (part.state === "output-available")
                    return <ToolCards key={i} toolName={getToolName(part)} output={part.output} onNavigate={closeOnMobile} />;
                  if (part.state === "input-streaming" || part.state === "input-available")
                    return (
                      <p key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                        {t("thinking")}
                      </p>
                    );
                }
                return null;
              })}
            </li>
          ))}
        </ul>

        {status === "submitted" && (
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            {t("thinking")}
          </p>
        )}
        {error && (
          <div role="alert" className="mt-3 rounded-xl bg-biss-50 p-3 text-sm text-biss-700">
            <p className="font-medium">{rateLimited ? t("rateLimited") : t("error")}</p>
            <a href="viber://chat?number=%2B38761053132" className="mt-2 inline-flex min-h-9 items-center gap-1.5 font-semibold underline">
              <ViberIcon className="size-4" /> {tc("viber")} 061 053 132
            </a>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="border-t bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-end gap-2">
          <label htmlFor="chat-input" className="sr-only">
            {t("placeholder")}
          </label>
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={500}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder={t("placeholder")}
            className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-input bg-white px-3 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm"
          />
          <Button type="submit" size="icon" className="size-11 shrink-0" disabled={busy || !input.trim()} aria-label={t("send")}>
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ArrowUp className="size-5" aria-hidden="true" />}
          </Button>
        </div>
        <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{t("disclaimer")}</p>
      </form>
    </div>
  );
}
