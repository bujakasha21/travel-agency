"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitInquiry } from "@/app/actions/inquiry";
import { newsletterSchema } from "@/lib/inquiry-schemas";
import { cn } from "@/lib/utils";

export function NewsletterForm({
  tone = "light",
  id = "newsletter",
}: {
  tone?: "light" | "dark";
  id?: string;
}) {
  const t = useTranslations("newsletter");
  const tf = useTranslations("forms");
  const [state, setState] = useState<{ status: "idle" | "done" | "error"; message?: string }>({
    status: "idle",
  });
  const [pending, start] = useTransition();

  if (state.status === "done") {
    return (
      <p
        role="status"
        className={cn("flex items-center gap-2 font-medium", tone === "dark" ? "text-white" : "text-ok-700")}
      >
        <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
        {t("success")}
      </p>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const payload = { email: String(fd.get("email") ?? ""), website: String(fd.get("website") ?? "") };
        const parsed = newsletterSchema.safeParse(payload);
        if (!parsed.success) return setState({ status: "error", message: tf("errors.email") });
        start(async () => {
          const res = await submitInquiry("newsletter", payload);
          setState(
            res.ok
              ? { status: "done" }
              : {
                  status: "error",
                  message: res.error === "rateLimit" ? tf("errors.rateLimit") : tf("errorGeneric"),
                },
          );
        });
      }}
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          {t("placeholder")}
        </label>
        <Input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t("placeholder")}
          aria-invalid={state.status === "error"}
          aria-describedby={state.status === "error" ? `${id}-error` : `${id}-consent`}
          className={cn(
            "sm:flex-1",
            tone === "dark" && "border-white/20 bg-white/10 text-white placeholder:text-white/60",
          )}
        />
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />
        <Button type="submit" disabled={pending} className="shrink-0">
          {pending ? tf("sending") : t("submit")}
        </Button>
      </div>
      {state.status === "error" && (
        <p
          id={`${id}-error`}
          role="alert"
          className={cn("mt-2 text-sm", tone === "dark" ? "text-biss-100" : "text-destructive")}
        >
          {state.message}
        </p>
      )}
      <p
        id={`${id}-consent`}
        className={cn("mt-2 text-xs", tone === "dark" ? "text-white/60" : "text-muted-foreground")}
      >
        {t("consent")}
      </p>
    </form>
  );
}
