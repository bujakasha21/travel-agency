import { useTranslations } from "next-intl";
import { Award, Bus, CalendarClock, ShieldCheck, Star } from "lucide-react";

export function TrustBar({ rating, count }: { rating: number; count: number }) {
  const t = useTranslations("home.trust");
  const items = [
    { Icon: CalendarClock, value: t("since"), label: t("sinceLabel") },
    { Icon: Bus, value: t("buses"), label: t("busesLabel") },
    { Icon: ShieldCheck, value: t("iso"), label: t("isoLabel") },
    { Icon: Award, value: t("uta"), label: t("utaLabel") },
    { Icon: Star, value: t("rating", { rating: rating.toLocaleString("bs-BA") }), label: t("ratingLabel", { count }) },
  ];
  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border/70 ring-1 ring-border/70 sm:grid-cols-3 lg:grid-cols-5">
      {items.map(({ Icon, value, label }, i) => (
        <li key={i} className={`flex items-center gap-3 bg-white p-4 ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`}>
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block font-heading font-bold text-navy-900">{value}</span>
            <span className="text-sm text-muted-foreground">{label}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
