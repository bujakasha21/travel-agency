import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getNews, getNewsPost } from "@/lib/data";
import { routing, type Locale } from "@/i18n/routing";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { JsonLd } from "@/components/shared/json-ld";
import { NewsCard } from "@/components/shared/news-card";
import { formatDate } from "@/lib/format";
import { localizedUrl, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  const posts = await getNews("bs");
  return routing.locales.flatMap((locale) => posts.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/novosti/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getNewsPost(slug, locale as Locale);
  if (!post) return {};
  const meta = pageMeta(locale, `/novosti/${slug}`, post.title, post.excerpt, post.image.src);
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: post.date } };
}

export default async function NewsPostPage({ params }: PageProps<"/[locale]/novosti/[slug]">) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const post = await getNewsPost(slug, locale);
  if (!post) notFound();
  const t = await getTranslations("news");
  const tn = await getTranslations("nav");
  const more = (await getNews(locale)).filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <>
      <article className="container-page max-w-3xl py-8 sm:py-12">
        <Breadcrumbs items={[{ label: tn("news"), href: "/novosti" }, { label: post.title }]} locale={locale} />
        <p className="mt-6 text-sm font-semibold tracking-wide text-biss-600 uppercase">{t(`categories.${post.category}`)}</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{post.title}</h1>
        <p className="mt-2 text-muted-foreground">
          <time dateTime={post.date}>{t("published", { date: formatDate(post.date, locale) })}</time>
        </p>
        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
          <Image src={post.image.src} alt={post.image.alt} fill priority sizes="(min-width: 768px) 48rem, 100vw" className="object-cover" />
        </div>
        <div className="mt-8 space-y-4 text-lg leading-relaxed text-navy-800">
          <p className="font-medium text-navy-900">{post.excerpt}</p>
          {post.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            headline: post.title,
            datePublished: post.date,
            image: [post.image.src],
            inLanguage: locale,
            mainEntityOfPage: localizedUrl(locale, `/novosti/${slug}`),
            publisher: { "@type": "Organization", name: site.legalName },
          }}
        />
      </article>
      {more.length > 0 && (
        <section aria-labelledby="more" className="border-t bg-white py-12">
          <div className="container-page">
            <h2 id="more" className="mb-6 text-2xl font-bold">
              {t("more")}
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              {more.map((p) => (
                <NewsCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
