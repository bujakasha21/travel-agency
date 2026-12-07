import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

/** Kratko "O nama" na početnoj: tekst, četiri brojke i fotografija Biss flote (sa starog sajta). */
export function AboutTeaser() {
  const t = useTranslations("home.aboutTeaser");
  const years = new Date().getFullYear() - 1991;
  const stats = [
    { value: `${years}+`, label: t("years") },
    { value: "40", label: t("buses") }, // TODO: potvrditi s Biss — broj autobusa
    { value: "2", label: t("offices") },
    { value: "ISO 9001", label: t("iso") },
  ];

  return (
    <section aria-labelledby="about-teaser" className="bg-white py-12 sm:py-16">
      <div className="container-page grid items-center gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <div>
          <p className="eyebrow mb-2">{t("eyebrow")}</p>
          <h2 id="about-teaser" className="max-w-2xl text-3xl sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-navy-800">{t("text")}</p>

          <dl className="mt-8 grid grid-cols-2 border-t border-l sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse border-r border-b p-4">
                <dt className="mt-1 text-sm text-muted-foreground">{s.label}</dt>
                <dd className="font-heading text-2xl font-extrabold whitespace-nowrap text-biss-600">{s.value}</dd>
              </div>
            ))}
          </dl>

          <Link href="/o-nama" className="kos mt-8 inline-flex min-h-12 items-center gap-2 bg-navy-900 px-6 font-semibold text-white transition-colors hover:bg-navy-800">
            {t("cta")} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden lg:aspect-[4/5]">
          <Image src="/images/biss/flota.jpg" alt={t("photoAlt")} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover object-[60%_75%]" />
        </div>
      </div>
    </section>
  );
}
