import { cn } from "@/lib/utils";

/**
 * Privremeni znak (draft). TODO: zamijeniti originalnim Biss logom u SVG formatu.
 */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <rect width="40" height="40" rx="10" className="fill-biss-600" />
        <path
          d="M12 10h10.5c4 0 6.5 2.1 6.5 5.3 0 2.1-1.1 3.6-2.9 4.3 2.3.6 3.9 2.4 3.9 4.9 0 3.6-2.8 5.5-7.1 5.5H12V10Zm5 8h4.6c1.5 0 2.4-.8 2.4-2s-.9-2-2.4-2H17v4Zm0 8h5.2c1.7 0 2.7-.8 2.7-2.2 0-1.3-1-2.1-2.7-2.1H17V26Z"
          fill="white"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading text-lg font-extrabold tracking-tight",
            inverted ? "text-white" : "text-navy-900",
          )}
        >
          BISS TOURS
        </span>
        <span
          className={cn(
            "mt-0.5 text-[0.68rem] font-medium tracking-[0.14em] uppercase",
            inverted ? "text-white/70" : "text-muted-foreground",
          )}
        >
          od 1991.
        </span>
      </span>
    </span>
  );
}
