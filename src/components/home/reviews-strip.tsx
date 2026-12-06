import { useLocale } from "next-intl";
import { Star } from "lucide-react";
import type { Review } from "@/lib/schemas";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/routing";

export function Stars({ rating, size = "size-4" }: { rating: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${size} ${i <= rating ? "fill-amber-400 text-amber-400" : "fill-navy-100 text-navy-100"}`} aria-hidden="true" />
      ))}
    </span>
  );
}

export function ReviewsStrip({ reviews }: { reviews: Review[] }) {
  const locale = useLocale() as Locale;
  return (
    <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
      {reviews.map((r) => (
        <li key={r.id} className="w-[85%] shrink-0 snap-start sm:w-auto">
          <figure className="flex h-full flex-col border-l-4 border-biss-600 bg-white p-5">
            <Stars rating={r.rating} />
            <blockquote className="mt-3 flex-1 text-lg leading-snug text-navy-900">„{r.text}“</blockquote>
            <figcaption className="mt-4 flex items-center justify-between text-sm">
              <span className="font-semibold text-navy-900">{r.name}</span>
              <span className="font-mono text-xs text-muted-foreground">Google · {formatDate(r.date, locale, "short")}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
