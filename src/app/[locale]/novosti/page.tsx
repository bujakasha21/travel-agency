import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getNews } from "@/lib/data";
import type { Locale } from "@/i18n/routing";
import { PageHeader } from "@/components/shared/page-header";
import { NewsCard } from "@/components/shared/news-card";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/novosti">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "news" });
  return pageMeta(locale, "/novosti", t("title"), t("intro"));
}

const CATEGORIES = ["linije", "ponude", "firma"] as const;

export default async function NewsPage({ params, searchParams }: PageProps<"/[locale]/novosti">) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const sp = await searchParams;
  const raw = Array.isArray(sp.kategorija) ? sp.kategorija[0] : sp.kategorija;
  const category = CATEGORIES.find((c) => c === raw);
  const t = await getTranslations("news");
  const tn = await getTranslations("nav");
  const posts = await getNews(locale, category);

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium ring-1",
      active ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-800 ring-border hover:ring-navy-700",
    );

  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} crumbs={[{ label: tn("news") }]} locale={locale}>
        <nav aria-label={t("filterLabel")} className="mt-6">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link href="/novosti" className={chip(!category)} aria-current={!category ? "page" : undefined}>
                {t("all")}
              </Link>
            </li>
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link href={`/novosti?kategorija=${c}`} className={chip(category === c)} aria-current={category === c ? "page" : undefined}>
                  {t(`categories.${c}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>
      <section aria-label={t("title")} className="container-page py-10 sm:py-14">
        {posts.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <NewsCard key={p.slug} post={p} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-white p-8 text-center text-muted-foreground ring-1 ring-border">{t("empty")}</p>
        )}
      </section>
    </>
  );
}
