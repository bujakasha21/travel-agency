"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link } from "@/i18n/navigation";
import { readStorage, writeStorage } from "@/lib/storage";

type Consent = { necessary: true; analytics: boolean; marketing: boolean; date: string };
const KEY = "bt-consent";
const OPEN_EVENT = "bt:cookie-settings";

/**
 * Banner za kolačiće: prihvati / odbij / postavke. Izbor se pamti u localStorage.
 * Analitika/marketing skripte se smiju učitati tek kad je consent.analytics === true
 * (npr. preko window.addEventListener("bt:consent", ...)). U draftu nema takvih skripti.
 */
export function CookieBanner() {
  const t = useTranslations("cookie");
  const [visible, setVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const saved = readStorage<Consent | null>(KEY, null);
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- stanje iz localStorage tek poslije hidracije
      setAnalytics(saved.analytics);
      setMarketing(saved.marketing);
    } else {
      setVisible(true);
    }
    const open = () => setSettingsOpen(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  const save = (a: boolean, m: boolean) => {
    const consent: Consent = { necessary: true, analytics: a, marketing: m, date: new Date().toISOString() };
    writeStorage(KEY, consent);
    setAnalytics(a);
    setMarketing(m);
    setVisible(false);
    setSettingsOpen(false);
    window.dispatchEvent(new CustomEvent("bt:consent", { detail: consent }));
  };

  return (
    <>
      {visible && !settingsOpen && (
        <section
          aria-labelledby="cookie-title"
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border bg-white p-4 shadow-lift sm:inset-x-6 sm:p-5"
        >
          <div className="flex gap-3">
            <Cookie className="mt-0.5 size-5 shrink-0 text-navy-700" aria-hidden="true" />
            <div className="flex-1">
              <h2 id="cookie-title" className="text-base font-semibold">
                {t("title")}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("text")}{" "}
                <Link href="/kolacici" className="font-medium text-navy-800 underline underline-offset-2">
                  {t("more")}
                </Link>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button onClick={() => save(true, true)}>{t("accept")}</Button>
                <Button variant="outline" onClick={() => save(false, false)}>
                  {t("reject")}
                </Button>
                <Button variant="ghost" onClick={() => setSettingsOpen(true)}>
                  {t("settings")}
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("text")}</DialogDescription>
          </DialogHeader>
          <div className="divide-y rounded-xl border">
            {[
              {
                id: "c-necessary",
                label: t("necessary"),
                text: t("necessaryText"),
                checked: true,
                disabled: true,
                onChange: () => {},
              },
              {
                id: "c-analytics",
                label: t("analytics"),
                text: t("analyticsText"),
                checked: analytics,
                disabled: false,
                onChange: setAnalytics,
              },
              {
                id: "c-marketing",
                label: t("marketing"),
                text: t("marketingText"),
                checked: marketing,
                disabled: false,
                onChange: setMarketing,
              },
            ].map((row) => (
              <div key={row.id} className="flex items-start justify-between gap-4 p-3">
                <div>
                  <label htmlFor={row.id} className="text-sm font-semibold text-navy-900">
                    {row.label}
                  </label>
                  <p className="text-xs text-muted-foreground">{row.text}</p>
                </div>
                <Switch
                  id={row.id}
                  checked={row.checked}
                  disabled={row.disabled}
                  onCheckedChange={row.onChange}
                />
              </div>
            ))}
          </div>
          <DialogFooter className="gap-2 sm:justify-between">
            <Button variant="outline" onClick={() => save(false, false)}>
              {t("reject")}
            </Button>
            <Button onClick={() => save(analytics, marketing)}>{t("save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  const t = useTranslations("footer");
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      {t("cookieSettings")}
    </button>
  );
}
