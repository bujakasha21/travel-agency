import { useTranslations } from "next-intl";
import { Star } from "lucide-react";

/** Tamnoplava traka ispod crvene (kao pruge na autobusu): činjenice u jednom redu, bez ikonica u kockicama. */
export function TrustBar({ rating, count }: { rating: number; count: number }) {
  const t = useTranslations("home.trust");
  const items = [
    `${t("since")} ${t("sinceLabel")}`,
    `${t("buses")} ${t("busesLabel")}`,
    t("iso"),
    `${t("uta")} — ${t("utaLabel")}`,
  ];
  return (
    <div className="bg-navy-950 text-white">
      <ul className="container-page grid grid-cols-2 gap-x-4 gap-y-1.5 py-3 font-mono text-xs tracking-wide uppercase sm:flex sm:flex-wrap sm:items-center sm:gap-x-6 sm:text-[0.8rem]">
        {items.map((label) => (
          <li key={label} className="flex items-center gap-6 sm:[&:not(:first-child)]:before:text-white/40 sm:[&:not(:first-child)]:before:content-['/']">
            {label}
          </li>
        ))}
        <li className="col-span-2 flex items-center gap-1.5 sm:ml-auto">
          <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
          {t("rating", { rating: rating.toLocaleString("bs-BA") })} · {t("ratingLabel", { count })}
        </li>
      </ul>
    </div>
  );
}
