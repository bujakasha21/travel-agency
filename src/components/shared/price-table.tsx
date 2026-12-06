import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/lib/format";
import type { Locale } from "@/i18n/routing";

/** Tabela cijena s obje valute (KM je službena, EUR informativno). */
export function PriceTable({ rows, caption }: { rows: { label: string; km: number }[]; caption: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  return (
    <table className="w-full overflow-hidden rounded-2xl text-left ring-1 ring-border">
      <caption className="sr-only">{caption}</caption>
      <thead className="bg-navy-50 text-sm text-navy-800">
        <tr>
          <th scope="col" className="px-4 py-3 font-semibold">
            &nbsp;
          </th>
          <th scope="col" className="px-4 py-3 text-right font-semibold">
            KM
          </th>
          <th scope="col" className="px-4 py-3 text-right font-semibold">
            EUR <span className="font-normal text-muted-foreground">({t("approx")})</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y bg-white">
        {rows.map((r) => (
          <tr key={r.label}>
            <th scope="row" className="px-4 py-3 font-medium text-navy-900">
              {r.label}
            </th>
            <td className="px-4 py-3 text-right font-heading text-lg font-bold tabular-nums">{formatPrice(r.km, "KM", locale)}</td>
            <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">{formatPrice(r.km, "EUR", locale)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
