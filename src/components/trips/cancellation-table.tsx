import { useTranslations } from "next-intl";

/** Tabela otkaza iz pravila "do X dana prije polaska → Y %". Pravila su sortirana od najvećeg broja dana. */
export function CancellationTable({ rules }: { rules: { daysBefore: number; percent: number }[] }) {
  const t = useTranslations("trip");
  const sorted = [...rules].sort((a, b) => b.daysBefore - a.daysBefore);
  return (
    <table className="w-full overflow-hidden rounded-2xl text-left ring-1 ring-border">
      <caption className="sr-only">{t("cancellation")}</caption>
      <thead className="bg-navy-50 text-sm">
        <tr>
          <th scope="col" className="px-4 py-3 font-semibold">{t("cancellationDays")}</th>
          <th scope="col" className="px-4 py-3 text-right font-semibold">{t("cancellationFee")}</th>
        </tr>
      </thead>
      <tbody className="divide-y bg-white">
        {sorted.map((r, i) => {
          const prev = sorted[i - 1];
          const label =
            r.daysBefore === 0
              ? t("cancellationRow", { days: 0 })
              : i === 0
                ? t("cancellationRow", { days: r.daysBefore })
                : t("cancellationMore", { from: prev.daysBefore - 1, to: r.daysBefore });
          return (
            <tr key={r.daysBefore}>
              <th scope="row" className="px-4 py-3 font-medium text-navy-900">{label}</th>
              <td className="px-4 py-3 text-right font-heading font-bold tabular-nums">{r.percent} %</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
