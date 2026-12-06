"use client";

import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Minus, Plus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Labela + polje + hint + greška, s ispravnim aria-describedby / aria-invalid. */
export function Field({
  id,
  label,
  error,
  hint,
  required,
  className,
  children,
}: {
  id: string;
  label: ReactNode;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactElement<Record<string, unknown>>;
}) {
  const tc = useTranslations("common");
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {required ? (
          <span className="text-biss-600" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="text-xs font-normal text-muted-foreground">({tc("optional")})</span>
        )}
      </Label>
      {isValidElement(children)
        ? cloneElement(children, { id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, "aria-required": required || undefined })
        : children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** Brojač putnika (− broj +). Tastatura: strelice gore/dolje. */
export function Counter({
  id,
  label,
  sublabel,
  value,
  onChange,
  min = 0,
  max = 20,
}: {
  id: string;
  label: string;
  sublabel?: ReactNode;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  const set = (v: number) => onChange(Math.max(min, Math.min(max, v)));
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div>
        <p id={`${id}-label`} className="font-medium text-navy-900">
          {label}
        </p>
        {sublabel && <p className="text-xs text-muted-foreground">{sublabel}</p>}
      </div>
      <div
        role="spinbutton"
        tabIndex={0}
        aria-labelledby={`${id}-label`}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={(e) => {
          const step = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 0;
          if (step) {
            e.preventDefault();
            set(value + step);
          }
        }}
        className="flex items-center gap-1 rounded-xl"
      >
        <button
          type="button"
          tabIndex={-1}
          onClick={() => set(value - 1)}
          disabled={value <= min}
          aria-label={`${label} −1`}
          className="inline-flex size-11 items-center justify-center rounded-xl border bg-white text-navy-900 hover:bg-navy-50 disabled:opacity-40"
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <span className="w-8 text-center font-heading text-lg font-bold tabular-nums">{value}</span>
        <button
          type="button"
          tabIndex={-1}
          onClick={() => set(value + 1)}
          disabled={value >= max}
          aria-label={`${label} +1`}
          className="inline-flex size-11 items-center justify-center rounded-xl border bg-white text-navy-900 hover:bg-navy-50 disabled:opacity-40"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
